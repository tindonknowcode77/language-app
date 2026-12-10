'use client';

import React, { useState } from 'react';
import { Compass, Target } from 'lucide-react';
import type { CefrLevel, Locale } from '@/lib/types';

interface OnboardingViewProps {
  locale: Locale;
  initialTargetLanguage?: string;
  initialLevel?: CefrLevel;
  initialDailyGoal?: number;
  onSave: (payload: {
    targetLanguage: string;
    level: CefrLevel;
    dailyGoalMinutes: number;
  }) => Promise<void>;
}

const LANGUAGES = [
  { code: 'en', label: 'English (Tiếng Anh)' },
  { code: 'ja', label: 'Japanese (Tiếng Nhật)' },
  { code: 'ko', label: 'Korean (Tiếng Hàn)' },
  { code: 'zh', label: 'Chinese (Tiếng Trung)' },
  { code: 'fr', label: 'French (Tiếng Pháp)' },
];

const LEVELS: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const GOALS = [5, 15, 30, 45];

export function OnboardingView({
  locale,
  initialTargetLanguage = 'en',
  initialLevel = 'A1',
  initialDailyGoal = 15,
  onSave,
}: OnboardingViewProps) {
  const [targetLanguage, setTargetLanguage] = useState(initialTargetLanguage);
  const [level, setLevel] = useState<CefrLevel>(initialLevel);
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState(initialDailyGoal);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await onSave({ targetLanguage, level, dailyGoalMinutes });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save preferences');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-2xl bg-gradient-to-br from-blue-50 via-white to-emerald-50 border border-blue-200 p-6 shadow-sm">
      <div className="flex items-center gap-3 mb-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
          <Compass className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            {locale === 'vi'
              ? 'Thiết lập mục tiêu học tập của bạn'
              : 'Personalize Your Learning Path'}
          </h2>
          <p className="text-xs text-slate-600">
            {locale === 'vi'
              ? 'Chọn ngôn ngữ, trình độ hiện tại và thời lượng luyện tập mỗi ngày.'
              : 'Pick your target language, starting CEFR level, and daily study goal.'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            {locale === 'vi' ? 'Ngôn ngữ muốn học' : 'Target Language'}
          </label>
          <div className="flex flex-wrap gap-2">
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => setTargetLanguage(lang.code)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                  targetLanguage === lang.code
                    ? 'border-blue-600 bg-blue-600 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300'
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              {locale === 'vi' ? 'Trình độ hiện tại (CEFR)' : 'Current Level'}
            </label>
            <div className="flex flex-wrap gap-1.5">
              {LEVELS.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevel(lvl)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                    level === lvl
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="flex items-center gap-1 text-xs font-semibold text-slate-600 mb-1.5">
              <Target className="h-3.5 w-3.5 text-emerald-600" />
              {locale === 'vi' ? 'Mục tiêu mỗi ngày' : 'Daily Goal'}
            </label>
            <div className="flex flex-wrap gap-1.5">
              {GOALS.map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => setDailyGoalMinutes(mins)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                    dailyGoalMinutes === mins
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : 'border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  {mins} {locale === 'vi' ? 'phút' : 'min'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {error && (
          <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 transition"
        >
          {saving
            ? '...'
            : locale === 'vi'
              ? 'Lưu lộ trình & Bắt đầu học'
              : 'Save Preferences & Start'}
        </button>
      </form>
    </div>
  );
}
