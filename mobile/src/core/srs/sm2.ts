export type Sm2Quality = 0 | 1 | 2 | 3 | 4 | 5;

export interface Sm2CardState {
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  lapses: number;
  nextReviewAt: string;
  lastReviewedAt: string | null;
}

export function createInitialSm2State(now: Date = new Date()): Sm2CardState {
  return {
    easeFactor: 2.5,
    intervalDays: 0,
    repetitions: 0,
    lapses: 0,
    nextReviewAt: now.toISOString(),
    lastReviewedAt: null,
  };
}

/**
 * Pure SuperMemo-2 (SM-2) scheduling calculation.
 */
export function calculateSm2(
  state: Sm2CardState,
  quality: Sm2Quality,
  now: Date = new Date(),
): Sm2CardState {
  let { easeFactor, intervalDays, repetitions, lapses } = state;

  if (quality < 3) {
    repetitions = 0;
    intervalDays = 1;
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

  const nextReviewDate = new Date(
    now.getTime() + intervalDays * 24 * 60 * 60 * 1000,
  );

  return {
    easeFactor,
    intervalDays,
    repetitions,
    lapses,
    lastReviewedAt: now.toISOString(),
    nextReviewAt: nextReviewDate.toISOString(),
  };
}

export function isCardDue(state: Sm2CardState, now: Date = new Date()): boolean {
  return new Date(state.nextReviewAt).getTime() <= now.getTime();
}
