import { describe, expect, it } from 'vitest';
import {
  convertBandToCertScore,
  measureLength,
  normalizeAnswer,
  objectiveRatioToIeltsBand,
  roundIeltsBand,
} from './exam-scoring.util';

describe('Exam Scoring Utilities (IELTS · JLPT · HSK)', () => {
  it('rounds IELTS bands to nearest 0.5 within [0, 9]', () => {
    expect(roundIeltsBand(6.24)).toBe(6.0);
    expect(roundIeltsBand(6.25)).toBe(6.5);
    expect(roundIeltsBand(6.75)).toBe(7.0);
    expect(roundIeltsBand(12)).toBe(9.0);
    expect(roundIeltsBand(-2)).toBe(0);
  });

  it('counts words for English and characters for Japanese/Chinese', () => {
    expect(measureLength('Hello world from IELTS', 'words')).toBe(4);
    expect(measureLength('わたしは 日本語を 勉強します。', 'chars')).toBe(14);
    expect(measureLength('我每天早上七点起床。', 'chars')).toBe(10);
    expect(measureLength('   ', 'words')).toBe(0);
    expect(measureLength('   ', 'chars')).toBe(0);
  });

  it('normalizes answers across EN/JA/ZH punctuation and casing', () => {
    expect(normalizeAnswer('  Oakwood! ')).toBe('oakwood');
    expect(normalizeAnswer('「峰值」。')).toBe('峰值');
    expect(normalizeAnswer('  Salt   Water. ')).toBe('salt water');
  });

  it('converts normalized 0–9 mastery to native IELTS/JLPT/HSK scales', () => {
    expect(convertBandToCertScore('ielts', 7.25)).toBe(7.5);
    expect(convertBandToCertScore('jlpt', 9)).toBe(180);
    expect(convertBandToCertScore('jlpt', 4.5)).toBe(90);
    expect(convertBandToCertScore('hsk', 9)).toBe(300);
    expect(convertBandToCertScore('hsk', 5.4)).toBe(180);
  });

  it('scales objective ratios relative to IELTS target tier', () => {
    expect(objectiveRatioToIeltsBand(0, 5.5, 6.5)).toBe(1.0);
    expect(objectiveRatioToIeltsBand(1, 5.5, 6.5)).toBe(7.0);
    expect(objectiveRatioToIeltsBand(1, 8.0, 9.0)).toBe(9.0);
  });
});
