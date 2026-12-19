import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import * as fs from 'fs';
import { AnyBulkWriteOperation, Model, Types } from 'mongoose';
import { CurriculumService } from '../curriculum/curriculum.service';
import { Vocab, VocabDocument } from '../curriculum/schemas/vocab.schema';
import { SrsService } from '../srs/srs.service';
import {
  NormalizedDictionaryRow,
  getFirstLetter,
  normalizeEntriesFromJlptCsv,
  normalizeEntriesFromJson,
  resolveLocalPublicFile,
} from './dictionary-parsers';
import {
  ImportDictionaryToLessonDto,
  QuickLookupDto,
  SyncDictionaryDto,
} from './dto/dictionary.dto';
import {
  DictionaryEntry,
  DictionaryEntryDocument,
  DictionaryLanguage,
  DictionarySource,
} from './schemas/dictionary-entry.schema';

export const WEBSTER_DICTIONARY_URL =
  'https://raw.githubusercontent.com/matthewreagan/WebstersEnglishDictionary/master/dictionary.json';

export const ENGLISH_WORDS_LIST_URL =
  'https://raw.githubusercontent.com/dwyl/english-words/master/words_dictionary.json';

export const HSK_VOCABULARY_URL =
  'https://raw.githubusercontent.com/drkameleon/complete-hsk-vocabulary/main/complete.min.json';

export interface DictionarySyncStatus {
  running: boolean;
  source:
    | 'webster'
    | 'wordlist'
    | 'hsk'
    | 'jlpt'
    | 'both'
    | 'all'
    | 'custom'
    | null;
  phase: 'idle' | 'downloading' | 'importing' | 'done' | 'error';
  message: string;
  processed: number;
  total: number;
  upserted: number;
  updated: number;
  startedAt: string | null;
  finishedAt: string | null;
  error: string | null;
}

export interface DictionarySearchParams {
  q?: string;
  language?: DictionaryLanguage;
  level?: string;
  letter?: string;
  hasDefinition?: boolean;
  page?: number;
  limit?: number;
}

export interface QuickWordLookupResult {
  word: string;
  baseForm: string;
  language: DictionaryLanguage;
  phonetic: string;
  partOfSpeech: string;
  meaningVi: string;
  otherMeaningsVi: string[];
  contextNoteVi: string;
  example: string;
  exampleVi: string;
  audioUrl?: string;
  source: 'db' | 'gemini' | 'fallback';
}

function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

@Injectable()
export class DictionaryService {
  private readonly logger = new Logger(DictionaryService.name);
  private readonly quickLookupCache = new Map<string, QuickWordLookupResult>();
  private statsCache: {
    data: Omit<Awaited<ReturnType<DictionaryService['computeStats']>>, 'syncStatus'>;
    expiresAt: number;
  } | null = null;

  private syncStatus: DictionarySyncStatus = {
    running: false,
    source: null,
    phase: 'idle',
    message: '',
    processed: 0,
    total: 0,
    upserted: 0,
    updated: 0,
    startedAt: null,
    finishedAt: null,
    error: null,
  };

  constructor(
    @InjectModel(DictionaryEntry.name)
    private readonly dictionaryModel: Model<DictionaryEntryDocument>,
    @InjectModel(Vocab.name)
    private readonly vocabModel: Model<VocabDocument>,
    private readonly curriculumService: CurriculumService,
    private readonly srsService: SrsService,
    private readonly configService: ConfigService,
  ) {}

  getSyncStatus(): DictionarySyncStatus {
    return { ...this.syncStatus };
  }

  private buildLanguageFilter(
    language?: DictionaryLanguage,
  ): Record<string, unknown> {
    if (language === 'zh') return { language: 'zh' };
    if (language === 'ja') return { language: 'ja' };
    if (language === 'en') {
      return { $or: [{ language: 'en' }, { language: { $exists: false } }] };
    }
    return {};
  }

  async ensureMultiLanguageIndex(): Promise<void> {
    try {
      const indexes = await this.dictionaryModel.collection.indexes();
      const legacyUniqueWordIdx = indexes.find(
        (idx) =>
          idx.name === 'word_1' &&
          idx.unique === true &&
          Object.keys(idx.key ?? {}).length === 1,
      );
      if (legacyUniqueWordIdx) {
        this.logger.log(
          'Migrating dictionary_entries index: word_1 (unique) -> language_1_word_1 (unique)',
        );
        await this.dictionaryModel.collection.dropIndex('word_1');
        await this.dictionaryModel
          .updateMany(
            { language: { $exists: false } },
            { $set: { language: 'en' } },
          )
          .exec();
        await this.dictionaryModel.syncIndexes();
      }
    } catch (err) {
      this.logger.warn(
        `Index migration check skipped: ${
          err instanceof Error ? err.message : String(err)
        }`,
      );
    }
  }

  private async computeStats() {
    const [
      totalWords,
      withDefinitions,
      websterCount,
      wordlistCount,
      hskCount,
      jlptCount,
      enrichedCount,
      vietnameseCount,
    ] = await Promise.all([
      this.dictionaryModel.estimatedDocumentCount().exec(),
      this.dictionaryModel.countDocuments({ hasDefinition: true }).exec(),
      this.dictionaryModel.countDocuments({ source: 'webster' }).exec(),
      this.dictionaryModel.countDocuments({ source: 'wordlist' }).exec(),
      this.dictionaryModel.countDocuments({ source: 'hsk' }).exec(),
      this.dictionaryModel.countDocuments({ source: 'jlpt' }).exec(),
      this.dictionaryModel
        .countDocuments({
          $or: [{ phonetic: { $ne: '' } }, { audioUrl: { $ne: '' } }],
        })
        .exec(),
      this.dictionaryModel
        .countDocuments({ definitionVi: { $ne: '' } })
        .exec(),
    ]);

    return {
      totalWords,
      withDefinitions,
      websterCount,
      wordlistCount,
      hskCount,
      jlptCount,
      englishCount: Math.max(0, totalWords - hskCount - jlptCount),
      enrichedCount,
      vietnameseCount,
      sources: {
        websterUrl: WEBSTER_DICTIONARY_URL,
        wordlistUrl: ENGLISH_WORDS_LIST_URL,
        hskUrl: HSK_VOCABULARY_URL,
        localWebsterReady: Boolean(resolveLocalPublicFile('dictionary.json')),
        localHskReady: Boolean(resolveLocalPublicFile('hsk.json')),
        localJlptReady: Boolean(resolveLocalPublicFile('jlpt.csv')),
      },
      syncStatus: this.getSyncStatus(),
    };
  }

