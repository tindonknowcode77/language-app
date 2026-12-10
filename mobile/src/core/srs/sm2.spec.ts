import { describe, expect, it } from 'vitest';
import {
  calculateSm2,
  createInitialSm2State,
  isCardDue,
} from './sm2';

describe('SM-2 spaced repetition algorithm', () => {
  const baseDate = new Date('2026-01-01T00:00:00.000Z');

  it('creates an initial card due immediately with easeFactor 2.5', () => {
    const state = createInitialSm2State(baseDate);
    expect(state.easeFactor).toBe(2.5);
    expect(state.intervalDays).toBe(0);
    expect(state.repetitions).toBe(0);
    expect(isCardDue(state, baseDate)).toBe(true);
  });

  it('schedules 1 day then 6 days then ease-scaled intervals on good recall', () => {
    const initial = createInitialSm2State(baseDate);

    const r1 = calculateSm2(initial, 4, baseDate);
    expect(r1.repetitions).toBe(1);
    expect(r1.intervalDays).toBe(1);
    expect(isCardDue(r1, baseDate)).toBe(false);

    const day2 = new Date('2026-01-02T00:00:00.000Z');
    const r2 = calculateSm2(r1, 4, day2);
    expect(r2.repetitions).toBe(2);
    expect(r2.intervalDays).toBe(6);

    const day8 = new Date('2026-01-08T00:00:00.000Z');
    const r3 = calculateSm2(r2, 5, day8);
    expect(r3.repetitions).toBe(3);
    expect(r3.intervalDays).toBeGreaterThanOrEqual(15);
  });

  it('resets repetitions and increments lapses when quality < 3', () => {
    const initial = createInitialSm2State(baseDate);
    const r1 = calculateSm2(initial, 5, baseDate);
    const failed = calculateSm2(r1, 1, baseDate);

    expect(failed.repetitions).toBe(0);
    expect(failed.intervalDays).toBe(1);
    expect(failed.lapses).toBe(1);
    expect(failed.easeFactor).toBeGreaterThanOrEqual(1.3);
  });
});
