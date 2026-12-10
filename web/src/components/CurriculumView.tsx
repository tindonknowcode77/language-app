'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Layers,
  Lock,
  Mic,
  PlayCircle,
  Search,
  Sparkles,
} from 'lucide-react';
import { tr } from '@/lib/i18n';
import type { Course, Lesson, Locale } from '@/lib/types';

interface CurriculumViewProps {
  locale: Locale;
  isAdmin?: boolean;
  courses: Course[];
  lessonsByCourse: Record<string, Lesson[]>;
  passedLessonIds: string[];
  dueSrsCount: number;
  onSelectLesson: (lessonId: string) => void;
  onOpenSrs: () => void;
  onOpenSpeech: () => void;
}

const LEVEL_FILTERS = ['ALL', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;

export function CurriculumView({
  locale,
  isAdmin = false,
  courses,
  lessonsByCourse,
  passedLessonIds,
  dueSrsCount,
  onSelectLesson,
  onOpenSrs,
  onOpenSpeech,
}: CurriculumViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<string>('ALL');

  const passedSet = useMemo(() => new Set(passedLessonIds), [passedLessonIds]);

  // Find the next recommended unlocked lesson that isn't passed yet
  const nextRecommendedLesson = useMemo(() => {
    for (const course of courses) {
      const lessons = lessonsByCourse[course._id] ?? [];
      for (let idx = 0; idx < lessons.length; idx++) {
        const lesson = lessons[idx];
        const prevLesson = idx > 0 ? lessons[idx - 1] : null;
        const unlocked =
          isAdmin ||
          idx === 0 ||
          (prevLesson ? passedSet.has(prevLesson._id) : true);
        if (unlocked && !passedSet.has(lesson._id)) {
          return { course, lesson };
        }
      }
    }
    const firstCourse = courses[0];
    const firstLesson = firstCourse ? lessonsByCourse[firstCourse._id]?.[0] : null;
    return firstCourse && firstLesson
      ? { course: firstCourse, lesson: firstLesson }
      : null;
  }, [courses, lessonsByCourse, passedSet, isAdmin]);

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return courses.filter((course) => {
      if (levelFilter !== 'ALL' && course.level !== levelFilter) return false;
      if (!q) return true;
      const lessons = lessonsByCourse[course._id] ?? [];
      const inCourse =
        course.title.toLowerCase().includes(q) ||
        course.description.toLowerCase().includes(q);
      const inLesson = lessons.some(
        (l) =>
          l.title.toLowerCase().includes(q) ||
          l.summary.toLowerCase().includes(q),
      );
      return inCourse || inLesson;
    });
  }, [courses, lessonsByCourse, levelFilter, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Quick Action Command Bar */}
      <div className="rounded-2xl bg-gradient-to-r from-blue-600 via-blue-600 to-indigo-600 p-5 text-white shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-blue-100">
              <Sparkles className="h-3.5 w-3.5" />
              {locale === 'vi' ? 'Hành động nhanh hôm nay' : 'Quick Actions'}
            </p>
            <h2 className="text-xl font-bold mt-1">
              {nextRecommendedLesson
                ? locale === 'vi'
                  ? `Tiếp tục: ${nextRecommendedLesson.lesson.title}`
                  : `Up next: ${nextRecommendedLesson.lesson.title}`
                : tr(locale, 'coursesTitle')}
            </h2>
            {nextRecommendedLesson && (
              <p className="text-xs text-blue-100 mt-0.5">
                {nextRecommendedLesson.course.title} ·{' '}
                {nextRecommendedLesson.course.level}
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {nextRecommendedLesson && (
              <button
                type="button"
                onClick={() => onSelectLesson(nextRecommendedLesson.lesson._id)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-bold text-blue-700 hover:bg-blue-50 transition"
              >
                <PlayCircle className="h-4 w-4" />
                {locale === 'vi' ? 'Vào học ngay' : 'Continue Learning'}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={onOpenSrs}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/25 transition"
            >
              <Layers className="h-4 w-4" />
              {locale === 'vi'
                ? `Ôn SRS (${dueSrsCount} thẻ)`
                : `Review SRS (${dueSrsCount})`}
            </button>
            <button
              type="button"
              onClick={onOpenSpeech}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/25 transition"
            >
              <Mic className="h-4 w-4" />
              {locale === 'vi' ? 'Luyện nói AI' : 'AI Speech'}
            </button>
          </div>
        </div>
      </div>

      {/* Search & CEFR Level Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              locale === 'vi'
                ? 'Tìm khóa học hoặc bài học...'
                : 'Search courses or lessons...'
            }
            className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {LEVEL_FILTERS.map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevelFilter(lvl)}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                levelFilter === lvl
                  ? 'bg-blue-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {lvl === 'ALL' ? (locale === 'vi' ? 'Tất cả' : 'All') : lvl}
            </button>
          ))}
        </div>
      </div>

      {filteredCourses.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-sm text-slate-500">
          {courses.length === 0
            ? tr(locale, 'noCourses')
            : locale === 'vi'
              ? 'Không tìm thấy khóa học phù hợp bộ lọc.'
              : 'No courses match your filter.'}
        </div>
      ) : (
        <div className="grid gap-6">
          {filteredCourses.map((course) => {
            const lessons = lessonsByCourse[course._id] ?? [];
            const completedCount = lessons.filter((l) =>
              passedSet.has(l._id),
            ).length;
            const progressPercent =
              lessons.length > 0
                ? Math.round((completedCount / lessons.length) * 100)
                : 0;

            return (
              <div
                key={course._id}
                className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-bold text-blue-700">
                      {course.level}
                    </span>
                    <span className="text-xs font-medium uppercase text-slate-400">
                      {course.sourceLanguage} → {course.targetLanguage}
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-slate-500">
                    {completedCount}/{lessons.length}{' '}
                    {locale === 'vi' ? 'bài đạt ≥ 70%' : 'lessons passed'} (
                    {progressPercent}%)
                  </span>
                </div>

                <h3 className="text-xl font-bold text-slate-900">
                  {course.title}
                </h3>
                <p className="text-sm text-slate-600 mt-1 mb-3">
                  {course.description}
                </p>

                <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden mb-5">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>

                <div className="divide-y divide-slate-100 border-t border-slate-100">
                  {lessons.map((lesson, idx) => {
                    const isPassed = passedSet.has(lesson._id);
                    const prevLesson = idx > 0 ? lessons[idx - 1] : null;
                    const isUnlocked =
                      isAdmin ||
                      idx === 0 ||
                      (prevLesson ? passedSet.has(prevLesson._id) : true);

                    return (
                      <div
                        key={lesson._id}
                        className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-4 ${
                          !isUnlocked ? 'opacity-65' : ''
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                              isPassed
                                ? 'bg-emerald-100 text-emerald-700'
                                : isUnlocked
                                  ? 'bg-blue-50 text-blue-700'
                                  : 'bg-slate-100 text-slate-400'
                            }`}
                          >
                            {isPassed ? (
                              <CheckCircle2 className="h-4 w-4" />
                            ) : isUnlocked ? (
                              idx + 1
                            ) : (
                              <Lock className="h-3.5 w-3.5" />
                            )}
                          </div>
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="font-semibold text-slate-900">
                                {lesson.title}
                              </h4>
                              {isPassed && (
                                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                                  {locale === 'vi' ? 'Đã đạt' : 'Passed'}
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-slate-500">
                              {lesson.summary}
                            </p>
                            <div className="mt-1 inline-flex items-center gap-3 text-xs text-slate-400">
                              <span className="inline-flex items-center gap-1">
                                <Clock className="h-3.5 w-3.5" />
                                {lesson.estimatedMinutes} {tr(locale, 'minutes')}
                              </span>
                              <span>
                                {lesson.exercises?.length ?? 0}{' '}
                                {locale === 'vi' ? 'câu hỏi' : 'questions'}
                              </span>
                            </div>
                          </div>
                        </div>

                        {isUnlocked ? (
                          <button
                            type="button"
                            onClick={() => onSelectLesson(lesson._id)}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition shrink-0"
                          >
                            <PlayCircle className="h-4 w-4" />
                            {isPassed
                              ? locale === 'vi'
                                ? 'Ôn lại bài'
                                : 'Review'
                              : tr(locale, 'startLesson')}
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-500 shrink-0">
                            <Lock className="h-3.5 w-3.5" />
                            {locale === 'vi'
                              ? 'Đạt ≥ 70% bài trước để mở'
                              : 'Pass previous (≥70%)'}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
