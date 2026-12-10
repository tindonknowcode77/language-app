'use client';

import React, { useState } from 'react';
import {
  Award,
  Clock,
  Flame,
  Globe,
  GraduationCap,
  History,
  PlayCircle,
  Settings,
  Target,
} from 'lucide-react';
import { OnboardingView } from '@/components/OnboardingView';
import { tr } from '@/lib/i18n';
import type {
  AuthUser,
  CefrLevel,
  Lesson,
  Locale,
  ProgressSummary,
} from '@/lib/types';

interface ProfileViewProps {
  locale: Locale;
  user: AuthUser;
  summary: ProgressSummary;
  lessonsById: Record<string, Lesson>;
  onToggleLocale: () => void;
  onUpdateGoals: (payload: {
    targetLanguage: string;
    level: CefrLevel;
    dailyGoalMinutes: number;
  }) => Promise<void>;
  onSelectLesson: (lessonId: string) => void;
}

export function ProfileView({
  locale,
  user,
  summary,
  lessonsById,
  onToggleLocale,
  onUpdateGoals,
  onSelectLesson,
}: ProfileViewProps) {
  const [editingGoal, setEditingGoal] = useState(false);

  const goalMinutes = Math.max(1, summary.dailyGoalMinutes || 15);
  const todayMinutes = summary.todayDurationMinutes ?? 0;
  const goalPct = Math.min(100, Math.round((todayMinutes / goalMinutes) * 100));

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 shrink-0 rounded-full overflow-hidden ring-2 ring-pink-200 shadow-sm bg-white">
            <img
              src={user.avatarUrl || '/hungeo-logo.webp'}
              alt={user.displayName}
              className={`h-full w-full object-cover ${
                user.avatarUrl ? '' : 'scale-[1.52]'
              }`}
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-bold text-slate-900">
                {user.displayName}
              </h2>
              {user.level && (
                <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-bold text-blue-700">
                  {user.level}
                </span>
              )}
            </div>
            <p className="text-sm text-slate-500">{user.email}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setEditingGoal((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50 px-3.5 py-2 text-xs font-bold text-blue-700 hover:bg-blue-100 transition"
          >
            <Settings className="h-3.5 w-3.5" />
            {locale === 'vi' ? 'Đổi mục tiêu & trình độ' : 'Edit Goals'}
          </button>
          <button
            type="button"
            onClick={onToggleLocale}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            <Globe className="h-3.5 w-3.5 text-blue-600" />
            {tr(locale, 'languageToggle')}: {locale.toUpperCase()}
          </button>
        </div>
      </div>

      {editingGoal && (
        <OnboardingView
          locale={locale}
          initialTargetLanguage={user.targetLanguage}
          initialLevel={user.level}
          initialDailyGoal={user.dailyGoalMinutes}
          onSave={async (payload) => {
            await onUpdateGoals(payload);
            setEditingGoal(false);
          }}
        />
      )}

      {/* Daily Goal Progress */}
      <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="inline-flex items-center gap-2 font-bold text-slate-900">
            <Clock className="h-4 w-4 text-emerald-600" />
            {locale === 'vi' ? 'Mục tiêu hôm nay' : 'Today’s Study Goal'}
          </span>
          <span className="font-semibold text-emerald-700">
            {todayMinutes} / {goalMinutes} {locale === 'vi' ? 'phút' : 'min'} (
            {goalPct}%)
          </span>
        </div>
        <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all"
            style={{ width: `${goalPct}%` }}
          />
        </div>
      </div>

      <div>
        <h3 className="text-lg font-bold text-slate-900 mb-3">
          {tr(locale, 'profileStats')}
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
            <Flame className="h-5 w-5 text-orange-500 mb-2" />
            <p className="text-2xl font-bold text-slate-900">
              {summary.streakCount}
            </p>
            <p className="text-xs text-slate-500">{tr(locale, 'streak')}</p>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
            <Award className="h-5 w-5 text-blue-600 mb-2" />
            <p className="text-2xl font-bold text-slate-900">{summary.xp}</p>
            <p className="text-xs text-slate-500">{tr(locale, 'xp')}</p>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
            <GraduationCap className="h-5 w-5 text-emerald-600 mb-2" />
            <p className="text-2xl font-bold text-slate-900">
              {summary.completedLessonsCount}
            </p>
            <p className="text-xs text-slate-500">
              {tr(locale, 'completedLessons')}
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
            <Target className="h-5 w-5 text-violet-600 mb-2" />
            <p className="text-2xl font-bold text-slate-900">
              {summary.averageScore}%
            </p>
            <p className="text-xs text-slate-500">{tr(locale, 'avgScore')}</p>
          </div>
        </div>
      </div>

      {/* Recent Lesson Attempts History */}
      <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-3">
        <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
          <History className="h-4 w-4 text-blue-600" />
          {locale === 'vi' ? 'Lịch sử làm bài gần đây' : 'Recent Attempts'}
        </h3>
        {summary.recentAttempts.length === 0 ? (
          <p className="text-sm text-slate-500">
            {locale === 'vi'
              ? 'Bạn chưa hoàn thành bài học nào.'
              : 'No lesson attempts recorded yet.'}
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {summary.recentAttempts.map((attempt) => {
              const lesson = lessonsById[attempt.lessonId];
              return (
                <div
                  key={attempt._id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                >
                  <div>
                    <p className="font-semibold text-slate-900">
                      {lesson?.title ?? attempt.lessonId}
                    </p>
                    <p className="text-xs text-slate-400">
                      {new Date(attempt.completedAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        attempt.score >= 70
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {attempt.score}% · +{attempt.xpEarned} XP
                    </span>
                    {lesson && (
                      <button
                        type="button"
                        onClick={() => onSelectLesson(lesson._id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                      >
                        <PlayCircle className="h-3.5 w-3.5" />
                        {locale === 'vi' ? 'Học lại' : 'Retry'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
