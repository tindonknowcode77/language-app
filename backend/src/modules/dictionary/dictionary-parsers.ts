import * as fs from 'fs';
import * as path from 'path';
import {
  DictionaryLanguage,
  DictionarySource,
} from './schemas/dictionary-entry.schema';

export interface NormalizedDictionaryRow {
  word: string;
  displayWord: string;
  language: DictionaryLanguage;
  definition: string;
  phonetic: string;
  pinyinSearch: string;
  traditional: string;
  radical: string;
  levels: string[];
  frequency: number;
  partOfSpeech: string;
}

interface HskMinEntry {
  s?: string;
  r?: string;
  l?: string[];
  q?: number;
  p?: string[];
  f?: Array<{
    t?: string;
    i?: {
      y?: string;
      n?: string;
    };
    m?: string[];
    c?: string[];
  }>;
}

export function getFirstLetter(word: string): string {
  const ch = word.charAt(0).toLowerCase();
  return ch >= 'a' && ch <= 'z' ? ch : '#';
}

export function resolveLocalPublicFile(filename: string): string | null {
  const candidates = [
    path.resolve(process.cwd(), '../web/public', filename),
    path.resolve(process.cwd(), 'web/public', filename),
    path.resolve(__dirname, '../../../../web/public', filename),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return null;
}

function normalizeHskLevels(rawLevels?: string[]): string[] {
  if (!Array.isArray(rawLevels)) return [];
  const set = new Set<string>();
  for (const tag of rawLevels) {
    const match = /^[not]([1-9])$/i.exec(tag.trim());
    if (!match) continue;
    const num = Number(match[1]);
    if (num >= 1 && num <= 6) {
      set.add(`HSK${num}`);
    } else if (num >= 7) {
      set.add('HSK7-9');
    }
  }
  return Array.from(set).sort();
}

function normalizeJlptLevels(rawTags: string): string[] {
  const set = new Set<string>();
  const matches = rawTags.matchAll(/JLPT_N?([1-5])\b/gi);
  for (const m of matches) {
    set.add(`N${m[1]}`);
  }
  // Sort N5 -> N1 (beginner to advanced)
  return Array.from(set).sort((a, b) => Number(b.slice(1)) - Number(a.slice(1)));
}

function jlptRankScore(levels: string[]): number {
  // Lower number = more basic (so N5 shows up first when browsing!)
  if (levels.includes('N5')) return 1;
  if (levels.includes('N4')) return 2;
  if (levels.includes('N3')) return 3;
  if (levels.includes('N2')) return 4;
  if (levels.includes('N1')) return 5;
  return 6;
}

const KANA_DIGRAPHS: Record<string, string> = {
  きゃ: 'kya', きゅ: 'kyu', きょ: 'kyo',
  しゃ: 'sha', しゅ: 'shu', しょ: 'sho',
  ちゃ: 'cha', ちゅ: 'chu', ちょ: 'cho',
  にゃ: 'nya', にゅ: 'nyu', にょ: 'nyo',
  ひゃ: 'hya', ひゅ: 'hyu', ひょ: 'hyo',
  みゃ: 'mya', みゅ: 'myu', みょ: 'myo',
  りゃ: 'rya', りゅ: 'ryu', りょ: 'ryo',
  ぎゃ: 'gya', ぎゅ: 'gyu', ぎょ: 'gyo',
  じゃ: 'ja', じゅ: 'ju', じょ: 'jo',
  びゃ: 'bya', びゅ: 'byu', びょ: 'byo',
  ぴゃ: 'pya', ぴゅ: 'pyu', ぴょ: 'pyo',
  ふぁ: 'fa', ふぃ: 'fi', ふぇ: 'fe', ふぉ: 'fo',
  てぃ: 'ti', でぃ: 'di',
};

const KANA_SINGLE: Record<string, string> = {
  あ: 'a', い: 'i', う: 'u', え: 'e', お: 'o',
  か: 'ka', き: 'ki', く: 'ku', け: 'ke', こ: 'ko',
  さ: 'sa', し: 'shi', す: 'su', せ: 'se', そ: 'so',
  た: 'ta', ち: 'chi', つ: 'tsu', て: 'te', と: 'to',
  な: 'na', に: 'ni', ぬ: 'nu', ね: 'ne', の: 'no',
  は: 'ha', ひ: 'hi', ふ: 'fu', へ: 'he', ほ: 'ho',
  ま: 'ma', み: 'mi', む: 'mu', め: 'me', も: 'mo',
  や: 'ya', ゆ: 'yu', よ: 'yo',
  ら: 'ra', り: 'ri', る: 'ru', れ: 're', ろ: 'ro',
  わ: 'wa', を: 'wo', ん: 'n',
  が: 'ga', ぎ: 'gi', ぐ: 'gu', げ: 'ge', ご: 'go',
  ざ: 'za', じ: 'ji', ず: 'zu', ぜ: 'ze', ぞ: 'zo',
  だ: 'da', ぢ: 'ji', づ: 'zu', で: 'de', ど: 'do',
  ば: 'ba', び: 'bi', ぶ: 'bu', べ: 'be', ぼ: 'bo',
  ぱ: 'pa', ぴ: 'pi', ぷ: 'pu', ぺ: 'pe', ぽ: 'po',
  ぁ: 'a', ぃ: 'i', ぅ: 'u', ぇ: 'e', ぉ: 'o',
  ゃ: 'ya', ゅ: 'yu', ょ: 'yo',
};

function katakanaToHiragana(str: string): string {
  return str.replace(/[\u30a1-\u30f6]/g, (ch) =>
    String.fromCharCode(ch.charCodeAt(0) - 0x60),
  );
}

export function kanaToRomaji(input: string): string {
  const hira = katakanaToHiragana(input.toLowerCase());
  let out = '';
  for (let i = 0; i < hira.length; i++) {
    const ch = hira[i];
    if (ch === 'っ') {
      const nextTwo = hira.slice(i + 1, i + 3);
      const nextRom = KANA_DIGRAPHS[nextTwo] || KANA_SINGLE[hira[i + 1]] || '';
      if (nextRom) out += nextRom[0];
      continue;
    }
    if (ch === 'ー') {
      if (out.length > 0) {
        const last = out[out.length - 1];
        if ('aeiou'.includes(last)) out += last;
      }
      continue;
    }
    const two = hira.slice(i, i + 2);
    if (KANA_DIGRAPHS[two]) {
      out += KANA_DIGRAPHS[two];
      i++;
      continue;
    }
    if (KANA_SINGLE[ch]) {
      out += KANA_SINGLE[ch];
      continue;
    }
    if (/[a-z0-9\s]/.test(ch)) {
      out += ch;
    } else if (ch === ';' || ch === '、' || ch === '/') {
      out += ' ';
    }
  }
  return out.replace(/\s+/g, ' ').trim();
}

function parseCsvRows(csvText: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;
  const text = csvText.replace(/^\uFEFF/, '');

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(field);
        field = '';
      } else if (ch === '\r') {
        // ignore CR
      } else if (ch === '\n') {
        row.push(field);
        if (row.some((c) => c.trim().length > 0)) {
          rows.push(row);
        }
        row = [];
        field = '';
      } else {
        field += ch;
      }
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    if (row.some((c) => c.trim().length > 0)) {
      rows.push(row);
    }
  }

  return rows;
}

