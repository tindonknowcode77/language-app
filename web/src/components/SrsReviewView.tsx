'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  Gauge,
  Mic,
  RefreshCw,
  RotateCw,
  Volume2,
} from 'lucide-react';
import { tr } from '@/lib/i18n';
import type { Locale, SrsDueCard } from '@/lib/types';

interface SrsReviewViewProps {
  locale: Locale;
  targetLanguage: string;
  cards: SrsDueCard[];
  onRateCard: (cardId: string, quality: number) => Promise<void>;
  onRefreshCards: () => Promise<void>;
  onPracticeSpeech: (phrase: string) => void;
  onGoToCurriculum: () => void;
}

function previewNextIntervalDays(card: SrsDueCard, quality: number): number {
  if (quality < 3) return 1;
  if (card.repetitions === 0) return 1;
  if (card.repetitions === 1) return 6;
  return Math.max(1, Math.round(card.intervalDays * card.easeFactor));
}

export function SrsReviewView({
  locale,
  targetLanguage,
  cards,
  onRateCard,
  onRefreshCards,
  onPracticeSpeech,
  onGoToCurriculum,
}: SrsReviewViewProps) {
  const [revealed, setRevealed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [reviewedCount, setReviewedCount] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const current = cards[0];

  const speak = (text: string, slow = false) => {
    if (!text || typeof window === 'undefined' || !('speechSynthesis' in window))
      return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = targetLanguage;
    u.rate = slow ? 0.68 : 0.95;
    window.speechSynthesis.speak(u);
  };

  const handleRate = useCallback(
    async (quality: number) => {
      if (!current || busy) return;
      setError(null);
      setBusy(true);
      try {
        await onRateCard(current._id, quality);
        setReviewedCount((c) => c + 1);
        setRevealed(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to save review');
      } finally {
        setBusy(false);
      }
    },
    [current, busy, onRateCard],
  );

  // Keyboard shortcuts: Space to flip, 1/2/3/4 to rate
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!current || busy) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.code === 'Space' && !revealed) {
        e.preventDefault();
        setRevealed(true);
      } else if (revealed) {
        if (e.key === '1') void handleRate(1);
        else if (e.key === '2') void handleRate(3);
        else if (e.key === '3') void handleRate(4);
        else if (e.key === '4') void handleRate(5);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [current, busy, revealed, handleRate]);

  const totalSession = reviewedCount + cards.length;
  const sessionPct =
    totalSession > 0 ? Math.round((reviewedCount / totalSession) * 100) : 0;

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            {tr(locale, 'navSrs')}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {locale === 'vi'
              ? 'Phím tắt: Space để lật thẻ · Phím 1 / 2 / 3 / 4 để chấm mức độ nhớ (+5 XP/thẻ)'
              : 'Shortcuts: Space to flip · Keys 1 / 2 / 3 / 4 to rate (+5 XP/card)'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700">
            {cards.length} {locale === 'vi' ? 'thẻ đến hạn' : 'due'}
          </span>
          <button
            type="button"
            onClick={() => void onRefreshCards()}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            {locale === 'vi' ? 'Làm mới' : 'Refresh'}
          </button>
        </div>
      </div>

      {totalSession > 0 && (
        <div className="space-y-1">
          <div className="flex justify-between text-xs font-semibold text-slate-500">
            <span>
              {locale === 'vi'
                ? `Đã ôn phiên này: ${reviewedCount}/${totalSession} (+${reviewedCount * 5} XP)`
                : `Reviewed: ${reviewedCount}/${totalSession} (+${reviewedCount * 5} XP)`}
            </span>
            <span>{sessionPct}%</span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
            <div
              className="h-full bg-emerald-500 transition-all"
              style={{ width: `${sessionPct}%` }}
            />
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 p-3.5 text-sm text-red-700">
          {error}
        </div>
      )}

      {!current ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center space-y-4">
          <p className="text-lg font-semibold text-emerald-700">
            {tr(locale, 'srsEmpty')}
          </p>
          {reviewedCount > 0 && (
            <p className="text-sm text-slate-600">
              {locale === 'vi'
                ? `Phiên vừa rồi bạn đã ôn ${reviewedCount} thẻ và nhận +${reviewedCount * 5} XP!`
                : `You reviewed ${reviewedCount} cards and earned +${reviewedCount * 5} XP!`}
            </p>
          )}
          <div className="flex justify-center gap-2">
            <button
              type="button"
              onClick={onGoToCurriculum}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <BookOpen className="h-4 w-4" />
              {locale === 'vi' ? 'Học thêm bài mới' : 'Learn New Lessons'}
            </button>
            <button
              type="button"
              onClick={() => void onRefreshCards()}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw className="h-4 w-4" />
              {locale === 'vi' ? 'Kiểm tra lại' : 'Check Again'}
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl bg-white border border-slate-200 p-8 shadow-sm text-center space-y-6">
          <div className="space-y-2.5">
            <p className="text-3xl font-bold text-slate-900">
              {current.vocabId?.term}
            </p>
            <p className="text-sm text-slate-400">{current.vocabId?.phonetic}</p>
            <div className="flex flex-wrap justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => speak(current.vocabId?.term ?? '', false)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100"
              >
                <Volume2 className="h-3.5 w-3.5" />
                {tr(locale, 'listen')}
              </button>
              <button
                type="button"
                onClick={() => speak(current.vocabId?.term ?? '', true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
              >
                <Gauge className="h-3.5 w-3.5 text-amber-600" />
                0.7x
              </button>
              <button
                type="button"
                onClick={() =>
                  onPracticeSpeech(
                    current.vocabId?.exampleSentence ||
                      current.vocabId?.term ||
                      '',
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700 hover:bg-violet-100"
              >
                <Mic className="h-3.5 w-3.5" />
                {locale === 'vi' ? 'Luyện phát âm' : 'Practice Speaking'}
              </button>
            </div>
          </div>

          {!revealed ? (
            <button
              type="button"
              onClick={() => setRevealed(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 transition"
            >
              <RotateCw className="h-4 w-4" />
              {tr(locale, 'showAnswer')} (Space)
            </button>
          ) : (
            <div className="space-y-6 pt-4 border-t border-slate-100">
              <div>
                <p className="text-xl font-bold text-blue-700">
                  {current.vocabId?.translation}
                </p>
                {current.vocabId?.exampleSentence && (
                  <div className="mt-2 space-y-1">
                    <p className="text-sm text-slate-600 italic">
                      &ldquo;{current.vocabId.exampleSentence}&rdquo;
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        speak(current.vocabId?.exampleSentence ?? '', false)
                      }
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      {locale === 'vi' ? 'Nghe câu ví dụ' : 'Play example'}
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {(
                  [
                    [1, tr(locale, 'again'), 'bg-red-500 hover:bg-red-600', '1'],
                    [3, tr(locale, 'hard'), 'bg-amber-500 hover:bg-amber-600', '2'],
                    [4, tr(locale, 'good'), 'bg-blue-600 hover:bg-blue-700', '3'],
                    [5, tr(locale, 'easy'), 'bg-emerald-600 hover:bg-emerald-700', '4'],
                  ] as const
                ).map(([quality, label, colorCls, shortcut]) => {
                  const days = previewNextIntervalDays(current, quality);
                  return (
                    <button
                      key={quality}
                      type="button"
                      disabled={busy}
                      onClick={() => void handleRate(quality)}
                      className={`rounded-xl py-2.5 px-2 text-white disabled:opacity-50 transition ${colorCls}`}
                    >
                      <div className="text-sm font-bold">
                        {label} ({shortcut})
                      </div>
                      <div className="text-[11px] opacity-90">
                        {days} {locale === 'vi' ? 'ngày' : 'd'}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
