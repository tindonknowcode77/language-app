'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookmarkCheck,
  BookmarkPlus,
  CheckCircle2,
  Compass,
  Loader2,
  Sparkles,
  Trophy,
  Volume2,
  X,
} from 'lucide-react';
import { api } from '@/lib/api';
import { ClickableText } from '@/components/WordLookupProvider';
import type {
  CallSummaryMistake,
  CallSummaryReport,
  Locale,
} from '@/lib/types';

interface PostCallSummaryCardProps {
  locale: Locale;
  token?: string;
  summary: CallSummaryReport | null;
  loading?: boolean;
  error?: string | null;
  sessionTitle?: string;
  onClose?: () => void;
  onRetry?: () => void;
  onWordSavedToSrs?: () => Promise<void> | void;
}

function getSpeechLang(detected: CallSummaryReport['detectedLanguage']): string {
  if (detected === 'zh') return 'zh-CN';
  if (detected === 'ja') return 'ja-JP';
  return 'en-US';
}

function getCategoryBadge(
  category: CallSummaryMistake['category'],
  locale: Locale,
): { label: string; className: string } {
  switch (category) {
    case 'pronunciation':
      return {
        label: locale === 'vi' ? 'Phát âm' : 'Pronunciation',
        className: 'bg-rose-100 text-rose-700 border-rose-200',
      };
    case 'grammar':
      return {
        label: locale === 'vi' ? 'Ngữ pháp' : 'Grammar',
        className: 'bg-amber-100 text-amber-800 border-amber-200',
      };
    case 'word_choice':
      return {
        label: locale === 'vi' ? 'Dùng từ' : 'Word choice',
        className: 'bg-purple-100 text-purple-700 border-purple-200',
      };
    default:
      return {
        label: locale === 'vi' ? 'Tự nhiên hơn' : 'Naturalness',
        className: 'bg-sky-100 text-sky-700 border-sky-200',
      };
  }
}

function getScoreTone(score: number): string {
  if (score >= 85) return 'text-emerald-700 bg-emerald-50 border-emerald-200';
  if (score >= 70) return 'text-blue-700 bg-blue-50 border-blue-200';
  return 'text-amber-700 bg-amber-50 border-amber-200';
}

