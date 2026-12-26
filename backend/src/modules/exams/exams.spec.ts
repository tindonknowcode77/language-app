import { describe, expect, it } from 'vitest';
import {
  ALL_CERT_EXAMS,
  ALL_EXAM_LEVELS,
  ALL_IELTS_EXAMS,
  CERT_METAS,
  CERT_META_BY_ID,
  EXAM_BY_ID,
  HSK_LEVELS,
  IELTS_LEVELS,
  JLPT_LEVELS,
} from './data/ielts-exams.index';

describe('Multi-Certification Exam Catalog (IELTS · JLPT · HSK)', () => {
  it('defines 3 certifications with proper scales, official skills, and 14 total levels', () => {
    expect(CERT_METAS.map((c) => c.id)).toEqual(['ielts', 'jlpt', 'hsk']);
    expect(CERT_META_BY_ID.get('jlpt')?.skills).toEqual([
      'vocabulary',
      'grammar',
      'reading',
      'listening',
    ]);
    expect(CERT_META_BY_ID.get('ielts')?.skills).toEqual([
      'listening',
      'reading',
      'writing',
      'speaking',
    ]);
    expect(CERT_META_BY_ID.get('hsk')?.skills).toEqual([
      'listening',
      'reading',
      'writing',
      'speaking',
    ]);
    expect(IELTS_LEVELS.length).toBe(4);
    expect(JLPT_LEVELS.length).toBe(5);
    expect(HSK_LEVELS.length).toBe(5);
    expect(ALL_EXAM_LEVELS.length).toBe(14);
  });

  it('contains 70 unique exams (20 IELTS + 25 JLPT + 25 HSK) with Full & Mini tests per level', () => {
    expect(ALL_IELTS_EXAMS.length).toBe(20);
    expect(ALL_CERT_EXAMS.filter((e) => e.cert === 'jlpt').length).toBe(25);
    expect(ALL_CERT_EXAMS.filter((e) => e.cert === 'hsk').length).toBe(25);
    expect(ALL_CERT_EXAMS.length).toBe(70);
    expect(EXAM_BY_ID.size).toBe(70);

    for (const lvl of ALL_EXAM_LEVELS) {
      const expectedSkills = CERT_META_BY_ID.get(lvl.cert)!.skills;
      const levelExams = ALL_CERT_EXAMS.filter((e) => e.level === lvl.id);
      const fullTests = levelExams.filter((e) => e.mode === 'full');
      const miniTests = levelExams.filter((e) => e.mode === 'mini');
      expect(fullTests.length).toBe(1);
      expect(fullTests[0].skills).toEqual(expectedSkills);
      expect(miniTests.length).toBe(4);
      const miniSkills = new Set(miniTests.flatMap((m) => m.skills));
      expect(miniSkills).toEqual(new Set(expectedSkills));
    }
  });

  it('has valid questions, answers, explanations, scripts, and model answers across all 70 exams', () => {
    for (const exam of ALL_CERT_EXAMS) {
      expect(exam.sections.length).toBeGreaterThan(0);
      for (const sec of exam.sections) {
        if (sec.skill === 'listening') {
          expect(sec.listeningScript?.length).toBeGreaterThanOrEqual(4);
          expect(sec.questions?.length).toBeGreaterThanOrEqual(5);
        }
        if (sec.skill === 'reading') {
          expect(sec.readingPassage?.paragraphs.length).toBeGreaterThanOrEqual(4);
          expect(sec.questions?.length).toBeGreaterThanOrEqual(5);
        }
        if (sec.skill === 'vocabulary' || sec.skill === 'grammar') {
          expect(sec.questions?.length).toBeGreaterThanOrEqual(5);
        }
        if (sec.questions) {
          for (const q of sec.questions) {
            expect(q.correctAnswer.trim().length).toBeGreaterThan(0);
            expect(q.explanationVi.trim().length).toBeGreaterThan(0);
            if (q.type !== 'fill_blank') {
              expect(q.options?.includes(q.correctAnswer)).toBe(true);
            }
          }
        }
        if (sec.writingTasks) {
          for (const task of sec.writingTasks) {
            expect(task.modelAnswer.trim().length).toBeGreaterThan(60);
            expect(task.minWords).toBeGreaterThanOrEqual(80);
            if (exam.cert === 'hsk') {
              expect(task.lengthUnit).toBe('chars');
            }
          }
        }
        if (sec.speakingPrompts) {
          for (const sp of sec.speakingPrompts) {
            expect(sp.modelAnswer.trim().length).toBeGreaterThan(50);
          }
        }
      }
    }
  });
});
