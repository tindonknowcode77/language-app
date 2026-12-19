import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { UsersService } from '../users/users.service';
import {
  ContextQuizCardInputDto,
  GenerateContextQuizDto,
  ReviewCardDto,
} from './dto/review-card.dto';
import { SrsCard, SrsCardDocument } from './schemas/srs-card.schema';

export interface SrsContextQuestion {
  cardId: string;
  term: string;
  phonetic: string;
  translation: string;
  language: 'en' | 'zh' | 'ja';
  settingEmoji: string;
  settingLabelVi: string;
  situationVi: string;
  sentenceWithBlank: string;
  fullSentence: string;
  fullSentenceVi: string;
  options: string[];
  correctOption: string;
  usageTipVi: string;
}

@Injectable()
export class SrsService {
  private readonly logger = new Logger(SrsService.name);
  private readonly contextCache = new Map<string, SrsContextQuestion>();

  constructor(
    @InjectModel(SrsCard.name)
    private readonly srsCardModel: Model<SrsCardDocument>,
    private readonly usersService: UsersService,
    private readonly configService: ConfigService,
  ) {}

  async getDueCards(userId: string, limit = 50) {
    const safeLimit = Math.min(200, Math.max(1, Number(limit) || 50));
    const docs = await this.srsCardModel
      .find({
        userId: new Types.ObjectId(userId),
        nextReviewAt: { $lte: new Date() },
      })
      .populate('vocabId')
      .sort({ nextReviewAt: 1 })
      .limit(safeLimit)
      .lean()
      .exec();

    return docs.filter((doc) => Boolean(doc.vocabId));
  }

  async getAllCards(userId: string, limit = 250) {
    const safeLimit = Math.min(500, Math.max(1, Number(limit) || 250));
    const docs = await this.srsCardModel
      .find({
        userId: new Types.ObjectId(userId),
      })
      .populate('vocabId')
      .sort({ nextReviewAt: 1, lapses: -1, createdAt: -1 })
      .limit(safeLimit)
      .lean()
      .exec();

    const nowMs = Date.now();
    const cards = docs.filter((doc) => Boolean(doc.vocabId));

    let due = 0;
    let learning = 0;
    let mastered = 0;

    for (const c of cards) {
      const dueNow = new Date(c.nextReviewAt).getTime() <= nowMs;
      if (dueNow) due += 1;
      if (c.repetitions >= 2 && c.intervalDays >= 6 && !dueNow) {
        mastered += 1;
      } else {
        learning += 1;
      }
    }

    return {
      cards,
      stats: {
        total: cards.length,
        due,
        learning,
        mastered,
      },
    };
  }

  async resetCard(userId: string, cardId: string) {
    const updated = await this.srsCardModel
      .findOneAndUpdate(
        {
          _id: new Types.ObjectId(cardId),
          userId: new Types.ObjectId(userId),
        },
        {
          $set: {
            repetitions: 0,
            intervalDays: 0,
            nextReviewAt: new Date(),
          },
        },
        { new: true },
      )
      .populate('vocabId')
      .lean()
      .exec();

    if (!updated) {
      throw new NotFoundException('SRS card not found');
    }
    return updated;
  }

  async deleteCard(userId: string, cardId: string) {
    const deleted = await this.srsCardModel
      .findOneAndDelete({
        _id: new Types.ObjectId(cardId),
        userId: new Types.ObjectId(userId),
      })
      .exec();

    if (!deleted) {
      throw new NotFoundException('SRS card not found');
    }
    return { deleted: true, cardId };
  }

  async enrollCard(userId: string, vocabId: string) {
    return this.srsCardModel
      .findOneAndUpdate(
        {
          userId: new Types.ObjectId(userId),
          vocabId: new Types.ObjectId(vocabId),
        },
        {
          $setOnInsert: {
            userId: new Types.ObjectId(userId),
            vocabId: new Types.ObjectId(vocabId),
            easeFactor: 2.5,
            intervalDays: 0,
            repetitions: 0,
            lapses: 0,
            nextReviewAt: new Date(),
          },
        },
        { upsert: true, new: true },
      )
      .exec();
  }

  async enrollMany(userId: string, vocabIds: string[]): Promise<number> {
    if (vocabIds.length === 0) return 0;
    const uid = new Types.ObjectId(userId);
    const now = new Date();
    const ops = vocabIds.map((vid) => ({
      updateOne: {
        filter: { userId: uid, vocabId: new Types.ObjectId(vid) },
        update: {
          $setOnInsert: {
            userId: uid,
            vocabId: new Types.ObjectId(vid),
            easeFactor: 2.5,
            intervalDays: 0,
            repetitions: 0,
            lapses: 0,
            nextReviewAt: now,
          },
        },
        upsert: true,
      },
    }));
    const res = await this.srsCardModel.bulkWrite(ops, { ordered: false });
    return res.upsertedCount;
  }