export function PostCallSummaryCard({
  locale,
  token,
  summary,
  loading = false,
  error = null,
  sessionTitle,
  onClose,
  onRetry,
  onWordSavedToSrs,
}: PostCallSummaryCardProps) {
  const [savedKeys, setSavedKeys] = useState<Record<string, boolean>>({});
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [savingAll, setSavingAll] = useState(false);
  const [bulkResultMsg, setBulkResultMsg] = useState<string | null>(null);
  const [srsError, setSrsError] = useState<string | null>(null);

  const speakPhrase = (text: string) => {
    if (
      !text ||
      typeof window === 'undefined' ||
      !('speechSynthesis' in window)
    ) {
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = getSpeechLang(summary?.detectedLanguage || 'en');
    u.rate = 0.94;
    window.speechSynthesis.speak(u);
  };

  // Deduplicated SRS items combining both native corrections & real-life takeaways
  const allSrsItems = useMemo(() => {
    if (!summary) return [];
    const seen = new Set<string>();
    const list: Array<{
      key: string;
      phrase: string;
      phonetic?: string;
      translationVi: string;
      usageNoteVi?: string;
    }> = [];

    for (const t of summary.takeaways) {
      const phrase = t.phrase.trim();
      const key = phrase.toLowerCase();
      if (!phrase || seen.has(key)) continue;
      seen.add(key);
      list.push({
        key,
        phrase,
        phonetic: t.phonetic,
        translationVi: t.translationVi || phrase,
        usageNoteVi: t.realLifeUsageVi,
      });
    }

    for (const m of summary.mistakes) {
      const phrase = m.betterWay.trim();
      const key = phrase.toLowerCase();
      if (!phrase || seen.has(key)) continue;
      seen.add(key);
      list.push({
        key,
        phrase,
        phonetic: m.phonetic,
        translationVi: m.reasonVi || phrase,
        usageNoteVi: m.userSaid
          ? locale === 'vi'
            ? `Thay cho: "${m.userSaid}"`
            : `Instead of: "${m.userSaid}"`
          : undefined,
      });
    }

    return list;
  }, [summary, locale]);

  const allAlreadySaved =
    allSrsItems.length > 0 && allSrsItems.every((item) => savedKeys[item.key]);

  const handleSaveOne = async (item: {
    phrase: string;
    phonetic?: string;
    translationVi: string;
    usageNoteVi?: string;
  }) => {
    if (!token || savingKey || savingAll) return;
    const key = item.phrase.trim().toLowerCase();
    setSavingKey(key);
    setSrsError(null);
    try {
      await api.saveRoleplayPhraseToSrs(token, {
        phrase: item.phrase.trim(),
        phonetic: item.phonetic,
        translationVi: item.translationVi.trim() || item.phrase.trim(),
        usageNoteVi: item.usageNoteVi,
        scenarioId: 'post-call-summary',
      });
      setSavedKeys((prev) => ({ ...prev, [key]: true }));
      if (onWordSavedToSrs) {
        await onWordSavedToSrs();
      }
    } catch (err) {
      setSrsError(
        err instanceof Error
          ? err.message
          : locale === 'vi'
            ? 'Không lưu được vào SRS.'
            : 'Failed to save to SRS.',
      );
    } finally {
      setSavingKey(null);
    }
  };

  const handleSaveAllToSrs = async () => {
    if (!token || savingAll || allSrsItems.length === 0) return;
    setSavingAll(true);
    setSrsError(null);
    setBulkResultMsg(null);
    try {
      const res = await api.saveRoleplayPhrasesToSrsBulk(
        token,
        allSrsItems.map((it) => ({
          phrase: it.phrase,
          phonetic: it.phonetic,
          translationVi: it.translationVi,
          usageNoteVi: it.usageNoteVi,
          scenarioId: 'post-call-summary',
        })),
      );
      const nextSaved: Record<string, boolean> = { ...savedKeys };
      for (const it of allSrsItems) {
        nextSaved[it.key] = true;
      }
      setSavedKeys(nextSaved);
      setBulkResultMsg(
        locale === 'vi'
          ? `Đã lưu ${res.savedCount} mẫu câu & lỗi sửa vào SRS để ôn lại!`
          : `Saved ${res.savedCount} items to SRS for review!`,
      );
      if (onWordSavedToSrs) {
        await onWordSavedToSrs();
      }
    } catch (err) {
      setSrsError(
        err instanceof Error
          ? err.message
          : locale === 'vi'
            ? 'Không lưu hàng loạt được vào SRS.'
            : 'Failed to bulk save to SRS.',
      );
    } finally {
      setSavingAll(false);
    }
  };

  if (loading) {
    return (
      <div className="w-full max-w-2xl rounded-3xl bg-white/85 backdrop-blur-xl border border-pink-200/80 shadow-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-2xl bg-pink-100 text-pink-600 flex items-center justify-center">
              <Loader2 className="h-5 w-5 animate-spin" />
            </div>
            <div>
              <p className="text-sm font-extrabold text-slate-900">
                {locale === 'vi'
                  ? 'Heo đang chấm điểm & rút ra mẫu câu thực chiến cho bạn...'
                  : 'Heo is creating your post-call learning report...'}
              </p>
              <p className="text-xs text-slate-500">
                {locale === 'vi'
                  ? 'Phân tích lỗi sai và các cụm từ bản xứ dùng được ngay ngoài đời'
                  : 'Extracting corrections and native real-life phrases'}
              </p>
            </div>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="space-y-2.5 animate-pulse">
          <div className="h-4 w-3/4 rounded-full bg-slate-200/80" />
          <div className="grid grid-cols-3 gap-2">
            <div className="h-14 rounded-2xl bg-slate-100" />
            <div className="h-14 rounded-2xl bg-slate-100" />
            <div className="h-14 rounded-2xl bg-slate-100" />
          </div>
          <div className="h-20 rounded-2xl bg-slate-100" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full max-w-2xl rounded-3xl bg-white/90 backdrop-blur-xl border border-rose-200 shadow-lg p-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-sm text-rose-700">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="rounded-full bg-rose-600 hover:bg-rose-700 text-white px-3.5 py-1.5 text-xs font-bold"
            >
              {locale === 'vi' ? 'Thử lại' : 'Retry'}
            </button>
          )}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    );
  }

  if (!summary) return null;

  return (
    <div className="w-full max-w-2xl rounded-3xl bg-white/90 backdrop-blur-xl border border-pink-200/80 shadow-2xl shadow-pink-500/5 overflow-hidden text-left">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-pink-50 via-rose-50/70 to-indigo-50/80 border-b border-pink-100 px-5 py-4 flex items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-pink-600 text-white px-2.5 py-0.5 text-[11px] font-extrabold">
              <Trophy className="h-3 w-3" />
              {locale === 'vi' ? 'Phiếu tổng kết buổi nói' : 'Post-Call Report'}
            </span>
            {sessionTitle && (
              <span className="text-xs font-semibold text-slate-500 truncate max-w-[260px]">
                • {sessionTitle}
              </span>
            )}
          </div>
          <h3 className="text-base sm:text-lg font-extrabold text-slate-900 leading-snug">
            {summary.headline}
          </h3>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close summary"
            className="rounded-full p-1.5 text-slate-400 hover:bg-white/80 hover:text-slate-700 transition shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="p-5 space-y-5">
        {/* Score Pills + 1-Click Save All to SRS */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="grid grid-cols-3 gap-2 flex-1">
            <div
              className={`rounded-2xl border px-3 py-2 text-center ${getScoreTone(summary.overallScore)}`}
            >
              <p className="text-lg font-black leading-none">
                {summary.overallScore}
              </p>
              <p className="text-[10px] font-bold uppercase tracking-wide mt-1 opacity-80">
                {locale === 'vi' ? 'Tổng điểm' : 'Overall'}
              </p>
            </div>
            <div
              className={`rounded-2xl border px-3 py-2 text-center ${getScoreTone(summary.fluencyScore)}`}
            >
              <p className="text-lg font-black leading-none">
                {summary.fluencyScore}
              </p>
              <p className="text-[10px] font-bold uppercase tracking-wide mt-1 opacity-80">
                {locale === 'vi' ? 'Trôi chảy' : 'Fluency'}
              </p>
            </div>
            <div
              className={`rounded-2xl border px-3 py-2 text-center ${getScoreTone(summary.naturalnessScore)}`}
            >
              <p className="text-lg font-black leading-none">
                {summary.naturalnessScore}
              </p>
              <p className="text-[10px] font-bold uppercase tracking-wide mt-1 opacity-80">
                {locale === 'vi' ? 'Tự nhiên' : 'Native'}
              </p>
            </div>
          </div>

          {token && allSrsItems.length > 0 && (
            <button
              type="button"
              disabled={savingAll || allAlreadySaved}
              onClick={() => void handleSaveAllToSrs()}
              className={`inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-xs font-extrabold shadow-md transition shrink-0 ${
                allAlreadySaved
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200 cursor-default shadow-none'
                  : 'bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white'
              }`}
            >
              {savingAll ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : allAlreadySaved ? (
                <BookmarkCheck className="h-4 w-4" />
              ) : (
                <BookmarkPlus className="h-4 w-4" />
              )}
              <span>
                {allAlreadySaved
                  ? locale === 'vi'
                    ? 'Đã lưu tất cả vào SRS'
                    : 'All Saved to SRS'
                  : locale === 'vi'
                    ? `Lưu tất cả vào SRS (${allSrsItems.length})`
                    : `Save All to SRS (${allSrsItems.length})`}
              </span>
            </button>
          )}
        </div>

        {bulkResultMsg && (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-bold text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{bulkResultMsg}</span>
          </div>
        )}

        {srsError && (
          <div className="rounded-2xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
            {srsError}
          </div>
        )}

        {/* Strengths */}
        {summary.strengths.length > 0 && (
          <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200/70 p-3.5 space-y-1.5">
            <p className="text-[11px] font-extrabold uppercase tracking-wide text-emerald-800 flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {locale === 'vi' ? 'Điểm làm tốt hôm nay' : 'What You Did Well'}
            </p>
            <ul className="space-y-1">
              {summary.strengths.map((st, idx) => (
                <li
                  key={idx}
                  className="text-xs sm:text-sm text-emerald-950 flex items-start gap-2"
                >
                  <span className="text-emerald-600 font-bold">•</span>
                  <span>{st}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Mistakes & Native Corrections */}
        {summary.mistakes.length > 0 && (
          <div className="space-y-2.5">
            <p className="text-xs font-extrabold uppercase tracking-wide text-slate-700 flex items-center gap-1.5">
              <span>🛠️</span>
              {locale === 'vi'
                ? `Lỗi cần chỉnh để nói tự nhiên hơn (${summary.mistakes.length})`
                : `Quick Fixes to Sound Native (${summary.mistakes.length})`}
            </p>
            <div className="space-y-2">
              {summary.mistakes.map((m, idx) => {
                const badge = getCategoryBadge(m.category, locale);
                const key = m.betterWay.trim().toLowerCase();
                const isSaved = Boolean(savedKeys[key]);
                const isSavingThis = savingKey === key;

                return (
                  <div
                    key={idx}
                    className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3.5 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-extrabold ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => speakPhrase(m.betterWay)}
                          title={locale === 'vi' ? 'Nghe phát âm' : 'Listen'}
                          className="inline-flex items-center gap-1 rounded-full bg-white border border-slate-200 hover:bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700"
                        >
                          <Volume2 className="h-3.5 w-3.5 text-indigo-600" />
                          {locale === 'vi' ? 'Nghe' : 'Play'}
                        </button>
                        {token && (
                          <button
                            type="button"
                            disabled={isSaved || isSavingThis}
                            onClick={() =>
                              void handleSaveOne({
                                phrase: m.betterWay,
                                phonetic: m.phonetic,
                                translationVi: m.reasonVi || m.betterWay,
                                usageNoteVi: m.userSaid
                                  ? `Thay cho: "${m.userSaid}"`
                                  : undefined,
                              })
                            }
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                              isSaved
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                            }`}
                          >
                            {isSavingThis ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : isSaved ? (
                              <BookmarkCheck className="h-3 w-3" />
                            ) : (
                              <BookmarkPlus className="h-3 w-3" />
                            )}
                            {isSaved ? 'SRS ✓' : '+ SRS'}
                          </button>
                        )}
                      </div>
                    </div>

                    {m.userSaid && m.userSaid.toLowerCase() !== 'n/a' && (
                      <p className="text-xs text-rose-700 line-through decoration-rose-400/80">
                        {locale === 'vi' ? 'Bạn nói: ' : 'You said: '}
                        {m.userSaid}
                      </p>
                    )}

                    <div>
                      <p className="text-sm font-extrabold text-emerald-800">
                        ✅{' '}
                        <ClickableText
                          text={m.betterWay}
                          language={
                            summary.detectedLanguage === 'mixed'
                              ? undefined
                              : summary.detectedLanguage
                          }
                          contextSentence={m.betterWay}
                          wordClassName="hover:bg-emerald-100 hover:text-emerald-950"
                        />
                      </p>
                      {m.phonetic && (
                        <p className="text-xs font-mono text-slate-500 mt-0.5">
                          {m.phonetic}
                        </p>
                      )}
                    </div>

                    {m.reasonVi && (
                      <p className="text-xs text-slate-600 leading-relaxed">
                        💡 {m.reasonVi}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Real-Life Takeaways */}
        {summary.takeaways.length > 0 && (
          <div className="space-y-2.5">
            <p className="text-xs font-extrabold uppercase tracking-wide text-slate-700 flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-pink-600" />
              {locale === 'vi'
                ? 'Mẫu câu bản xứ bỏ túi — dùng ngay ngoài đời'
                : 'Real-Life Phrases to Keep'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {summary.takeaways.map((t, idx) => {
                const key = t.phrase.trim().toLowerCase();
                const isSaved = Boolean(savedKeys[key]);
                const isSavingThis = savingKey === key;

                return (
                  <div
                    key={idx}
                    className="rounded-2xl bg-gradient-to-br from-white to-indigo-50/40 border border-indigo-100 p-3.5 flex flex-col justify-between gap-2 shadow-sm"
                  >
                    <div className="space-y-1">
                      <p className="text-sm font-extrabold text-slate-900">
                        <ClickableText
                          text={t.phrase}
                          language={
                            summary.detectedLanguage === 'mixed'
                              ? undefined
                              : summary.detectedLanguage
                          }
                          contextSentence={t.phrase}
                        />
                      </p>
                      {t.phonetic && (
                        <p className="text-[11px] font-mono text-indigo-600">
                          {t.phonetic}
                        </p>
                      )}
                      <p className="text-xs font-semibold text-slate-700">
                        {t.translationVi}
                      </p>
                      {t.realLifeUsageVi && (
                        <p className="text-[11px] text-slate-500 leading-snug pt-0.5">
                          📌 {t.realLifeUsageVi}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1 border-t border-indigo-100/70">
                      <button
                        type="button"
                        onClick={() => speakPhrase(t.phrase)}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-600 hover:text-indigo-700"
                      >
                        <Volume2 className="h-3.5 w-3.5 text-indigo-600" />
                        {locale === 'vi' ? 'Nghe mẫu' : 'Listen'}
                      </button>
                      {token && (
                        <button
                          type="button"
                          disabled={isSaved || isSavingThis}
                          onClick={() =>
                            void handleSaveOne({
                              phrase: t.phrase,
                              phonetic: t.phonetic,
                              translationVi: t.translationVi,
                              usageNoteVi: t.realLifeUsageVi,
                            })
                          }
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                            isSaved
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-indigo-600 text-white hover:bg-indigo-700'
                          }`}
                        >
                          {isSavingThis ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : isSaved ? (
                            <BookmarkCheck className="h-3 w-3" />
                          ) : (
                            <BookmarkPlus className="h-3 w-3" />
                          )}
                          {isSaved ? 'Đã lưu' : '+ SRS'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Next Challenge */}
        {summary.nextChallengeVi && (
          <div className="rounded-2xl bg-amber-50/80 border border-amber-200/80 px-4 py-3 flex items-start gap-2.5">
            <Compass className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-950">
              <span className="font-extrabold">
                {locale === 'vi' ? 'Mục tiêu lần tới: ' : 'Next Challenge: '}
              </span>
              {summary.nextChallengeVi}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