export function normalizeEntriesFromJlptCsv(
  csvText: string,
  limit?: number,
): NormalizedDictionaryRow[] {
  const rows = parseCsvRows(csvText);
  if (rows.length === 0) return [];

  const startIdx =
    rows[0][0]?.trim().toLowerCase() === 'expression' ? 1 : 0;

  // Deduplicate same Japanese expression (merge multiple readings/meanings/levels)
  const merged = new Map<
    string,
    {
      displayWord: string;
      readings: Set<string>;
      meanings: Set<string>;
      levels: Set<string>;
      order: number;
    }
  >();

  let orderCounter = 0;
  for (let i = startIdx; i < rows.length; i++) {
    const [rawExpr = '', rawReading = '', rawMeaning = '', rawTags = ''] = rows[i];
    const displayWord = rawExpr.trim();
    if (!displayWord) continue;

    const wordKey = displayWord.toLowerCase();
    const reading = rawReading.trim();
    const meaning = rawMeaning.replace(/&nbsp;/g, ' ').trim();
    const levels = normalizeJlptLevels(rawTags);

    let bucket = merged.get(wordKey);
    if (!bucket) {
      orderCounter++;
      bucket = {
        displayWord,
        readings: new Set<string>(),
        meanings: new Set<string>(),
        levels: new Set<string>(),
        order: orderCounter,
      };
      merged.set(wordKey, bucket);
    }
    if (reading) bucket.readings.add(reading);
    if (meaning) bucket.meanings.add(meaning);
    for (const lvl of levels) bucket.levels.add(lvl);
  }

  const result: NormalizedDictionaryRow[] = [];
  for (const [wordKey, item] of merged.entries()) {
    const readingList = Array.from(item.readings);
    const phonetic = readingList.join(' / ');
    const romajiTokens = Array.from(
      new Set(
        readingList
          .map((r) => kanaToRomaji(r))
          .filter(Boolean)
          .flatMap((rom) => [rom, rom.replace(/\s+/g, '')]),
      ),
    );
    const sortedLevels = Array.from(item.levels).sort(
      (a, b) => Number(b.slice(1)) - Number(a.slice(1)),
    );
    const levelOrder = jlptRankScore(sortedLevels);

    result.push({
      word: wordKey,
      displayWord: item.displayWord,
      language: 'ja',
      definition: Array.from(item.meanings).join(' | '),
      phonetic,
      pinyinSearch: [...readingList, ...romajiTokens].join(' ').toLowerCase(),
      traditional: '',
      radical: '',
      levels: sortedLevels,
      frequency: levelOrder * 100000 + item.order,
      partOfSpeech: '',
    });

    if (limit && result.length >= limit) break;
  }

  return result;
}

