import { offlineStorage } from '../../core/storage/offline.storage';
import { getApiBaseUrl } from '../auth';

export interface VocabItem {
  _id: string;
  term: string;
  phonetic: string;
  translation: string;
  exampleSentence: string;
  exampleTranslation: string;
  audioUrl?: string;
}

export interface LessonExercise {
  id: string;
  type: 'multiple_choice' | 'listening' | 'speaking' | 'fill_blank';
  prompt: string;
  options: string[];
  correctAnswer: string;
  audioUrl?: string;
}

export interface LessonItem {
  _id: string;
  courseId: string;
  title: string;
  summary: string;
  estimatedMinutes: number;
  vocab?: VocabItem[];
  exercises: LessonExercise[];
}

export interface CourseItem {
  _id: string;
  title: string;
  description: string;
  level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  sourceLanguage: string;
  targetLanguage: string;
  lessons: LessonItem[];
}

const CACHE_KEY = 'cached_courses';

export async function loadCurriculum(): Promise<CourseItem[]> {
  const apiUrl = getApiBaseUrl();
  try {
    const response = await fetch(`${apiUrl}/curriculum/courses`);
    if (response.ok) {
      const json = (await response.json()) as { data?: Omit<CourseItem, 'lessons'>[] };
      const rawCourses = Array.isArray(json.data) ? json.data : [];

      const coursesWithLessons = await Promise.all(
        rawCourses.map(async (course) => {
          const lessonsRes = await fetch(
            `${apiUrl}/curriculum/courses/${course._id}/lessons`,
          );
          const lessonsJson = (await lessonsRes.json()) as {
            data?: { lessons?: LessonItem[] };
          };
          return {
            ...course,
            lessons: lessonsJson.data?.lessons ?? [],
          };
        }),
      );

      await offlineStorage.setItem(CACHE_KEY, coursesWithLessons);
      return coursesWithLessons;
    }
  } catch {
    // Use previously synced cache if offline
  }

  return (await offlineStorage.getItem<CourseItem[]>(CACHE_KEY)) ?? [];
}

export async function loadLessonDetail(lessonId: string): Promise<LessonItem | null> {
  const response = await fetch(
    `${getApiBaseUrl()}/curriculum/lessons/${lessonId}`,
  );
  if (!response.ok) {
    throw new Error(`Failed to load lesson (${response.status})`);
  }
  const json = (await response.json()) as { data?: LessonItem };
  return json.data ?? null;
}
