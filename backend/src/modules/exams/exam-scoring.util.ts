import type {
  ExamCertType,
  ExamLanguage,
  ExamSkill,
  SkillScoreSummary,
} from './exams.types';

/** Rounds raw 0–9 score to official IELTS 0.5 increments. */
export function roundIeltsBand(raw: number): number {
  const clamped = Math.max(0, Math.min(9, raw));
  return Math.round(clamped * 2) / 2;
}

/** Counts words (English) or non-whitespace characters (Japanese/Chinese). */
export function measureLength(
  text: string,
  unit: 'words' | 'chars' = 'words',
): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  if (unit === 'chars') {
    return trimmed.replace(/\s+/g, '').length;
  }
  return trimmed.split(/\s+/).filter(Boolean).length;
}

/** Normalizes answers across EN/JA/ZH punctuation and casing. */
export function normalizeAnswer(val: string): string {
  return val
    .trim()
    .toLowerCase()
    .replace(/[.,!?;:'"()[\]、。！？「」『』（）]+/g, '')
    .replace(/\s+/g, ' ');
}

export function clampBand(val: unknown, fallback: number): number {
  const num = Number(val);
  if (!Number.isFinite(num)) return roundIeltsBand(fallback);
  return roundIeltsBand(Math.max(1, Math.min(9, num)));
}

/** Converts normalized 0–9 mastery score to the native cert scale (9 / 180 / 300). */
export function convertBandToCertScore(
  cert: ExamCertType,
  band: number,
): number {
  if (cert === 'ielts') return roundIeltsBand(band);
  if (cert === 'jlpt') {
    return Math.round((Math.max(0, Math.min(9, band)) / 9) * 180);
  }
  return Math.round((Math.max(0, Math.min(9, band)) / 9) * 300);
}

export function certLanguageOf(cert: ExamCertType): ExamLanguage {
  if (cert === 'jlpt') return 'ja';
  if (cert === 'hsk') return 'zh';
  return 'en';
}

export function objectiveRatioToIeltsBand(
  ratio: number,
  levelMinBand: number,
  levelMaxBand: number,
): number {
  if (ratio <= 0) return 1.0;
  const floor = Math.max(2.5, levelMinBand - 1.5);
  const ceiling = Math.min(9.0, levelMaxBand + 0.5);
  return roundIeltsBand(floor + ratio * (ceiling - floor));
}

export function computeSkillAverages(
  attempts: Array<{ skillScores?: SkillScoreSummary[] }>,
): Record<ExamSkill, number | null> {
  const totals: Record<ExamSkill, { sum: number; count: number }> = {
    listening: { sum: 0, count: 0 },
    reading: { sum: 0, count: 0 },
    writing: { sum: 0, count: 0 },
    speaking: { sum: 0, count: 0 },
    vocabulary: { sum: 0, count: 0 },
    grammar: { sum: 0, count: 0 },
  };

  for (const att of attempts) {
    for (const s of att.skillScores ?? []) {
      if (s.band > 0 && totals[s.skill]) {
        totals[s.skill].sum += s.band;
        totals[s.skill].count += 1;
      }
    }
  }

  return {
    listening:
      totals.listening.count > 0
        ? roundIeltsBand(totals.listening.sum / totals.listening.count)
        : null,
    reading:
      totals.reading.count > 0
        ? roundIeltsBand(totals.reading.sum / totals.reading.count)
        : null,
    writing:
      totals.writing.count > 0
        ? roundIeltsBand(totals.writing.sum / totals.writing.count)
        : null,
    speaking:
      totals.speaking.count > 0
        ? roundIeltsBand(totals.speaking.sum / totals.speaking.count)
        : null,
    vocabulary:
      totals.vocabulary.count > 0
        ? roundIeltsBand(totals.vocabulary.sum / totals.vocabulary.count)
        : null,
    grammar:
      totals.grammar.count > 0
        ? roundIeltsBand(totals.grammar.sum / totals.grammar.count)
        : null,
  };
}

export function computeOverallFromSkillAverages(
  skillBands: Record<ExamSkill, number | null>,
): number | null {
  const vals = Object.values(skillBands).filter(
    (v): v is number => typeof v === 'number' && v > 0,
  );
  if (vals.length === 0) return null;
  return roundIeltsBand(vals.reduce((a, b) => a + b, 0) / vals.length);
}
