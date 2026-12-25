import type {
  AiVoiceMood,
  RoleplayLanguage,
  RoleplayPersonality,
  RoleplayTurnResponse,
} from '@/lib/types';

export type StudioTab = 'roleplay' | 'live' | 'phrases' | 'drills';
export type DrillSubTab = 'shadowing' | 'reflex';

export interface ChatMessage {
  id: string;
  role: 'ai' | 'user';
  text: string;
  phonetic?: string;
  translationVi?: string;
  directReplyVi?: string;
  voiceMood?: AiVoiceMood;
  coaching?: RoleplayTurnResponse;
}

export const PERSONALITY_OPTIONS: Array<{
  key: RoleplayPersonality;
  emoji: string;
  labelVi: string;
  labelEn: string;
  descVi: string;
  activeClass: string;
}> = [
  {
    key: 'natural',
    emoji: '🌿',
    labelVi: 'Tự nhiên',
    labelEn: 'Natural',
    descVi: 'Như nói chuyện ngoài đời',
    activeClass: 'bg-slate-900 text-white border-slate-900',
  },
  {
    key: 'teasing',
    emoji: '😏',
    labelVi: 'Cợt nhả',
    labelEn: 'Teasing',
    descVi: 'Trêu nhẹ, lầy lội kiểu bạn thân',
    activeClass: 'bg-pink-600 text-white border-pink-600',
  },
  {
    key: 'excited',
    emoji: '🤩',
    labelVi: 'Thích thú',
    labelEn: 'Excited',
    descVi: 'Hào hứng, siêu năng lượng',
    activeClass: 'bg-amber-500 text-white border-amber-500',
  },
  {
    key: 'serious',
    emoji: '🧐',
    labelVi: 'Nghiêm túc',
    labelEn: 'Serious',
    descVi: 'Thẳng thắn, chuẩn mực chuyên nghiệp',
    activeClass: 'bg-indigo-700 text-white border-indigo-700',
  },
  {
    key: 'playful',
    emoji: '😄',
    labelVi: 'Đùa vui',
    labelEn: 'Playful',
    descVi: 'Hài hước, pha trò dí dỏm',
    activeClass: 'bg-emerald-600 text-white border-emerald-600',
  },
];

export const VOICE_MOOD_META: Record<
  AiVoiceMood,
  {
    emoji: string;
    labelVi: string;
    labelEn: string;
    badgeClass: string;
    pitch: number;
    rate: number;
  }
> = {
  teasing: {
    emoji: '😏',
    labelVi: 'Cợt nhả',
    labelEn: 'Teasing',
    badgeClass: 'bg-pink-100 text-pink-800 border-pink-200',
    pitch: 1.08,
    rate: 0.99,
  },
  excited: {
    emoji: '🤩',
    labelVi: 'Thích thú',
    labelEn: 'Excited',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
    pitch: 1.15,
    rate: 1.07,
  },
  serious: {
    emoji: '🧐',
    labelVi: 'Nghiêm túc',
    labelEn: 'Serious',
    badgeClass: 'bg-slate-200 text-slate-800 border-slate-300',
    pitch: 0.88,
    rate: 0.92,
  },
  playful: {
    emoji: '😄',
    labelVi: 'Đùa vui',
    labelEn: 'Playful',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    pitch: 1.12,
    rate: 1.03,
  },
  surprised: {
    emoji: '😮',
    labelVi: 'Ngạc nhiên',
    labelEn: 'Surprised',
    badgeClass: 'bg-purple-100 text-purple-800 border-purple-200',
    pitch: 1.18,
    rate: 1.05,
  },
  warm: {
    emoji: '🌿',
    labelVi: 'Tự nhiên',
    labelEn: 'Natural',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    pitch: 1.0,
    rate: 0.98,
  },
};

export function personalityToMood(p: RoleplayPersonality): AiVoiceMood {
  return p === 'natural' ? 'warm' : p;
}

export const LANG_OPTIONS: Array<{
  code: 'all' | RoleplayLanguage;
  flag: string;
  labelVi: string;
  labelEn: string;
}> = [
  { code: 'all', flag: '🌍', labelVi: 'Tất cả', labelEn: 'All' },
  { code: 'en', flag: '🇬🇧', labelVi: 'Tiếng Anh', labelEn: 'English' },
  { code: 'zh', flag: '🇨🇳', labelVi: 'Tiếng Trung', labelEn: 'Chinese' },
  { code: 'ja', flag: '🇯🇵', labelVi: 'Tiếng Nhật', labelEn: 'Japanese' },
];

export const LEVEL_PRESETS: Record<RoleplayLanguage, string[]> = {
  en: ['A2', 'B1', 'B2', 'C1'],
  zh: ['HSK 2', 'HSK 3', 'HSK 4', 'HSK 5'],
  ja: ['N5', 'N4', 'N3', 'N2'],
};

export function getSpeechLang(lang: RoleplayLanguage): string {
  if (lang === 'zh') return 'zh-CN';
  if (lang === 'ja') return 'ja-JP';
  return 'en-US';
}

export function getLangBadge(lang: RoleplayLanguage): {
  flag: string;
  label: string;
} {
  if (lang === 'zh') return { flag: '🇨🇳', label: '中文' };
  if (lang === 'ja') return { flag: '🇯🇵', label: '日本語' };
  return { flag: '🇬🇧', label: 'EN' };
}

export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = String(reader.result || '');
      const idx = result.indexOf(',');
      resolve(idx >= 0 ? result.slice(idx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Failed to read audio recording'));
    reader.readAsDataURL(blob);
  });
}

export function scoreColorClass(score: number): string {
  if (score >= 85) return 'bg-emerald-100 text-emerald-800 border-emerald-200';
  if (score >= 65) return 'bg-amber-100 text-amber-800 border-amber-200';
  return 'bg-rose-100 text-rose-800 border-rose-200';
}