  async reviewCard(userId: string, cardId: string, dto: ReviewCardDto) {
    const card = await this.srsCardModel
      .findOne({
        _id: new Types.ObjectId(cardId),
        userId: new Types.ObjectId(userId),
      })
      .exec();

    if (!card) {
      throw new NotFoundException('SRS card not found');
    }

    const { quality, practiceMode } = dto;
    let { easeFactor, intervalDays, repetitions, lapses } = card;
    const now = new Date();

    if (practiceMode) {
      // Unlimited free-repeat drill: keep SM-2 schedule healthy while tracking misses
      if (quality < 3) {
        lapses += 1;
        repetitions = 0;
        intervalDays = 0;
        card.nextReviewAt = now;
      } else if (repetitions === 0) {
        repetitions = 1;
        intervalDays = 1;
        card.nextReviewAt = new Date(now.getTime() + 24 * 60 * 60 * 1000);
      }
      card.repetitions = repetitions;
      card.intervalDays = intervalDays;
      card.lapses = lapses;
      card.lastReviewedAt = now;

      const saved = await card.save();
      await this.usersService.awardXpAndUpdateStreak(userId, 3);
      return saved;
    }

    if (quality < 3) {
      // Forgotten card stays due now so learner can repeat it until remembered!
      repetitions = 0;
      intervalDays = 0;
      lapses += 1;
    } else {
      if (repetitions === 0) {
        intervalDays = 1;
      } else if (repetitions === 1) {
        intervalDays = 6;
      } else {
        intervalDays = Math.round(intervalDays * easeFactor);
      }
      repetitions += 1;
    }

    easeFactor = Math.max(
      1.3,
      Number(
        (easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))).toFixed(2),
      ),
    );

    const nextReviewAt =
      intervalDays > 0
        ? new Date(now.getTime() + intervalDays * 24 * 60 * 60 * 1000)
        : now;

    card.easeFactor = easeFactor;
    card.intervalDays = intervalDays;
    card.repetitions = repetitions;
    card.lapses = lapses;
    card.lastReviewedAt = now;
    card.nextReviewAt = nextReviewAt;

    const saved = await card.save();
    await this.usersService.awardXpAndUpdateStreak(userId, 5);
    return saved;
  }

  private detectCardLanguage(
    term: string,
    hint?: 'en' | 'zh' | 'ja',
    phonetic?: string,
  ): 'en' | 'zh' | 'ja' {
    if (hint === 'en' || hint === 'zh' || hint === 'ja') return hint;
    if (/[\u3040-\u30ff]/.test(term) || /[\u3040-\u30ff]/.test(phonetic || '')) {
      return 'ja';
    }
    if (/[\u4e00-\u9fff]/.test(term)) return 'zh';
    return 'en';
  }

  private buildFallbackContextQuestion(
    card: ContextQuizCardInputDto,
    allCards: ContextQuizCardInputDto[],
  ): SrsContextQuestion {
    const lang = this.detectCardLanguage(card.term, card.language, card.phonetic);
    const term = card.term.trim();
    const translation = card.translation.trim();
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const hasExample =
      Boolean(card.exampleSentence?.trim()) &&
      new RegExp(escaped, 'i').test(card.exampleSentence || '');

    const fullSentence = hasExample
      ? (card.exampleSentence || '').trim()
      : lang === 'zh'
        ? `在日常对话中，你可以直接说：“${term}”。`
        : lang === 'ja'
          ? `日常会話で「${term}」と使います。`
          : `In everyday conversation, you can say: "${term}".`;

    const sentenceWithBlank = hasExample
      ? fullSentence.replace(new RegExp(escaped, 'i'), '______')
      : lang === 'zh'
        ? '在日常对话中，你可以直接说：“______”。'
        : lang === 'ja'
          ? '日常会話で「______」と使います。'
          : 'Choose the right word/phrase to complete this real-life expression: "______"';

    const distractors = allCards
      .filter(
        (c) =>
          c.cardId !== card.cardId &&
          c.term.trim().toLowerCase() !== term.toLowerCase(),
      )
      .map((c) => c.term.trim())
      .slice(0, 3);

    const defaultsByLang: Record<'en' | 'zh' | 'ja', string[]> = {
      en: ['actually', 'definitely', 'however', 'meanwhile'],
      zh: ['谢谢', '不好意思', '没关系', '当然'],
      ja: ['すみません', 'ありがとう', '大丈夫', 'お願いします'],
    };

    for (const filler of defaultsByLang[lang]) {
      if (distractors.length >= 3) break;
      if (
        filler.toLowerCase() !== term.toLowerCase() &&
        !distractors.includes(filler)
      ) {
        distractors.push(filler);
      }
    }

    const options = [term, ...distractors.slice(0, 3)].sort(
      () => Math.random() - 0.5,
    );

    return {
      cardId: card.cardId,
      term,
      phonetic: card.phonetic || '',
      translation,
      language: lang,
      settingEmoji: '💬',
      settingLabelVi: 'Giao tiếp hằng ngày',
      situationVi: `Bạn muốn diễn đạt ý "${translation}" trong cuộc trò chuyện thực tế. Hãy chọn từ/cụm từ phù hợp nhất điền vào chỗ trống:`,
      sentenceWithBlank,
      fullSentence,
      fullSentenceVi: translation,
      options,
      correctOption: term,
      usageTipVi: `"${term}" mang nghĩa "${translation}" — hãy đọc to cả câu hoàn chỉnh 2 lần để nhớ ngữ cảnh dùng ngay!`,
    };
  }

  async generateContextQuiz(
    dto: GenerateContextQuizDto,
  ): Promise<{ questions: SrsContextQuestion[] }> {
    const cards = dto.cards.slice(0, 10);
    const useCache = !dto.fresh;

    const results = new Map<string, SrsContextQuestion>();
    const toGenerate: ContextQuizCardInputDto[] = [];

    for (const card of cards) {
      const cacheKey = `${card.term.trim().toLowerCase()}::${card.translation
        .trim()
        .toLowerCase()}`;
      if (useCache && this.contextCache.has(cacheKey)) {
        const cached = this.contextCache.get(cacheKey)!;
        results.set(card.cardId, { ...cached, cardId: card.cardId });
      } else {
        toGenerate.push(card);
      }
    }

    const apiKey = this.configService.get<string>('GEMINI_API_KEY')?.trim();
    const configuredModel = this.configService
      .get<string>('GEMINI_MODEL')
      ?.trim();

    if (toGenerate.length > 0 && apiKey) {
      const candidateModels = Array.from(
        new Set(
          [
            configuredModel,
            'gemini-3.5-flash-lite',
            'gemini-3.5-flash',
            'gemini-3.1-flash-lite',
          ].filter((m): m is string => Boolean(m && m.trim())),
        ),
      );

      const promptPayload = toGenerate.map((c) => ({
        cardId: c.cardId,
        term: c.term.trim(),
        translation: c.translation.trim(),
        language: this.detectCardLanguage(c.term, c.language, c.phonetic),
      }));

      const prompt = [
        `You are an expert language teacher helping Vietnamese learners deeply understand and memorize vocabulary through VIVID REAL-LIFE SITUATIONS.`,
        `For EACH card in the input JSON array, create 1 contextual fill-in-the-blank quiz item showing a concrete everyday situation (at a café, office, airport, chatting with friends, shopping, dating, traveling, etc.) where a native speaker naturally uses that exact word/phrase.`,
        dto.fresh
          ? `IMPORTANT: Invent FRESH, DIFFERENT everyday settings and scenarios than typical textbook examples.`
          : ``,
        `Return ONLY a valid JSON object: { "questions": [ ... ] } with NO markdown fences.`,
        `Each object in "questions" MUST have these exact fields:`,
        `- "cardId": exact cardId from input`,
        `- "settingEmoji": 1 relevant emoji (e.g. "☕", "🏢", "✈️", "🛒", "💬", "🍽️")`,
        `- "settingLabelVi": short Vietnamese setting name (2-5 words, e.g. "Ở quán cà phê", "Họp công ty", "Nói chuyện bạn bè")`,
        `- "situationVi": 1-2 vivid, easy-to-picture Vietnamese sentences describing the real-life moment so the learner immediately visualizes when to say this sentence (DO NOT reveal the foreign target word inside situationVi!).`,
        `- "sentenceWithBlank": a short, super natural sentence in the card's target language (en/zh/ja) with "______" replacing the target word/phrase.`,
        `- "fullSentence": the exact same sentence with the target word/phrase filled in cleanly.`,
        `- "fullSentenceVi": natural Vietnamese translation of fullSentence.`,
        `- "correctOption": the exact word/phrase that fills "______" (matching the card's term or its natural form in fullSentence).`,
        `- "distractors": array of EXACTLY 3 plausible wrong words/phrases in the SAME language & grammar role (so the learner must understand the real meaning & context, not guess randomly).`,
        `- "usageTipVi": 1 concise Vietnamese sentence explaining WHY this word fits this situation + a quick nuance/memory tip.`,
        `Input cards: ${JSON.stringify(promptPayload)}`,
      ]
        .filter(Boolean)
        .join('\n');

      for (const model of candidateModels) {
        try {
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
                temperature: dto.fresh ? 0.85 : 0.45,
              },
            }),
          });

          if (!response.ok) {
            this.logger.warn(
              `Context quiz Gemini model ${model} returned HTTP ${response.status}`,
            );
            continue;
          }

          const payload = (await response.json()) as {
            candidates?: Array<{
              content?: { parts?: Array<{ text?: string }> };
            }>;
          };
          const rawText =
            payload.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? '';
          if (!rawText) continue;

          const cleaned = rawText
            .replace(/^```json\s*/i, '')
            .replace(/^```\s*/i, '')
            .replace(/\s*```$/, '');
          const parsed = JSON.parse(cleaned) as {
            questions?: Array<{
              cardId?: string;
              settingEmoji?: string;
              settingLabelVi?: string;
              situationVi?: string;
              sentenceWithBlank?: string;
              fullSentence?: string;
              fullSentenceVi?: string;
              correctOption?: string;
              distractors?: string[];
              usageTipVi?: string;
            }>;
          };

          const byId = new Map(toGenerate.map((c) => [c.cardId, c]));
          for (const q of parsed.questions || []) {
            if (!q.cardId) continue;
            const orig = byId.get(q.cardId);
            if (!orig) continue;

            const correctOpt = (q.correctOption || orig.term).trim();
            const rawDistractors = Array.isArray(q.distractors)
              ? q.distractors
                  .map((d) => String(d || '').trim())
                  .filter(
                    (d) =>
                      Boolean(d) &&
                      d.toLowerCase() !== correctOpt.toLowerCase(),
                  )
              : [];

            const uniqueDistractors = Array.from(new Set(rawDistractors)).slice(
              0,
              3,
            );
            if (uniqueDistractors.length < 3) {
              const fb = this.buildFallbackContextQuestion(orig, cards);
              for (const opt of fb.options) {
                if (uniqueDistractors.length >= 3) break;
                if (
                  opt.toLowerCase() !== correctOpt.toLowerCase() &&
                  !uniqueDistractors.includes(opt)
                ) {
                  uniqueDistractors.push(opt);
                }
              }
            }

            const options = [correctOpt, ...uniqueDistractors].sort(
              () => Math.random() - 0.5,
            );

            const built: SrsContextQuestion = {
              cardId: orig.cardId,
              term: orig.term.trim(),
              phonetic: orig.phonetic || '',
              translation: orig.translation.trim(),
              language: this.detectCardLanguage(
                orig.term,
                orig.language,
                orig.phonetic,
              ),
              settingEmoji: (q.settingEmoji || '💬').trim().slice(0, 4),
              settingLabelVi:
                (q.settingLabelVi || 'Tình huống thực tế').trim(),
              situationVi: (
                q.situationVi ||
                `Bạn muốn diễn đạt ý "${orig.translation.trim()}" trong tình huống thực tế:`
              ).trim(),
              sentenceWithBlank: (
                q.sentenceWithBlank ||
                `______`
              ).trim(),
              fullSentence: (q.fullSentence || orig.term).trim(),
              fullSentenceVi: (q.fullSentenceVi || orig.translation).trim(),
              options,
              correctOption: correctOpt,
              usageTipVi: (
                q.usageTipVi ||
                `"${orig.term.trim()}" dùng khi bạn muốn nói "${orig.translation.trim()}".`
              ).trim(),
            };

            results.set(orig.cardId, built);

            // Cache for instant repeat unless size cap exceeded
            if (this.contextCache.size > 400) {
              const firstKey = this.contextCache.keys().next().value;
              if (firstKey) this.contextCache.delete(firstKey);
            }
            const cacheKey = `${orig.term.trim().toLowerCase()}::${orig.translation
              .trim()
              .toLowerCase()}`;
            this.contextCache.set(cacheKey, built);
          }

          break;
        } catch (err) {
          this.logger.warn(
            `Context quiz generation error (${model}): ${
              err instanceof Error ? err.message : String(err)
            }`,
          );
        }
      }
    }

    const ordered: SrsContextQuestion[] = cards.map(
      (c) =>
        results.get(c.cardId) || this.buildFallbackContextQuestion(c, cards),
    );

    return { questions: ordered };
  }
}
