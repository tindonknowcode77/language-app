import { apiRequest as request } from './api-http';
import type {
  Course,
  DictionaryLookupResult,
  Lesson,
  LessonAttemptResponse,
  LessonDetail,
  LessonExercise,
  ProgressSummary,
  SpeechEvaluation,
} from './types';

/** Curriculum, Admin Lessons/Vocab, Progress, and AI Speech Evaluation APIs. */
export const curriculumApi = {
  getCourses(): Promise<Course[]> {
    return request<Course[]>('/curriculum/courses');
  },

  getAdminCourses(token: string): Promise<Course[]> {
    return request<Course[]>('/curriculum/admin/courses', {}, token);
  },

  dictionaryLookup(
    token: string,
    term: string,
  ): Promise<DictionaryLookupResult> {
    return request<DictionaryLookupResult>(
      `/curriculum/admin/dictionary-lookup?term=${encodeURIComponent(term)}`,
      {},
      token,
    );
  },

  createCourse(
    token: string,
    body: {
      title: string;
      description: string;
      sourceLanguage: string;
      targetLanguage: string;
      level: string;
      isPublished?: boolean;
    },
  ): Promise<Course> {
    return request<Course>(
      '/curriculum/courses',
      { method: 'POST', body: JSON.stringify(body) },
      token,
    );
  },

  updateCourse(
    token: string,
    courseId: string,
    body: Partial<Course>,
  ): Promise<Course> {
    return request<Course>(
      `/curriculum/courses/${courseId}`,
      { method: 'PATCH', body: JSON.stringify(body) },
      token,
    );
  },

  deleteCourse(token: string, courseId: string): Promise<unknown> {
    return request(
      `/curriculum/courses/${courseId}`,
      { method: 'DELETE' },
      token,
    );
  },

  getCourseLessons(
    courseId: string,
  ): Promise<{ course: Course; lessons: Lesson[] }> {
    return request<{ course: Course; lessons: Lesson[] }>(
      `/curriculum/courses/${courseId}/lessons`,
    );
  },

  createLesson(
    token: string,
    courseId: string,
    body: {
      title: string;
      summary: string;
      estimatedMinutes: number;
      exercises?: LessonExercise[];
    },
  ): Promise<Lesson> {
    return request<Lesson>(
      `/curriculum/courses/${courseId}/lessons`,
      { method: 'POST', body: JSON.stringify(body) },
      token,
    );
  },

  deleteLesson(token: string, lessonId: string): Promise<unknown> {
    return request(
      `/curriculum/lessons/${lessonId}`,
      { method: 'DELETE' },
      token,
    );
  },

  addExercise(
    token: string,
    lessonId: string,
    body: Omit<LessonExercise, 'id'>,
  ): Promise<Lesson> {
    return request<Lesson>(
      `/curriculum/lessons/${lessonId}/exercises`,
      { method: 'POST', body: JSON.stringify(body) },
      token,
    );
  },

  deleteExercise(
    token: string,
    lessonId: string,
    exerciseId: string,
  ): Promise<Lesson> {
    return request<Lesson>(
      `/curriculum/lessons/${lessonId}/exercises/${exerciseId}`,
      { method: 'DELETE' },
      token,
    );
  },

  generateLessonWithAi(
    token: string,
    courseId: string,
    body: {
      topic: string;
      level?: string;
      vocabCount?: number;
      exerciseCount?: number;
    },
  ): Promise<{ lesson: Lesson; vocabCount: number; exerciseCount: number }> {
    return request(
      `/curriculum/admin/courses/${courseId}/generate-lesson`,
      { method: 'POST', body: JSON.stringify(body) },
      token,
    );
  },

  getLessonDetail(lessonId: string): Promise<LessonDetail> {
    return request<LessonDetail>(`/curriculum/lessons/${lessonId}`);
  },

  createVocab(
    token: string,
    lessonId: string,
    body: {
      term: string;
      phonetic: string;
      translation: string;
      partOfSpeech?: string;
      audioUrl?: string;
      exampleSentence: string;
      exampleTranslation: string;
    },
  ): Promise<unknown> {
    return request(
      `/curriculum/lessons/${lessonId}/vocab`,
      { method: 'POST', body: JSON.stringify(body) },
      token,
    );
  },

  bulkImportVocab(
    token: string,
    lessonId: string,
    body: {
      items: Array<{
        term: string;
        translation: string;
        phonetic?: string;
        partOfSpeech?: string;
        audioUrl?: string;
        exampleSentence?: string;
        exampleTranslation?: string;
      }>;
      autoEnrichAudio?: boolean;
    },
  ): Promise<{ importedCount: number }> {
    return request(
      `/curriculum/lessons/${lessonId}/vocab/bulk`,
      { method: 'POST', body: JSON.stringify(body) },
      token,
    );
  },

  deleteVocab(token: string, vocabId: string): Promise<unknown> {
    return request(`/curriculum/vocab/${vocabId}`, { method: 'DELETE' }, token);
  },

  recordAttempt(
    token: string,
    body: {
      lessonId: string;
      totalQuestions: number;
      correctAnswers: number;
      durationSeconds: number;
    },
  ): Promise<LessonAttemptResponse> {
    return request<LessonAttemptResponse>(
      '/progress/attempts',
      {
        method: 'POST',
        body: JSON.stringify(body),
      },
      token,
    );
  },

  getProgressSummary(token: string): Promise<ProgressSummary> {
    return request<ProgressSummary>('/progress/summary', {}, token);
  },

  evaluateSpeech(
    token: string,
    body: {
      targetText: string;
      spokenText: string;
      language?: string;
      feedbackLanguage?: 'vi' | 'en';
    },
  ): Promise<SpeechEvaluation> {
    return request<SpeechEvaluation>(
      '/ai-speech/evaluate',
      {
        method: 'POST',
        body: JSON.stringify(body),
      },
      token,
    );
  },

  analyzeRecordedAudio(
    token: string,
    body: {
      targetText: string;
      audioBase64: string;
      mimeType: string;
      language?: string;
      feedbackLanguage?: 'vi' | 'en';
    },
  ): Promise<SpeechEvaluation> {
    return request<SpeechEvaluation>(
      '/ai-speech/analyze-audio',
      {
        method: 'POST',
        body: JSON.stringify(body),
      },
      token,
    );
  },
};
