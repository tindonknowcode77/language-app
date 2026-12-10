import { audioService } from '../../core/audio/audio.service';
import { offlineStorage } from '../../core/storage/offline.storage';
import { getApiBaseUrl } from '../auth';
import { LessonItem } from '../curriculum';

export interface LessonSessionResult {
  lessonId: string;
  totalQuestions: number;
  correctAnswers: number;
  score: number;
  xpEarned: number;
  durationSeconds: number;
}

export function evaluateLessonAnswers(
  lesson: LessonItem,
  answers: Record<string, string>,
  startedAtMs: number,
): Omit<LessonSessionResult, 'xpEarned'> {
  const totalQuestions = Math.max(1, lesson.exercises.length);
  const correctAnswers = lesson.exercises.reduce((count, exercise) => {
    const selected = answers[exercise.id];
    return selected === exercise.correctAnswer ? count + 1 : count;
  }, 0);

  const score = Math.round((correctAnswers / totalQuestions) * 100);
  const durationSeconds = Math.max(1, Math.round((Date.now() - startedAtMs) / 1000));

  return {
    lessonId: lesson._id,
    totalQuestions,
    correctAnswers,
    score,
    durationSeconds,
  };
}

export async function playVocabAudio(audioUrl?: string): Promise<void> {
  if (!audioUrl) return;
  await audioService.playFromUrl(audioUrl);
}

export async function submitLessonAttempt(
  payload: Omit<LessonSessionResult, 'xpEarned'>,
  accessToken: string,
): Promise<LessonSessionResult> {
  try {
    const response = await fetch(`${getApiBaseUrl()}/progress/attempts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        lessonId: payload.lessonId,
        totalQuestions: payload.totalQuestions,
        correctAnswers: payload.correctAnswers,
        durationSeconds: payload.durationSeconds,
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const json = (await response.json()) as {
      data?: { attempt?: { score?: number; xpEarned?: number } };
    };

    return {
      ...payload,
      score: json.data?.attempt?.score ?? payload.score,
      xpEarned: json.data?.attempt?.xpEarned ?? 0,
    };
  } catch {
    await offlineStorage.enqueueSync({
      endpoint: '/progress/attempts',
      method: 'POST',
      payload: { ...payload },
    });
    return { ...payload, xpEarned: 0 };
  }
}
