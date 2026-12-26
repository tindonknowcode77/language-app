import type {
  ExamCertType,
  ExamLanguage,
  ExamLevelId,
  ExamSkill,
} from '@/lib/exam-types';

export interface CertTabConfig {
  id: ExamCertType;
  flag: string;
  titleVi: string;
  titleEn: string;
  subVi: string;
  subEn: string;
  heroGrad: string;
  tabActive: string;
  defaultLevel: ExamLevelId;
  maxScore: number;
  skills: ExamSkill[];
}

export const CERT_TABS: CertTabConfig[] = [
  {
    id: 'ielts',
    flag: '🇬🇧',
    titleVi: 'IELTS · Tiếng Anh',
    titleEn: 'IELTS · English',
    subVi: 'Band 4.0 – 9.0 · 4 kỹ năng',
    subEn: 'Band 4.0 – 9.0 · 4 skills',
    heroGrad: 'from-slate-900 via-indigo-950 to-violet-950',
    tabActive: 'bg-indigo-600 text-white border-indigo-600 shadow-md',
    defaultLevel: 'intermediate',
    maxScore: 9,
    skills: ['listening', 'reading', 'writing', 'speaking'],
  },
  {
    id: 'jlpt',
    flag: '🇯🇵',
    titleVi: 'JLPT · Tiếng Nhật',
    titleEn: 'JLPT · Japanese',
    subVi: 'N5 – N1 · Từ vựng/Kanji, Ngữ pháp, Đọc, Nghe',
    subEn: 'N5 – N1 · Vocab/Kanji, Grammar, Reading, Listening',
    heroGrad: 'from-slate-900 via-rose-950 to-pink-950',
    tabActive: 'bg-rose-600 text-white border-rose-600 shadow-md',
    defaultLevel: 'jlpt_n4',
    maxScore: 180,
    skills: ['vocabulary', 'grammar', 'reading', 'listening'],
  },
  {
    id: 'hsk',
    flag: '🇨🇳',
    titleVi: 'HSK · Tiếng Trung',
    titleEn: 'HSK · Chinese',
    subVi: 'HSK 1 – 6 & HSKK · 4 kỹ năng',
    subEn: 'HSK 1 – 6 & HSKK · 4 skills',
    heroGrad: 'from-slate-900 via-amber-950 to-red-950',
    tabActive: 'bg-amber-600 text-white border-amber-600 shadow-md',
    defaultLevel: 'hsk_3',
    maxScore: 300,
    skills: ['listening', 'reading', 'writing', 'speaking'],
  },
];

export const LEVEL_BADGE_STYLES: Record<
  string,
  { active: string; pill: string; border: string }
> = {
  emerald: {
    active: 'bg-emerald-600 text-white border-emerald-600 shadow-sm',
    pill: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    border: 'hover:border-emerald-300',
  },
  sky: {
    active: 'bg-sky-600 text-white border-sky-600 shadow-sm',
    pill: 'bg-sky-50 text-sky-700 border-sky-200',
    border: 'hover:border-sky-300',
  },
  indigo: {
    active: 'bg-indigo-600 text-white border-indigo-600 shadow-sm',
    pill: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    border: 'hover:border-indigo-300',
  },
  violet: {
    active: 'bg-violet-600 text-white border-violet-600 shadow-sm',
    pill: 'bg-violet-50 text-violet-700 border-violet-200',
    border: 'hover:border-violet-300',
  },
  rose: {
    active: 'bg-rose-600 text-white border-rose-600 shadow-sm',
    pill: 'bg-rose-50 text-rose-700 border-rose-200',
    border: 'hover:border-rose-300',
  },
  amber: {
    active: 'bg-amber-600 text-white border-amber-600 shadow-sm',
    pill: 'bg-amber-50 text-amber-800 border-amber-200',
    border: 'hover:border-amber-300',
  },
};

export const SKILL_STYLE: Record<
  ExamSkill,
  {
    label: string;
    labelVi: string;
    labelEn: string;
    pillCls: string;
    barCls: string;
  }
> = {
  vocabulary: {
    label: 'Vocab & Kanji',
    labelVi: 'Từ vựng & Kanji',
    labelEn: 'Vocab & Kanji',
    pillCls: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    barCls: 'bg-indigo-500',
  },
  grammar: {
    label: 'Grammar',
    labelVi: 'Ngữ pháp',
    labelEn: 'Grammar',
    pillCls: 'bg-amber-50 text-amber-800 border-amber-200',
    barCls: 'bg-amber-500',
  },
  listening: {
    label: 'Listening',
    labelVi: 'Nghe hiểu',
    labelEn: 'Listening',
    pillCls: 'bg-sky-50 text-sky-700 border-sky-200',
    barCls: 'bg-sky-500',
  },
  reading: {
    label: 'Reading',
    labelVi: 'Đọc hiểu',
    labelEn: 'Reading',
    pillCls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    barCls: 'bg-emerald-500',
  },
  writing: {
    label: 'Writing',
    labelVi: 'Viết',
    labelEn: 'Writing',
    pillCls: 'bg-violet-50 text-violet-700 border-violet-200',
    barCls: 'bg-violet-500',
  },
  speaking: {
    label: 'Speaking',
    labelVi: 'Nói',
    labelEn: 'Speaking',
    pillCls: 'bg-rose-50 text-rose-700 border-rose-200',
    barCls: 'bg-rose-500',
  },
};

export function getExamLanguage(
  cert: ExamCertType,
  explicit?: ExamLanguage,
): ExamLanguage {
  if (explicit) return explicit;
  if (cert === 'jlpt') return 'ja';
  if (cert === 'hsk') return 'zh';
  return 'en';
}

export function formatTimer(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function measureTextLength(
  text: string,
  unit: 'words' | 'chars' = 'words',
): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  if (unit === 'chars') return trimmed.replace(/\s+/g, '').length;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

export function formatCertScore(
  cert: ExamCertType,
  band: number | null | undefined,
  scaledScore?: number | null,
): string {
  if (cert === 'ielts') {
    return typeof band === 'number' ? band.toFixed(1) : '--';
  }
  if (typeof scaledScore === 'number') return String(scaledScore);
  const maxScore = cert === 'jlpt' ? 180 : 300;
  if (typeof band === 'number') return String(Math.round((band / 9) * maxScore));
  return '--';
}

