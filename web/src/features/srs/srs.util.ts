import type { SrsDueCard } from '@/lib/types';

export type StudyMode = 'flashcard' | 'context' | 'quiz' | 'typing' | 'deck';
export type DeckScope = 'due' | 'learning' | 'all' | 'mastered';
export type SrsLanguageFilter = 'en' | 'zh' | 'ja' | 'all';

export function classifyCardLanguage(card: SrsDueCard): 'en' | 'zh' | 'ja' {
  const tags = (card.vocabId?.tags || []).map((t) => String(t).toLowerCase());
  if (
    tags.some(
      (t) =>
        t === 'lang:ja' ||
        t === 'jlpt' ||
        /^n[1-5]$/.test(t) ||
        t.startsWith('pat-ja-') ||
        t.startsWith('ja-'),
    )
  ) {
    return 'ja';
  }
  if (
    tags.some(
      (t) =>
        t === 'lang:zh' ||
        t === 'hsk' ||
        t.startsWith('hsk') ||
        t.startsWith('pat-zh-') ||
        t.startsWith('zh-'),
    )
  ) {
    return 'zh';
  }
  if (
    tags.some(
      (t) =>
        t === 'lang:en' ||
        t === 'webster' ||
        t === 'wordlist' ||
        t.startsWith('pat-en-') ||
        t.startsWith('en-'),
    )
  ) {
    return 'en';
  }

  const term = card.vocabId?.term || '';
  const phonetic = card.vocabId?.phonetic || '';
  if (/[\u3040-\u30ff]/.test(term) || /[\u3040-\u30ff]/.test(phonetic)) {
    return 'ja';
  }
  if (
    /[\u4e00-\u9fff]/.test(term) ||
    /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/.test(phonetic)
  ) {
    return 'zh';
  }
  return 'en';
}

export function getLangSpeechCode(lang: 'en' | 'zh' | 'ja'): string {
  if (lang === 'ja') return 'ja-JP';
  if (lang === 'zh') return 'zh-CN';
  return 'en-US';
}

export function getLangMeta(lang: 'en' | 'zh' | 'ja'): {
  flag: string;
  labelVi: string;
  badgeCls: string;
} {
  if (lang === 'zh') {
    return {
      flag: '🇨🇳',
      labelVi: 'Tiếng Trung',
      badgeCls: 'bg-rose-50 text-rose-700 border-rose-200',
    };
  }
  if (lang === 'ja') {
    return {
      flag: '🇯🇵',
      labelVi: 'Tiếng Nhật',
      badgeCls: 'bg-violet-50 text-violet-700 border-violet-200',
    };
  }
  return {
    flag: '🇺🇸',
    labelVi: 'Tiếng Anh',
    badgeCls: 'bg-blue-50 text-blue-700 border-blue-200',
  };
}

export function detectCardSpeechLang(
  text: string,
  fallback: string,
  cardLang?: 'en' | 'zh' | 'ja',
): string {
  if (cardLang) return getLangSpeechCode(cardLang);
  if (/[\u3040-\u30ff]/.test(text)) return 'ja-JP';
  if (/[\u4e00-\u9fff]/.test(text)) return 'zh-CN';
  if (fallback === 'zh') return 'zh-CN';
  if (fallback === 'ja') return 'ja-JP';
  return 'en-US';
}

export function shuffleArray<T>(list: T[]): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function normalizeAnswer(input: string): string {
  return input
    .toLowerCase()
    .replace(/[.,!?;:'"“”‘’()[\]{}\-–—]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function getCardStatus(
  card: SrsDueCard,
): 'due' | 'learning' | 'mastered' {
  const isDue = new Date(card.nextReviewAt).getTime() <= Date.now();
  if (isDue) return 'due';
  if (card.repetitions >= 2 && card.intervalDays >= 6) return 'mastered';
  return 'learning';
}