export function normalizeEntriesFromJson(
  raw: unknown,
  source: DictionarySource,
  limit?: number,
): NormalizedDictionaryRow[] {
  const result: NormalizedDictionaryRow[] = [];

  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (!item || typeof item !== 'object') continue;
      const obj = item as Record<string, unknown>;

      if (source === 'hsk' || (typeof obj.s === 'string' && Array.isArray(obj.f))) {
        const hsk = obj as unknown as HskMinEntry;
        const simplified = (hsk.s ?? '').trim();
        if (!simplified) continue;

        const forms = Array.isArray(hsk.f) ? hsk.f : [];
        const traditional = forms[0]?.t?.trim() || simplified;

        const pinyinTones = Array.from(
          new Set(forms.map((f) => f.i?.y?.trim()).filter(Boolean) as string[]),
        );
        const pinyinNums = Array.from(
          new Set(forms.map((f) => f.i?.n?.trim()).filter(Boolean) as string[]),
        );

        const pinyinSearchTokens = new Set<string>();
        for (const num of pinyinNums) {
          const lower = num.toLowerCase();
          pinyinSearchTokens.add(lower);
          const noTone = lower.replace(/[1-5]/g, '');
          pinyinSearchTokens.add(noTone);
          pinyinSearchTokens.add(noTone.replace(/\s+/g, ''));
        }

        const definitionParts: string[] = [];
        for (const form of forms) {
          const meanings = Array.isArray(form.m)
            ? form.m.map((m) => String(m).trim()).filter(Boolean)
            : [];
          if (meanings.length === 0) continue;
          const prefix =
            forms.length > 1 && form.i?.y ? `[${form.i.y.trim()}] ` : '';
          const classifiers =
            Array.isArray(form.c) && form.c.length > 0
              ? ` (CL: ${form.c.join(', ')})`
              : '';
          definitionParts.push(`${prefix}${meanings.join('; ')}${classifiers}`);
        }

        result.push({
          word: simplified.toLowerCase(),
          displayWord: simplified,
          language: 'zh',
          definition: definitionParts.join(' | '),
          phonetic: pinyinTones.join(' / '),
          pinyinSearch: Array.from(pinyinSearchTokens).join(' '),
          traditional,
          radical: (hsk.r ?? '').trim(),
          levels: normalizeHskLevels(hsk.l),
          frequency: typeof hsk.q === 'number' ? hsk.q : 0,
          partOfSpeech: Array.isArray(hsk.p) ? hsk.p.join(', ') : '',
        });
        if (limit && result.length >= limit) break;
        continue;
      }

      const rawWord = String(obj.word ?? obj.term ?? obj.expression ?? '').trim();
      if (!rawWord) continue;
      const definition = String(
        obj.definition ?? obj.translation ?? obj.meaning ?? '',
      ).trim();
      const rawLang = String(obj.language ?? 'en').toLowerCase();
      const language: DictionaryLanguage =
        rawLang === 'zh' ? 'zh' : rawLang === 'ja' ? 'ja' : 'en';

      result.push({
        word: rawWord.toLowerCase(),
        displayWord: rawWord,
        language,
        definition,
        phonetic: String(obj.phonetic ?? obj.reading ?? '').trim(),
        pinyinSearch: '',
        traditional: '',
        radical: '',
        levels: [],
        frequency: 0,
        partOfSpeech: String(obj.partOfSpeech ?? '').trim(),
      });
      if (limit && result.length >= limit) break;
    }
    return result;
  }

  if (raw && typeof raw === 'object') {
    const record = raw as Record<string, unknown>;
    for (const [key, value] of Object.entries(record)) {
      const displayWord = key.trim();
      if (!displayWord) continue;
      const definition = typeof value === 'string' ? value.trim() : '';
      result.push({
        word: displayWord.toLowerCase(),
        displayWord,
        language: 'en',
        definition,
        phonetic: '',
        pinyinSearch: '',
        traditional: '',
        radical: '',
        levels: [],
        frequency: 0,
        partOfSpeech: '',
      });
      if (limit && result.length >= limit) break;
    }
  }

  return result;
}