  async getStats() {
    const now = Date.now();
    if (this.statsCache && this.statsCache.expiresAt > now && !this.syncStatus.running) {
      return {
        ...this.statsCache.data,
        syncStatus: this.getSyncStatus(),
      };
    }

    const fresh = await this.computeStats();
    const { syncStatus: _ignored, ...cacheable } = fresh;
    this.statsCache = {
      data: cacheable,
      expiresAt: now + 5 * 60 * 1000,
    };
    return fresh;
  }

  async search(params: DictionarySearchParams) {
    const page = Math.max(1, Number(params.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(params.limit) || 24));
    const skip = (page - 1) * limit;

    const conditions: Record<string, unknown>[] = [];
    const q = params.q?.trim().toLowerCase() ?? '';
    const letter = params.letter?.trim().toLowerCase() ?? '';
    const level = params.level?.trim().toUpperCase() ?? '';

    const langFilter = this.buildLanguageFilter(params.language);
    if (Object.keys(langFilter).length > 0) {
      conditions.push(langFilter);
    }

    if (params.hasDefinition) {
      conditions.push({ hasDefinition: true });
    }

    if (level) {
      conditions.push({ levels: level });
    }

    if (
      params.language !== 'zh' &&
      params.language !== 'ja' &&
      letter &&
      ((letter >= 'a' && letter <= 'z') || letter === '#')
    ) {
      conditions.push({ firstLetter: letter });
    }

    if (q) {
      const escaped = escapeRegex(q);
      if (params.language === 'zh') {
        const isAscii = /^[a-z0-9\s'-]+$/i.test(q);
        if (isAscii) {
          conditions.push({
            $or: [
              { pinyinSearch: { $regex: `(^|\\s)${escaped}` } },
              { definition: { $regex: `\\b${escaped}`, $options: 'i' } },
            ],
          });
        } else {
          conditions.push({
            $or: [
              { word: { $regex: `^${escaped}` } },
              { traditional: { $regex: `^${escaped}` } },
              { word: { $regex: escaped } },
            ],
          });
        }
      } else if (params.language === 'ja') {
        const isAscii = /^[a-z0-9\s'-]+$/i.test(q);
        if (isAscii) {
          conditions.push({
            $or: [
              { pinyinSearch: { $regex: `(^|\\s)${escaped}` } },
              { definition: { $regex: `\\b${escaped}`, $options: 'i' } },
            ],
          });
        } else {
          conditions.push({
            $or: [
              { word: { $regex: `^${escaped}` } },
              { phonetic: { $regex: `^${escaped}` } },
              { word: { $regex: escaped } },
              { phonetic: { $regex: escaped } },
            ],
          });
        }
      } else {
        conditions.push({ word: { $regex: `^${escaped}` } });
      }
    }

    const filter =
      conditions.length === 0
        ? {}
        : conditions.length === 1
          ? conditions[0]
          : { $and: conditions };

    const sortSpec: Record<string, 1 | -1> =
      params.language === 'zh' || params.language === 'ja'
        ? { frequency: 1, word: 1 }
        : { word: 1 };

    const hasFilter = conditions.length > 0;
    const [items, total] = await Promise.all([
      this.dictionaryModel
        .find(filter)
        .sort(sortSpec)
        .skip(skip)
        .limit(limit)
        .lean()
        .exec(),
      hasFilter
        ? this.dictionaryModel.countDocuments(filter).exec()
        : this.dictionaryModel.estimatedDocumentCount().exec(),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    };
  }

  async getRandomWords(
    count = 8,
    hasDefinition = true,
    language?: DictionaryLanguage,
    level?: string,
  ) {
    const size = Math.min(30, Math.max(1, Number(count) || 8));
    const conditions: Record<string, unknown>[] = [];
    if (hasDefinition) {
      conditions.push({ hasDefinition: true });
    }
    const langFilter = this.buildLanguageFilter(language);
    if (Object.keys(langFilter).length > 0) {
      conditions.push(langFilter);
    }
    if (level?.trim()) {
      conditions.push({ levels: level.trim().toUpperCase() });
    }
    const matchStage =
      conditions.length === 0
        ? {}
        : conditions.length === 1
          ? conditions[0]
          : { $and: conditions };

    return this.dictionaryModel
      .aggregate([{ $match: matchStage }, { $sample: { size } }])
      .exec();
  }

  private async translateViaGemini(
    displayWord: string,
    language: DictionaryLanguage,
    definition: string,
    phonetic?: string,
  ): Promise<string> {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY')?.trim();
    const model = this.configService.get<string>('GEMINI_MODEL')?.trim();
    if (!apiKey || !model) return '';

    const snippet = definition.slice(0, 600);
    const dictLabel =
      language === 'zh'
        ? 'từ tiếng Trung sang tiếng Việt như một từ điển Trung - Việt'
        : language === 'ja'
          ? 'từ tiếng Nhật sang tiếng Việt như một từ điển Nhật - Việt'
          : 'từ tiếng Anh sang tiếng Việt như một từ điển Anh - Việt';

    const prompt = [
      `Hãy dịch ngắn gọn, tự nhiên và chính xác ${dictLabel}.`,
      `Từ: "${displayWord}"${phonetic ? ` (${phonetic})` : ''}`,
      snippet ? `Nghĩa tiếng Anh tham khảo: "${snippet}"` : '',
      `Chỉ trả về phần nghĩa tiếng Việt (ngắn gọn 1-2 dòng, phân tách các nghĩa chính bằng dấu chấm phẩy ";"), không giải thích thừa, không dùng markdown.`,
    ]
      .filter(Boolean)
      .join('\n');

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
      apiKey,
    )}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 160,
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`Gemini HTTP ${response.status}`);
    }

    const payload = (await response.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text = payload.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? '';
    return text.replace(/^["'`]+|["'`]+$/g, '').trim();
  }

  private async translateViaMyMemory(
    textToTranslate: string,
    sourceLang: 'en' | 'zh-CN' | 'ja' = 'en',
  ): Promise<string> {
    const clean = textToTranslate.trim().slice(0, 420);
    if (!clean) return '';

    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
      clean,
    )}&langpair=${encodeURIComponent(`${sourceLang}|vi`)}`;

    const response = await fetch(url);
    if (!response.ok) return '';

    const data = (await response.json()) as {
      responseStatus?: number;
      responseData?: { translatedText?: string };
    };
    const translated = data.responseData?.translatedText?.trim() ?? '';
    if (!translated || translated.toUpperCase().includes('MYMEMORY WARNING')) {
      return '';
    }
    return translated;
  }

  private async translateEntryToVietnamese(entry: {
    displayWord: string;
    language?: DictionaryLanguage;
    definition: string;
    phonetic?: string;
  }): Promise<string> {
    const lang: DictionaryLanguage =
      entry.language === 'zh'
        ? 'zh'
        : entry.language === 'ja'
          ? 'ja'
          : 'en';

    try {
      const geminiVi = await this.translateViaGemini(
        entry.displayWord,
        lang,
        entry.definition,
        entry.phonetic,
      );
      if (geminiVi) return geminiVi;
    } catch (err) {
      this.logger.warn(
        `Gemini Vietnamese translation fallback for "${entry.displayWord}": ${
          err instanceof Error ? err.message : String(err)
        }`,
      );
    }

    try {
      const fallbackText = entry.definition || entry.displayWord;
      const sourceLang: 'en' | 'zh-CN' | 'ja' = entry.definition
        ? 'en'
        : lang === 'zh'
          ? 'zh-CN'
          : lang === 'ja'
            ? 'ja'
            : 'en';
      return await this.translateViaMyMemory(fallbackText, sourceLang);
    } catch {
      return '';
    }
  }

  private async batchTranslateToVietnamese(
    entries: Array<DictionaryEntry & { _id?: Types.ObjectId }>,
  ): Promise<Map<string, string>> {
    const resultMap = new Map<string, string>();
    const keyOf = (e: { language?: DictionaryLanguage; word: string }) =>
      `${e.language || 'en'}:${e.word}`;

    const missing = entries.filter((e) => !e.definitionVi?.trim());
    for (const e of entries) {
      if (e.definitionVi?.trim()) {
        resultMap.set(keyOf(e), e.definitionVi.trim());
      }
    }
    if (missing.length === 0) return resultMap;

    const apiKey = this.configService.get<string>('GEMINI_API_KEY')?.trim();
    const model = this.configService.get<string>('GEMINI_MODEL')?.trim();

    if (apiKey && model) {
      try {
        const listPayload = missing.map((e) => ({
          key: keyOf(e),
          displayWord: e.displayWord,
          reading: e.phonetic || '',
          lang: e.language || 'en',
          def: (e.definition || '').slice(0, 180),
        }));

        const prompt = [
          `Translate each vocabulary entry below into a concise, natural Vietnamese dictionary meaning.`,
          `Return ONLY valid JSON mapping each exact "key" to its short Vietnamese meaning string (1 line, no markdown).`,
          `Entries: ${JSON.stringify(listPayload)}`,
        ].join('\n');

        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
          apiKey,
        )}`;
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              responseMimeType: 'application/json',
              temperature: 0.2,
            },
          }),
        });

        if (response.ok) {
          const payload = (await response.json()) as {
            candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
          };
          const rawText = payload.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
          if (rawText) {
            const cleaned = rawText
              .replace(/^```json\s*/i, '')
              .replace(/^```\s*/i, '')
              .replace(/\s*```$/, '');
            const parsed = JSON.parse(cleaned) as Record<string, string>;
            const bulkOps: AnyBulkWriteOperation<DictionaryEntry>[] = [];
            for (const entry of missing) {
              const k = keyOf(entry);
              const vi = parsed[k] ?? parsed[entry.word] ?? parsed[entry.displayWord];
              if (typeof vi === 'string' && vi.trim()) {
                resultMap.set(k, vi.trim());
                bulkOps.push({
                  updateOne: {
                    filter: {
                      word: entry.word,
                      ...this.buildLanguageFilter(entry.language || 'en'),
                    },
                    update: { $set: { definitionVi: vi.trim() } },
                  },
                });
              }
            }
            if (bulkOps.length > 0) {
              await this.dictionaryModel.bulkWrite(bulkOps, { ordered: false });
            }
          }
        }
      } catch (err) {
        this.logger.warn(
          `Batch Gemini Vietnamese translation failed: ${
            err instanceof Error ? err.message : String(err)
          }`,
        );
      }
    }

    const stillMissing = missing.filter((e) => !resultMap.has(keyOf(e)));
    if (stillMissing.length > 0) {
      const fallbackOps: AnyBulkWriteOperation<DictionaryEntry>[] = [];
      for (const entry of stillMissing) {
        const vi = await this.translateViaMyMemory(
          entry.definition || entry.displayWord,
          entry.definition
            ? 'en'
            : entry.language === 'zh'
              ? 'zh-CN'
              : entry.language === 'ja'
                ? 'ja'
                : 'en',
        ).catch(() => '');
        if (vi) {
          resultMap.set(keyOf(entry), vi);
          fallbackOps.push({
            updateOne: {
              filter: {
                word: entry.word,
                ...this.buildLanguageFilter(entry.language || 'en'),
              },
              update: { $set: { definitionVi: vi } },
            },
          });
        }
      }
      if (fallbackOps.length > 0) {
        await this.dictionaryModel.bulkWrite(fallbackOps, { ordered: false });
      }
    }

    return resultMap;
  }

  private async generateEnglishIpaViaGemini(word: string): Promise<string> {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY')?.trim();
    const model = this.configService.get<string>('GEMINI_MODEL')?.trim();
    if (!apiKey || !model) return '';

    try {
      const prompt = `Return ONLY the standard IPA phonetic transcription enclosed in slashes (e.g. /ˈæl.ɡə.rɪ.ðəm/) for the English word "${word}". No explanations, no extra text.`;
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
        apiKey,
      )}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.1,
            maxOutputTokens: 40,
          },
        }),
      });
      if (!response.ok) return '';
      const payload = (await response.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      const raw =
        payload.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? '';
      const match = raw.match(/\/[^/\n]{1,64}\//);
      return match ? match[0].trim() : '';
    } catch {
      return '';
    }
  }

  async getWord(
    rawWord: string,
    enrich = true,
    translateVi = true,
    language?: DictionaryLanguage,
  ) {
    const normalized = rawWord.trim().toLowerCase();
    if (!normalized) {
      throw new BadRequestException('Word parameter is required');
    }

    const langFilter = this.buildLanguageFilter(language);
    let entry = await this.dictionaryModel
      .findOne({ word: normalized, ...langFilter })
      .exec();

    const isCjk =
      language === 'zh' ||
      language === 'ja' ||
      entry?.language === 'zh' ||
      entry?.language === 'ja' ||
      /[\u3040-\u30ff\u4e00-\u9fff]/.test(normalized);

    if (enrich && !isCjk && (!entry || !entry.phonetic || !entry.audioUrl)) {
      const looked = await this.curriculumService
        .lookupFreeDictionary(normalized)
        .catch(() => null);

      if (looked) {
        if (entry) {
          let dirty = false;
          if (!entry.phonetic && looked.phonetic) {
            entry.phonetic = looked.phonetic;
            dirty = true;
          }
          if (!entry.audioUrl && looked.audioUrl) {
            entry.audioUrl = looked.audioUrl;
            dirty = true;
          }
          if (!entry.partOfSpeech && looked.partOfSpeech) {
            entry.partOfSpeech = looked.partOfSpeech;
            dirty = true;
          }
          if (!entry.exampleSentence && looked.exampleSentence) {
            entry.exampleSentence = looked.exampleSentence;
            dirty = true;
          }
          if (!entry.definition && looked.definition) {
            entry.definition = looked.definition;
            entry.hasDefinition = true;
            dirty = true;
          }
          if (dirty) {
            await entry.save();
          }
        } else {
          entry = await this.dictionaryModel
            .findOneAndUpdate(
              { language: 'en', word: normalized },
              {
                $setOnInsert: {
                  word: normalized,
                  displayWord: looked.term || normalized,
                  language: 'en' as DictionaryLanguage,
                  definition: looked.definition || '',
                  definitionVi: '',
                  hasDefinition: Boolean(looked.definition),
                  phonetic: looked.phonetic || '',
                  pinyinSearch: '',
                  traditional: '',
                  radical: '',
                  levels: [],
                  frequency: 0,
                  audioUrl: looked.audioUrl || '',
                  partOfSpeech: looked.partOfSpeech || '',
                  exampleSentence: looked.exampleSentence || '',
                  firstLetter: getFirstLetter(normalized),
                  wordLength: normalized.length,
                  source: 'custom' as DictionarySource,
                },
              },
              { upsert: true, new: true },
            )
            .exec();
        }
      }
    }

    if (!entry) {
      throw new NotFoundException(`Word "${rawWord}" not found in dictionary`);
    }

    const needsIpa = enrich && !isCjk && !entry.phonetic?.trim();
    const needsVi = translateVi && !entry.definitionVi?.trim();

    if (needsIpa || needsVi) {
      const [generatedIpa, vi] = await Promise.all([
        needsIpa
          ? this.generateEnglishIpaViaGemini(entry.displayWord)
          : Promise.resolve(''),
        needsVi
          ? this.translateEntryToVietnamese({
              displayWord: entry.displayWord,
              language: entry.language,
              definition: entry.definition,
              phonetic: entry.phonetic,
            })
          : Promise.resolve(''),
      ]);

      let dirty = false;
      if (generatedIpa) {
        entry.phonetic = generatedIpa;
        dirty = true;
      }
      if (vi) {
        entry.definitionVi = vi;
        dirty = true;
      }
      if (dirty) {
        await entry.save();
      }
    }

    return entry.toObject();
  }

  private detectQuickLanguage(
    word: string,
    hint?: DictionaryLanguage,
  ): DictionaryLanguage {
    if (/[\u3040-\u30ff]/.test(word)) return 'ja';
    if (/[\u4e00-\u9fff]/.test(word)) return hint === 'ja' ? 'ja' : 'zh';
    if (hint) return hint;
    return 'en';
  }

  private getEnglishCandidateStems(normalized: string): string[] {
    const stems = [normalized];
    if (normalized.length > 4 && normalized.endsWith('ies')) {
      stems.push(`${normalized.slice(0, -3)}y`);
    }
    if (normalized.length > 4 && normalized.endsWith('ing')) {
      stems.push(normalized.slice(0, -3));
      stems.push(`${normalized.slice(0, -3)}e`);
    }
    if (normalized.length > 3 && normalized.endsWith('ed')) {
      stems.push(normalized.slice(0, -2));
      stems.push(normalized.slice(0, -1));
    }
    if (normalized.length > 3 && normalized.endsWith('es')) {
      stems.push(normalized.slice(0, -2));
    }
    if (normalized.length > 2 && normalized.endsWith('s')) {
      stems.push(normalized.slice(0, -1));
    }
    return Array.from(new Set(stems.filter((s) => s.length >= 2)));
  }

  private putQuickCache(key: string, val: QuickWordLookupResult): void {
    if (this.quickLookupCache.size >= 400) {
      const oldest = this.quickLookupCache.keys().next().value;
      if (oldest) this.quickLookupCache.delete(oldest);
    }
    this.quickLookupCache.set(key, val);
  }

  async quickLookup(dto: QuickLookupDto): Promise<QuickWordLookupResult> {
    const cleanedWord = (dto.word || '')
      .trim()
      .replace(/^[.,!?;:"'“”‘’()[\]{}<>«»、。！？「」『』（）…]+/, '')
      .replace(/[.,!?;:"'“”‘’()[\]{}<>«»、。！？「」『』（）…]+$/, '');

    if (!cleanedWord) {
      throw new BadRequestException('word is required');
    }

    const lang = this.detectQuickLanguage(cleanedWord, dto.language);
    const normalized = cleanedWord.toLowerCase();
    const context = (dto.contextSentence || '').trim().slice(0, 280);
    const cacheKey = `${lang}:${normalized}::${context.toLowerCase().slice(0, 100)}`;

    const cached = this.quickLookupCache.get(cacheKey);
    if (cached) {
      return cached;
    }

    // 1. Check MongoDB dictionary (exact match or basic English stem)
    const langFilter = this.buildLanguageFilter(lang);
    const candidates =
      lang === 'en' ? this.getEnglishCandidateStems(normalized) : [normalized];

    let dbEntry = await this.dictionaryModel
      .findOne({ word: normalized, ...langFilter })
      .exec();
    if (!dbEntry && candidates.length > 1) {
      dbEntry = await this.dictionaryModel
        .findOne({ word: { $in: candidates }, ...langFilter })
        .exec();
    }

    // Fast path: exact DB hit already having Vietnamese meaning & phonetic and no context sentence
    if (
      dbEntry &&
      dbEntry.definitionVi?.trim() &&
      dbEntry.phonetic?.trim() &&
      !context
    ) {
      const result: QuickWordLookupResult = {
        word: cleanedWord,
        baseForm: dbEntry.displayWord || dbEntry.word,
        language: lang,
        phonetic: dbEntry.phonetic.trim(),
        partOfSpeech: dbEntry.partOfSpeech || '',
        meaningVi: dbEntry.definitionVi.trim(),
        otherMeaningsVi: [],
        contextNoteVi: '',
        example: dbEntry.exampleSentence || '',
        exampleVi: '',
        audioUrl: dbEntry.audioUrl || undefined,
        source: 'db',
      };
      this.putQuickCache(cacheKey, result);
      return result;
    }

    // 2. Context-aware fast Gemini lookup (gives exact meaning in this conversation!)
    const apiKey = this.configService.get<string>('GEMINI_API_KEY')?.trim();
    const configuredModel =
      this.configService.get<string>('GEMINI_MODEL')?.trim() ||
      'gemini-3.5-flash-lite';
    const modelsToTry = Array.from(
      new Set([
        configuredModel,
        'gemini-3.5-flash-lite',
        'gemini-3.5-flash',
        'gemini-3.1-flash-lite',
      ]),
    );

    if (apiKey) {
      const langLabel =
        lang === 'zh'
          ? 'Chinese (Simplified/Traditional)'
          : lang === 'ja'
            ? 'Japanese'
            : 'English';

      const prompt = `You are an instant pop-up dictionary for Vietnamese language learners.
Explain the clicked word concisely and accurately in Vietnamese.
- Word clicked: "${cleanedWord}"
- Detected language: ${langLabel}
- Context sentence: ${context ? `"${context}"` : '(none)'}
${dbEntry?.definition ? `- Reference dictionary definition: "${dbEntry.definition.slice(0, 180)}"` : ''}

Return ONLY valid JSON with these exact keys:
{
  "baseForm": "dictionary base form of the word (or same as clicked word if already base form)",
  "phonetic": "IPA (for English), Pinyin with tone marks (for Chinese), or Hiragana + Romaji (for Japanese)",
  "partOfSpeech": "short Vietnamese part of speech (e.g., danh từ, động từ, tính từ, trạng từ, cụm từ, trợ từ)",
  "meaningVi": "crisp, natural Vietnamese meaning specifically matching this context (3-10 words)",
  "otherMeaningsVi": ["1-2 other common short Vietnamese meanings if different, otherwise empty array []"],
  "contextNoteVi": "1 very short Vietnamese sentence explaining how it is used in the context sentence (or empty string if no context)",
  "example": "1 short everyday real-life example sentence in the target language",
  "exampleVi": "natural Vietnamese translation of the example"
}`;

      for (const model of modelsToTry) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 8000);
        try {
          const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
            apiKey,
          )}`;
          const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: controller.signal,
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: {
                responseMimeType: 'application/json',
                temperature: 0.2,
              },
            }),
          });
          clearTimeout(timer);

          if (!response.ok) {
            if (response.status === 429 || response.status >= 500 || response.status === 404) {
              continue;
            }
            break;
          }

          const payload = (await response.json()) as {
            candidates?: Array<{
              content?: { parts?: Array<{ text?: string }> };
            }>;
          };
          const rawText =
            payload.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
          if (!rawText) continue;

          const cleaned = rawText
            .replace(/^```json\s*/i, '')
            .replace(/^```\s*/i, '')
            .replace(/\s*```$/, '');
          const parsed = JSON.parse(cleaned) as Partial<QuickWordLookupResult>;

          if (parsed.meaningVi && parsed.meaningVi.trim()) {
            const result: QuickWordLookupResult = {
              word: cleanedWord,
              baseForm: (parsed.baseForm || dbEntry?.displayWord || cleanedWord).trim(),
              language: lang,
              phonetic: (parsed.phonetic || dbEntry?.phonetic || '').trim(),
              partOfSpeech: (
                parsed.partOfSpeech ||
                dbEntry?.partOfSpeech ||
                ''
              ).trim(),
              meaningVi: parsed.meaningVi.trim(),
              otherMeaningsVi: Array.isArray(parsed.otherMeaningsVi)
                ? parsed.otherMeaningsVi
                    .map((m) => String(m || '').trim())
                    .filter(Boolean)
                    .slice(0, 3)
                : [],
              contextNoteVi: (parsed.contextNoteVi || '').trim(),
              example: (parsed.example || dbEntry?.exampleSentence || '').trim(),
              exampleVi: (parsed.exampleVi || '').trim(),
              audioUrl: dbEntry?.audioUrl || undefined,
              source: 'gemini',
            };

            // Opportunistically cache definitionVi/phonetic back to DB entry
            if (dbEntry && (!dbEntry.definitionVi?.trim() || !dbEntry.phonetic?.trim())) {
              if (!dbEntry.definitionVi?.trim()) {
                dbEntry.definitionVi = result.meaningVi;
              }
              if (!dbEntry.phonetic?.trim() && result.phonetic) {
                dbEntry.phonetic = result.phonetic;
              }
              dbEntry.save().catch(() => {});
            }

            this.putQuickCache(cacheKey, result);
            return result;
          }
        } catch {
          clearTimeout(timer);
          continue;
        }
      }
    }

    // 3. Fallback: DB entry + MyMemory translation
    if (dbEntry) {
      let meaningVi = dbEntry.definitionVi?.trim() || '';
      if (!meaningVi) {
        meaningVi = await this.translateViaMyMemory(
          dbEntry.definition || dbEntry.displayWord,
          lang === 'zh' ? 'zh-CN' : lang === 'ja' ? 'ja' : 'en',
        ).catch(() => '');
      }
      const result: QuickWordLookupResult = {
        word: cleanedWord,
        baseForm: dbEntry.displayWord || dbEntry.word,
        language: lang,
        phonetic: dbEntry.phonetic || '',
        partOfSpeech: dbEntry.partOfSpeech || '',
        meaningVi: meaningVi || dbEntry.definition || cleanedWord,
        otherMeaningsVi: [],
        contextNoteVi: '',
        example: dbEntry.exampleSentence || '',
        exampleVi: '',
        audioUrl: dbEntry.audioUrl || undefined,
        source: 'db',
      };
      this.putQuickCache(cacheKey, result);
      return result;
    }

    const fallbackVi = await this.translateViaMyMemory(
      cleanedWord,
      lang === 'zh' ? 'zh-CN' : lang === 'ja' ? 'ja' : 'en',
    ).catch(() => '');

    const fallbackResult: QuickWordLookupResult = {
      word: cleanedWord,
      baseForm: cleanedWord,
      language: lang,
      phonetic: '',
      partOfSpeech: '',
      meaningVi: fallbackVi || 'Chưa tìm thấy nghĩa của từ này.',
      otherMeaningsVi: [],
      contextNoteVi: '',
      example: '',
      exampleVi: '',
      source: 'fallback',
    };
    this.putQuickCache(cacheKey, fallbackResult);
    return fallbackResult;
  }

  async retranslateWordToVietnamese(
    rawWord: string,
    language?: DictionaryLanguage,
  ) {
    const normalized = rawWord.trim().toLowerCase();
    if (!normalized) {
      throw new BadRequestException('Word parameter is required');
    }
    const langFilter = this.buildLanguageFilter(language);
    const entry = await this.dictionaryModel
      .findOne({ word: normalized, ...langFilter })
      .exec();
    if (!entry) {
      throw new NotFoundException(`Word "${rawWord}" not found in dictionary`);
    }
    const vi = await this.translateEntryToVietnamese({
      displayWord: entry.displayWord,
      language: entry.language,
      definition: entry.definition,
      phonetic: entry.phonetic,
    });
    if (vi) {
      entry.definitionVi = vi;
      await entry.save();
    }
    return entry.toObject();
  }

  async saveWordToSrs(
    userId: string,
    rawWord: string,
    language?: DictionaryLanguage,
  ) {
    const entry = await this.getWord(rawWord, true, true, language);
    const shortEnglish =
      entry.definition && entry.definition.length > 260
        ? `${entry.definition.slice(0, 257)}...`
        : entry.definition || entry.displayWord;
    const preferredTranslation = entry.definitionVi?.trim() || shortEnglish;

    const langTag = `lang:${entry.language || 'en'}`;
    const tags = ['dictionary', langTag, entry.source, ...(entry.levels ?? [])];
    const vocab = await this.vocabModel
      .findOneAndUpdate(
        { lessonId: null, term: entry.displayWord, phonetic: entry.phonetic || '' },
        {
          $set: {
            phonetic: entry.phonetic || '',
            audioUrl: entry.audioUrl || '',
            partOfSpeech: entry.partOfSpeech || 'noun',
            translation: preferredTranslation,
            exampleSentence: entry.exampleSentence || '',
          },
          $setOnInsert: {
            lessonId: null,
            term: entry.displayWord,
            exampleTranslation: '',
            tags,
          },
        },
        { upsert: true, new: true },
      )
      .exec();

    const card = await this.srsService.enrollCard(userId, String(vocab._id));
    return { vocab, card, entry };
  }

  startSync(dto: SyncDictionaryDto) {
    if (this.syncStatus.running) {
      throw new ConflictException(
        'A dictionary sync job is already running. Please wait for it to finish.',
      );
    }

    if (dto.source === 'custom') {
      const url = dto.customUrl?.trim() ?? '';
      if (!/^https?:\/\//i.test(url)) {
        throw new BadRequestException(
          'customUrl must be a valid http(s) JSON/CSV URL when source is "custom"',
        );
      }
    }

    this.syncStatus = {
      running: true,
      source: dto.source,
      phase: 'downloading',
      message: 'Starting dictionary sync...',
      processed: 0,
      total: 0,
      upserted: 0,
      updated: 0,
      startedAt: new Date().toISOString(),
      finishedAt: null,
      error: null,
    };

    void this.runSyncJob(dto);
    return { started: true, status: this.getSyncStatus() };
  }

  private async runSyncJob(dto: SyncDictionaryDto) {
    try {
      await this.ensureMultiLanguageIndex();

      if (dto.source === 'webster') {
        await this.importFromSource(
          WEBSTER_DICTIONARY_URL,
          'webster',
          dto.limit,
          'dictionary.json',
        );
      } else if (dto.source === 'wordlist') {
        await this.importFromSource(
          ENGLISH_WORDS_LIST_URL,
          'wordlist',
          dto.limit,
        );
      } else if (dto.source === 'hsk') {
        await this.importFromSource(
          HSK_VOCABULARY_URL,
          'hsk',
          dto.limit,
          'hsk.json',
        );
      } else if (dto.source === 'jlpt') {
        await this.importFromSource('', 'jlpt', dto.limit, 'jlpt.csv');
      } else if (dto.source === 'both') {
        await this.importFromSource(
          WEBSTER_DICTIONARY_URL,
          'webster',
          dto.limit,
          'dictionary.json',
        );
        await this.importFromSource(
          ENGLISH_WORDS_LIST_URL,
          'wordlist',
          dto.limit,
        );
      } else if (dto.source === 'all') {
        if (resolveLocalPublicFile('jlpt.csv')) {
          await this.importFromSource('', 'jlpt', dto.limit, 'jlpt.csv');
        }
        await this.importFromSource(
          HSK_VOCABULARY_URL,
          'hsk',
          dto.limit,
          'hsk.json',
        );
        await this.importFromSource(
          WEBSTER_DICTIONARY_URL,
          'webster',
          dto.limit,
          'dictionary.json',
        );
      } else if (dto.source === 'custom' && dto.customUrl) {
        await this.importFromSource(dto.customUrl.trim(), 'custom', dto.limit);
      }

      this.syncStatus = {
        ...this.syncStatus,
        running: false,
        phase: 'done',
        message: `Completed! Upserted ${this.syncStatus.upserted.toLocaleString()} new words, updated ${this.syncStatus.updated.toLocaleString()} words.`,
        finishedAt: new Date().toISOString(),
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      this.logger.error(`Dictionary sync failed: ${message}`);
      this.syncStatus = {
        ...this.syncStatus,
        running: false,
        phase: 'error',
        message: `Sync failed: ${message}`,
        error: message,
        finishedAt: new Date().toISOString(),
      };
    }
  }

  async importFromSource(
    url: string,
    source: DictionarySource,
    limit?: number,
    localFilename?: string,
    onProgress?: (processed: number, total: number) => void,
  ): Promise<{ total: number; upserted: number; updated: number }> {
    const localFile = localFilename
      ? resolveLocalPublicFile(localFilename)
      : null;

    let entries: NormalizedDictionaryRow[] = [];

    if (source === 'jlpt' || localFilename?.endsWith('.csv') || url.endsWith('.csv')) {
      let csvText = '';
      if (localFile) {
        this.syncStatus = {
          ...this.syncStatus,
          phase: 'downloading',
          message: `Reading local web/public/${localFilename}...`,
        };
        csvText = fs.readFileSync(localFile, 'utf-8');
      } else if (url) {
        this.syncStatus = {
          ...this.syncStatus,
          phase: 'downloading',
          message: `Downloading ${source} CSV...`,
        };
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error(`HTTP ${response.status} while fetching ${url}`);
        }
        csvText = await response.text();
      } else {
        throw new Error(
          `Local file web/public/${localFilename} not found for ${source}.`,
        );
      }
      entries = normalizeEntriesFromJlptCsv(csvText, limit);
    } else {
      let json: unknown;
      if (localFile) {
        this.syncStatus = {
          ...this.syncStatus,
          phase: 'downloading',
          message: `Reading local web/public/${localFilename}...`,
        };
        json = JSON.parse(fs.readFileSync(localFile, 'utf-8')) as unknown;
      } else {
        this.syncStatus = {
          ...this.syncStatus,
          phase: 'downloading',
          message: `Downloading ${source} JSON from GitHub...`,
        };
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error(
            `Failed to fetch dictionary JSON (HTTP ${response.status}) from ${url}`,
          );
        }
        json = (await response.json()) as unknown;
      }
      entries = normalizeEntriesFromJson(json, source, limit);
    }

    if (entries.length === 0) {
      throw new Error('No valid dictionary entries found in the source.');
    }

    this.syncStatus = {
      ...this.syncStatus,
      phase: 'importing',
      total: this.syncStatus.total + entries.length,
      message: `Importing ${entries.length.toLocaleString()} ${source} words into MongoDB...`,
    };

    const BATCH_SIZE = 4000;
    let totalUpserted = 0;
    let totalUpdated = 0;

    for (let i = 0; i < entries.length; i += BATCH_SIZE) {
      const batch = entries.slice(i, i + BATCH_SIZE);
      const ops: AnyBulkWriteOperation<DictionaryEntry>[] = [];

      for (const item of batch) {
        const hasDef = item.definition.length > 0;
        const firstLetter =
          item.language === 'en'
            ? getFirstLetter(item.word)
            : getFirstLetter(item.pinyinSearch || '#');
        const wordLength = item.word.length;

        if (hasDef || item.language !== 'en') {
          ops.push({
            updateOne: {
              filter: { language: item.language, word: item.word },
              update: {
                $set: {
                  displayWord: item.displayWord,
                  language: item.language,
                  definition: item.definition,
                  hasDefinition: hasDef,
                  ...(item.phonetic ? { phonetic: item.phonetic } : {}),
                  ...(item.pinyinSearch
                    ? { pinyinSearch: item.pinyinSearch }
                    : {}),
                  ...(item.traditional
                    ? { traditional: item.traditional }
                    : {}),
                  ...(item.radical ? { radical: item.radical } : {}),
                  ...(item.levels.length > 0 ? { levels: item.levels } : {}),
                  ...(item.frequency ? { frequency: item.frequency } : {}),
                  ...(item.partOfSpeech
                    ? { partOfSpeech: item.partOfSpeech }
                    : {}),
                  firstLetter,
                  wordLength,
                  source,
                },
                $setOnInsert: {
                  word: item.word,
                  definitionVi: '',
                  audioUrl: '',
                  exampleSentence: '',
                  ...(item.phonetic ? {} : { phonetic: '' }),
                  ...(item.pinyinSearch ? {} : { pinyinSearch: '' }),
                  ...(item.traditional ? {} : { traditional: '' }),
                  ...(item.radical ? {} : { radical: '' }),
                  ...(item.levels.length > 0 ? {} : { levels: [] }),
                  ...(item.frequency ? {} : { frequency: 0 }),
                  ...(item.partOfSpeech ? {} : { partOfSpeech: '' }),
                },
              },
              upsert: true,
            },
          });
        } else {
          ops.push({
            updateOne: {
              filter: { language: item.language, word: item.word },
              update: {
                $setOnInsert: {
                  word: item.word,
                  displayWord: item.displayWord,
                  language: item.language,
                  definition: '',
                  definitionVi: '',
                  hasDefinition: false,
                  phonetic: '',
                  pinyinSearch: '',
                  traditional: '',
                  radical: '',
                  levels: [],
                  frequency: 0,
                  audioUrl: '',
                  partOfSpeech: '',
                  exampleSentence: '',
                  firstLetter,
                  wordLength,
                  source,
                },
              },
              upsert: true,
            },
          });
        }
      }

      if (ops.length === 0) continue;
      const res = await this.dictionaryModel.bulkWrite(ops, { ordered: false });
      totalUpserted += res.upsertedCount;
      totalUpdated += res.modifiedCount;

      this.syncStatus = {
        ...this.syncStatus,
        processed: this.syncStatus.processed + batch.length,
        upserted: this.syncStatus.upserted + res.upsertedCount,
        updated: this.syncStatus.updated + res.modifiedCount,
        message: `Importing ${source}: ${Math.min(i + batch.length, entries.length).toLocaleString()} / ${entries.length.toLocaleString()} words...`,
      };

      onProgress?.(Math.min(i + batch.length, entries.length), entries.length);
    }

    return {
      total: entries.length,
      upserted: totalUpserted,
      updated: totalUpdated,
    };
  }

  async importToLesson(dto: ImportDictionaryToLessonDto) {
    if (!Types.ObjectId.isValid(dto.lessonId)) {
      throw new BadRequestException('Invalid lessonId');
    }

    let entries: Array<DictionaryEntry & { _id?: Types.ObjectId }> = [];

    if (Array.isArray(dto.words) && dto.words.length > 0) {
      const normalizedWords = Array.from(
        new Set(dto.words.map((w) => w.trim().toLowerCase()).filter(Boolean)),
      ).slice(0, 100);

      const langFilter = this.buildLanguageFilter(dto.language);
      entries = await this.dictionaryModel
        .find({ word: { $in: normalizedWords }, ...langFilter })
        .lean<Array<DictionaryEntry & { _id: Types.ObjectId }>>()
        .exec();
    } else {
      const limit = Math.min(50, Math.max(1, Number(dto.limit) || 10));
      const conditions: Record<string, unknown>[] = [];
      const langFilter = this.buildLanguageFilter(dto.language);
      if (Object.keys(langFilter).length > 0) {
        conditions.push(langFilter);
      }
      if (dto.hasDefinitionOnly !== false) {
        conditions.push({ hasDefinition: true });
      }
      if (dto.level?.trim()) {
        conditions.push({ levels: dto.level.trim().toUpperCase() });
      }
      if (
        dto.letter?.trim() &&
        dto.language !== 'zh' &&
        dto.language !== 'ja'
      ) {
        conditions.push({ firstLetter: dto.letter.trim().toLowerCase() });
      }
      if (dto.query?.trim()) {
        const escaped = escapeRegex(dto.query.trim().toLowerCase());
        if (dto.language === 'zh' || dto.language === 'ja') {
          conditions.push({
            $or: [
              { word: { $regex: escaped } },
              { phonetic: { $regex: escaped } },
              { pinyinSearch: { $regex: `(^|\\s)${escaped}` } },
            ],
          });
        } else {
          conditions.push({ word: { $regex: `^${escaped}` } });
        }
      }

      const filter =
        conditions.length === 0
          ? {}
          : conditions.length === 1
            ? conditions[0]
            : { $and: conditions };

      if (dto.random) {
        entries = await this.dictionaryModel
          .aggregate<DictionaryEntry & { _id: Types.ObjectId }>([
            { $match: filter },
            { $sample: { size: limit } },
          ])
          .exec();
      } else {
        const sortSpec: Record<string, 1 | -1> =
          dto.language === 'zh' || dto.language === 'ja'
            ? { frequency: 1, word: 1 }
            : { word: 1 };
        entries = await this.dictionaryModel
          .find(filter)
          .sort(sortSpec)
          .limit(limit)
          .lean<Array<DictionaryEntry & { _id: Types.ObjectId }>>()
          .exec();
      }
    }

    if (entries.length === 0) {
      throw new BadRequestException(
        'No matching dictionary entries found to import. Sync the dictionary first or adjust your filter.',
      );
    }

    const isNonEnglishBatch = entries.every(
      (e) => e.language === 'zh' || e.language === 'ja',
    );
    const shouldTranslateVi = dto.autoTranslateVi !== false;
    const viMap = shouldTranslateVi
      ? await this.batchTranslateToVietnamese(entries)
      : new Map<string, string>();

    const items = entries.map((entry) => {
      const k = `${entry.language || 'en'}:${entry.word}`;
      const viMeaning = viMap.get(k) || entry.definitionVi?.trim();
      const fallbackDef =
        entry.definition && entry.definition.length > 350
          ? `${entry.definition.slice(0, 347)}...`
          : entry.definition || entry.displayWord;

      return {
        term: entry.displayWord,
        translation: viMeaning || fallbackDef,
        phonetic: entry.phonetic || '',
        audioUrl: entry.audioUrl || '',
        partOfSpeech: entry.partOfSpeech || 'noun',
        exampleSentence: entry.exampleSentence || '',
        exampleTranslation: '',
        tags: ['dictionary', entry.source, ...(entry.levels ?? [])],
      };
    });

    return this.curriculumService.bulkImportVocab(
      dto.lessonId,
      items,
      Boolean(dto.autoEnrichAudio) && !isNonEnglishBatch,
    );
  }
}
