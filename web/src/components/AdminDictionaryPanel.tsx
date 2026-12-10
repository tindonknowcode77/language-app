'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  CloudDownload,
  Database,
  ExternalLink,
  Layers,
  RefreshCw,
  Search,
  Shuffle,
  Square,
  Upload,
} from 'lucide-react';
import { api } from '@/lib/api';
import type {
  DictionaryEntry,
  DictionaryLanguage,
  DictionaryStats,
  Lesson,
  Locale,
} from '@/lib/types';

interface AdminDictionaryPanelProps {
  locale: Locale;
  token: string;
  lessons: Lesson[];
  onImportedToLesson: (lessonId: string) => Promise<void>;
}

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const HSK_LEVELS = ['HSK1', 'HSK2', 'HSK3', 'HSK4', 'HSK5', 'HSK6', 'HSK7-9'];
const JLPT_LEVELS = ['N5', 'N4', 'N3', 'N2', 'N1'];

export function AdminDictionaryPanel({
  locale,
  token,
  lessons,
  onImportedToLesson,
}: AdminDictionaryPanelProps) {
  const [stats, setStats] = useState<DictionaryStats | null>(null);
  const [syncLimit, setSyncLimit] = useState<string>('');
  const [customUrl, setCustomUrl] = useState('');
  const [startingSync, setStartingSync] = useState(false);

  // Import to lesson state
  const [targetLessonId, setTargetLessonId] = useState(lessons[0]?._id ?? '');
  const [autoEnrichAudio, setAutoEnrichAudio] = useState(true);
  const [autoTranslateVi, setAutoTranslateVi] = useState(true);
  const [pickerLang, setPickerLang] = useState<DictionaryLanguage>('en');
  const [pickerLevel, setPickerLevel] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [letter, setLetter] = useState('');
  const [hasDefOnly, setHasDefOnly] = useState(true);
  const [page, setPage] = useState(1);
  const [results, setResults] = useState<DictionaryEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loadingList, setLoadingList] = useState(false);
  const [selectedWords, setSelectedWords] = useState<Record<string, boolean>>({});
  const [quickBatchCount, setQuickBatchCount] = useState(10);
  const [importing, setImporting] = useState(false);

  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!targetLessonId && lessons.length > 0) {
      setTargetLessonId(lessons[0]._id);
    }
  }, [lessons, targetLessonId]);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedQuery(searchQuery.trim());
      setPage(1);
    }, 250);
    return () => clearTimeout(t);
  }, [searchQuery]);

  const loadStats = useCallback(async () => {
    try {
      const s = await api.getDictionarySyncStatus(token);
      setStats(s);
      return s;
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load dictionary stats',
      );
      return null;
    }
  }, [token]);

  const loadSearch = useCallback(async () => {
    setLoadingList(true);
    try {
      const res = await api.searchDictionary({
        q: debouncedQuery || undefined,
        language: pickerLang,
        level: pickerLang !== 'en' ? pickerLevel || undefined : undefined,
        letter: pickerLang === 'en' ? letter || undefined : undefined,
        hasDefinition: hasDefOnly,
        page,
        limit: 20,
      });
      setResults(res.items);
      setTotal(res.total);
      setTotalPages(res.totalPages);
    } catch {
      // Errors surfaced via main error banner if needed
    } finally {
      setLoadingList(false);
    }
  }, [debouncedQuery, pickerLang, pickerLevel, letter, hasDefOnly, page]);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  useEffect(() => {
    void loadSearch();
  }, [loadSearch]);

  // Poll live sync progress while a sync job is running
  const isSyncRunning = Boolean(stats?.syncStatus?.running);
  useEffect(() => {
    if (!isSyncRunning) return;
    const interval = setInterval(() => {
      void loadStats().then((latest) => {
        if (latest && !latest.syncStatus.running) {
          void loadSearch();
        }
      });
    }, 1500);
    return () => clearInterval(interval);
  }, [isSyncRunning, loadStats, loadSearch]);

  const handleStartSync = async (
    source: 'webster' | 'wordlist' | 'hsk' | 'jlpt' | 'both' | 'all' | 'custom',
  ) => {
    setError(null);
    setNotice(null);
    setStartingSync(true);
    try {
      const parsedLimit = syncLimit ? Number(syncLimit) : undefined;
      await api.startDictionarySync(token, {
        source,
        limit: parsedLimit && parsedLimit > 0 ? parsedLimit : undefined,
        customUrl: source === 'custom' ? customUrl.trim() : undefined,
      });
      setNotice(
        locale === 'vi'
          ? 'Đã bắt đầu đồng bộ từ điển JSON vào MongoDB ở chế độ chạy nền. Tiến độ sẽ tự cập nhật bên dưới.'
          : 'Started background dictionary sync into MongoDB. Progress updates automatically below.',
      );
      await loadStats();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start sync');
    } finally {
      setStartingSync(false);
    }
  };

  const selectedList = Object.keys(selectedWords).filter(
    (w) => selectedWords[w],
  );

  const toggleWord = (word: string) => {
    setSelectedWords((prev) => ({ ...prev, [word]: !prev[word] }));
  };

  const toggleSelectAllOnPage = () => {
    const allSelected =
      results.length > 0 && results.every((r) => selectedWords[r.word]);
    const next = { ...selectedWords };
    for (const r of results) {
      if (allSelected) {
        delete next[r.word];
      } else {
        next[r.word] = true;
      }
    }
    setSelectedWords(next);
  };

  const handleImportSelected = async () => {
    if (!targetLessonId || selectedList.length === 0) return;
    setError(null);
    setNotice(null);
    setImporting(true);
    try {
      const res = await api.importDictionaryToLesson(token, {
        lessonId: targetLessonId,
        language: pickerLang,
        words: selectedList,
        autoEnrichAudio: pickerLang === 'en' && autoEnrichAudio,
        autoTranslateVi,
      });
      setNotice(
        locale === 'vi'
          ? `Đã import thành công ${res.importedCount} từ vựng vào bài học!`
          : `Successfully imported ${res.importedCount} words into the lesson!`,
      );
      setSelectedWords({});
      await onImportedToLesson(targetLessonId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Import failed');
    } finally {
      setImporting(false);
    }
  };

  const handleQuickBatchImport = async (random: boolean) => {
    if (!targetLessonId) return;
    setError(null);
    setNotice(null);
    setImporting(true);
    try {
      const res = await api.importDictionaryToLesson(token, {
        lessonId: targetLessonId,
        language: pickerLang,
        level: pickerLang !== 'en' ? pickerLevel || undefined : undefined,
        query: debouncedQuery || undefined,
        letter: pickerLang === 'en' ? letter || undefined : undefined,
        hasDefinitionOnly: hasDefOnly,
        random,
        limit: Math.min(50, Math.max(1, quickBatchCount)),
        autoEnrichAudio: pickerLang === 'en' && autoEnrichAudio,
        autoTranslateVi,
      });
      setNotice(
        locale === 'vi'
          ? `Đã import nhanh ${res.importedCount} từ vào bài học!`
          : `Quick-imported ${res.importedCount} words into the lesson!`,
      );
      await onImportedToLesson(targetLessonId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Quick import failed');
    } finally {
      setImporting(false);
    }
  };

  const sync = stats?.syncStatus;
  const pct =
    sync && sync.total > 0
      ? Math.min(100, Math.round((sync.processed / sync.total) * 100))
      : 0;

  return (
    <div className="space-y-6">
      {notice && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800">
          {notice}
        </div>
      )}
      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* 1-CLICK SYNC TO MONGODB */}
      <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <CloudDownload className="h-5 w-5 text-indigo-600" />
              {locale === 'vi'
                ? 'Đồng bộ 1-chạm Kho Từ điển JSON vào MongoDB'
                : '1-Click Sync JSON Dictionaries to MongoDB'}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              {locale === 'vi'
                ? 'Ưu tiên đọc trực tiếp từ web/public/hsk.json & web/public/dictionary.json (nếu có sẵn) hoặc tự tải từ GitHub để lưu vào MongoDB.'
                : 'Reads local web/public/hsk.json & web/public/dictionary.json first if present, or downloads directly from GitHub.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadStats()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            {locale === 'vi' ? 'Làm mới' : 'Refresh'}
          </button>
        </div>

        {/* DB Stats Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
            <p className="text-[11px] font-semibold text-slate-500">
              {locale === 'vi' ? 'Tổng từ trong MongoDB' : 'Total in MongoDB'}
            </p>
            <p className="text-xl font-extrabold text-slate-900 mt-0.5">
              {(stats?.totalWords ?? 0).toLocaleString()}
            </p>
          </div>
          <div className="rounded-xl bg-blue-50 border border-blue-100 p-3.5">
            <p className="text-[11px] font-semibold text-blue-700">
              {locale === 'vi' ? 'Tiếng Anh (Webster)' : 'English (Webster)'}
            </p>
            <p className="text-xl font-extrabold text-blue-700 mt-0.5">
              {(stats?.websterCount ?? 0).toLocaleString()}
            </p>
          </div>
          <div className="rounded-xl bg-rose-50 border border-rose-100 p-3.5">
            <p className="text-[11px] font-semibold text-rose-700">
              {locale === 'vi' ? 'Tiếng Trung (HSK 1–9)' : 'Chinese (HSK 1–9)'}
            </p>
            <p className="text-xl font-extrabold text-rose-700 mt-0.5">
              {(stats?.hskCount ?? 0).toLocaleString()}
            </p>
          </div>
          <div className="rounded-xl bg-violet-50 border border-violet-100 p-3.5">
            <p className="text-[11px] font-semibold text-violet-700">
              {locale === 'vi' ? 'Tiếng Nhật (JLPT N5–N1)' : 'Japanese (JLPT N5–N1)'}
            </p>
            <p className="text-xl font-extrabold text-violet-700 mt-0.5">
              {(stats?.jlptCount ?? 0).toLocaleString()}
            </p>
          </div>
        </div>

        {/* Limit selector */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="font-semibold text-slate-600">
            {locale === 'vi' ? 'Giới hạn số từ nạp:' : 'Import limit:'}
          </span>
          <select
            value={syncLimit}
            onChange={(e) => setSyncLimit(e.target.value)}
            disabled={isSyncRunning}
            className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
          >
            <option value="">
              {locale === 'vi'
                ? 'Toàn bộ bộ từ điển'
                : 'Full dataset (all words)'}
            </option>
            <option value="2000">
              {locale === 'vi' ? '2.000 từ (Test siêu nhanh)' : '2,000 words (Quick test)'}
            </option>
            <option value="10000">
              {locale === 'vi' ? '10.000 từ' : '10,000 words'}
            </option>
          </select>
          <span className="text-slate-400">
            {locale === 'vi'
              ? 'CLI: npm run seed:dictionary -- --source=hsk | webster | all'
              : 'CLI: npm run seed:dictionary -- --source=hsk | webster | all'}
          </span>
        </div>

        {/* Source Cards */}
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          {/* HSK Chinese */}
          <div className="rounded-xl border border-rose-200 bg-rose-50/40 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-1">
                <p className="text-sm font-bold text-slate-900">
                  🇨🇳 Complete HSK 1–9
                </p>
                {stats?.sources.localHskReady && (
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                    public/hsk.json
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600">
                {locale === 'vi'
                  ? 'Trọn bộ từ vựng tiếng Trung HSK (giản thể, phồn thể, Pinyin, nghĩa, bộ thủ).'
                  : 'Complete Chinese HSK vocabulary with Pinyin, traditional Hanzi, meanings & radicals.'}
              </p>
              {stats?.sources.hskUrl && (
                <a
                  href={stats.sources.hskUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-600 hover:underline break-all"
                >
                  complete.min.json <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
              )}
            </div>
            <button
              type="button"
              disabled={isSyncRunning || startingSync}
              onClick={() => void handleStartSync('hsk')}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-50 transition"
            >
              <CloudDownload className="h-3.5 w-3.5" />
              {locale === 'vi' ? 'Nạp HSK 1-chạm' : 'Sync HSK'}
            </button>
          </div>

          {/* Webster English */}
          <div className="rounded-xl border border-blue-200 bg-blue-50/40 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-1">
                <p className="text-sm font-bold text-slate-900">
                  🇬🇧 Webster English
                </p>
                {stats?.sources.localWebsterReady && (
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                    public/dictionary.json
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600">
                {locale === 'vi'
                  ? '~102.000 từ tiếng Anh kèm định nghĩa Anh-Anh đầy đủ.'
                  : '~102,000 English words with full definitions.'}
              </p>
              {stats?.sources.websterUrl && (
                <a
                  href={stats.sources.websterUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 hover:underline break-all"
                >
                  dictionary.json <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
              )}
            </div>
            <button
              type="button"
              disabled={isSyncRunning || startingSync}
              onClick={() => void handleStartSync('webster')}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50 transition"
            >
              <CloudDownload className="h-3.5 w-3.5" />
              {locale === 'vi' ? 'Nạp Webster 1-chạm' : 'Sync Webster'}
            </button>
          </div>

          {/* 370k Wordlist */}
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-1">
              <p className="text-sm font-bold text-slate-900">
                📚 English Words 370k
              </p>
              <p className="text-xs text-slate-600">
                {locale === 'vi'
                  ? '~370.000 từ tiếng Anh. Giữ nguyên định nghĩa Webster đã có.'
                  : '~370,000 English word list. Keeps existing Webster definitions intact.'}
              </p>
              {stats?.sources.wordlistUrl && (
                <a
                  href={stats.sources.wordlistUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-600 hover:underline break-all"
                >
                  words_dictionary.json <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
              )}
            </div>
            <button
              type="button"
              disabled={isSyncRunning || startingSync}
              onClick={() => void handleStartSync('wordlist')}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-50 transition"
            >
              <CloudDownload className="h-3.5 w-3.5" />
              {locale === 'vi' ? 'Nạp bộ 370k từ' : 'Sync 370k'}
            </button>
          </div>

          {/* Japanese JLPT */}
          <div className="rounded-xl border border-violet-200 bg-violet-50/40 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-1">
                <p className="text-sm font-bold text-slate-900">
                  🇯🇵 JLPT N5–N1
                </p>
                {stats?.sources.localJlptReady && (
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                    public/jlpt.csv
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600">
                {locale === 'vi'
                  ? '~7.800 từ tiếng Nhật JLPT N5–N1 (Kanji, Hiragana, Romaji, nghĩa).'
                  : '~7,800 Japanese JLPT N5–N1 words with readings & Romaji.'}
              </p>
            </div>
            <button
              type="button"
              disabled={isSyncRunning || startingSync}
              onClick={() => void handleStartSync('jlpt')}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-violet-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-violet-700 disabled:opacity-50 transition"
            >
              <CloudDownload className="h-3.5 w-3.5" />
              {locale === 'vi' ? 'Nạp JLPT 1-chạm' : 'Sync JLPT'}
            </button>
          </div>

          {/* Sync HSK + Webster + JLPT */}
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-1">
              <p className="text-sm font-bold text-slate-900">
                ✨ {locale === 'vi' ? 'Gộp Anh + HSK + JLPT' : 'Sync All 3'}
              </p>
              <p className="text-xs text-slate-600">
                {locale === 'vi'
                  ? 'Nạp trọn bộ Tiếng Nhật JLPT + Tiếng Trung HSK + Tiếng Anh Webster.'
                  : 'Syncs Japanese JLPT, Chinese HSK, and English Webster together.'}
              </p>
            </div>
            <button
              type="button"
              disabled={isSyncRunning || startingSync}
              onClick={() => void handleStartSync('all')}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50 transition"
            >
              <Database className="h-3.5 w-3.5" />
              {locale === 'vi' ? 'Đồng bộ tất cả' : 'Sync All'}
            </button>
          </div>
        </div>

        {/* Optional Custom JSON URL */}
        <div className="flex flex-col sm:flex-row gap-2 pt-1">
          <input
            type="url"
            value={customUrl}
            onChange={(e) => setCustomUrl(e.target.value)}
            placeholder={
              locale === 'vi'
                ? 'Hoặc dán link JSON công khai khác (dạng {"word": "definition"}, HSK JSON hoặc mảng JSON)...'
                : 'Or paste another public JSON URL...'
            }
            className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
          />
          <button
            type="button"
            disabled={isSyncRunning || startingSync || !customUrl.trim()}
            onClick={() => void handleStartSync('custom')}
            className="rounded-xl border border-slate-300 bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-40"
          >
            {locale === 'vi' ? 'Nạp từ URL này' : 'Sync Custom URL'}
          </button>
        </div>

        {/* Live Sync Progress */}
        {sync && sync.phase !== 'idle' && (
          <div
            className={`rounded-xl border p-4 space-y-2 ${
              sync.phase === 'error'
                ? 'bg-red-50 border-red-200'
                : sync.phase === 'done'
                  ? 'bg-emerald-50 border-emerald-200'
                  : 'bg-blue-50 border-blue-200'
            }`}
          >
            <div className="flex items-center justify-between gap-2 text-xs font-bold">
              <span className="flex items-center gap-2 text-slate-800">
                {sync.running && (
                  <RefreshCw className="h-3.5 w-3.5 animate-spin text-blue-600" />
                )}
                {sync.message || sync.phase}
              </span>
              {sync.total > 0 && (
                <span className="text-slate-600">
                  {sync.processed.toLocaleString()} / {sync.total.toLocaleString()} ({pct}%)
                </span>
              )}
            </div>
            {sync.total > 0 && (
              <div className="w-full h-2 rounded-full bg-white/80 overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    sync.phase === 'error'
                      ? 'bg-red-500'
                      : sync.phase === 'done'
                        ? 'bg-emerald-500'
                        : 'bg-blue-600'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            )}
            <div className="text-[11px] text-slate-600 flex flex-wrap gap-3">
              <span>
                {locale === 'vi' ? 'Thêm mới:' : 'New:'}{' '}
                <strong>{sync.upserted.toLocaleString()}</strong>
              </span>
              <span>
                {locale === 'vi' ? 'Cập nhật:' : 'Updated:'}{' '}
                <strong>{sync.updated.toLocaleString()}</strong>
              </span>
            </div>
          </div>
        )}
      </div>

      {/* PICK & IMPORT FROM MONGODB DICTIONARY INTO A LESSON */}
      <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Layers className="h-5 w-5 text-indigo-600" />
              {locale === 'vi'
                ? 'Chọn & Import từ Kho Từ điển vào Bài học (Lesson)'
                : 'Pick & Import Dictionary Words into a Lesson'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {locale === 'vi'
                ? 'Chọn tiếng Anh (Webster) hoặc tiếng Trung (HSK 1–9), tích chọn từng từ hoặc lấy nhanh N từ nạp vào bài học.'
                : 'Switch between English (Webster) and Chinese (HSK 1–9), pick words, or quick-import N words into any lesson.'}
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setPickerLang('en');
                setPickerLevel('');
                setLetter('');
                setPage(1);
              }}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                pickerLang === 'en'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              🇬🇧 Tiếng Anh
            </button>
            <button
              type="button"
              onClick={() => {
                setPickerLang('zh');
                setPickerLevel('');
                setLetter('');
                setSelectedWords({});
                setPage(1);
              }}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                pickerLang === 'zh'
                  ? 'bg-rose-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              🇨🇳 Tiếng Trung HSK
            </button>
            <button
              type="button"
              onClick={() => {
                setPickerLang('ja');
                setPickerLevel('');
                setLetter('');
                setSelectedWords({});
                setPage(1);
              }}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                pickerLang === 'ja'
                  ? 'bg-violet-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              🇯🇵 Tiếng Nhật JLPT
            </button>
          </div>
        </div>

        {/* Target lesson & options */}
        <div className="grid gap-3 md:grid-cols-[1fr_auto] items-center rounded-xl bg-slate-50 border border-slate-200 p-3.5">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-bold text-slate-600">
              {locale === 'vi' ? 'Bài học đích:' : 'Target Lesson:'}
            </span>
            <select
              value={targetLessonId}
              onChange={(e) => setTargetLessonId(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold min-w-[220px]"
            >
              <option value="">-- Chọn bài học --</option>
              {lessons.map((l) => (
                <option key={l._id} value={l._id}>
                  {l.title}
                </option>
              ))}
            </select>
            <label className="inline-flex items-center gap-2 text-xs text-emerald-700 font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={autoTranslateVi}
                onChange={(e) => setAutoTranslateVi(e.target.checked)}
              />
              {locale === 'vi'
                ? 'Tự động dịch nghĩa tiếng Việt'
                : 'Auto-translate to Vietnamese'}
            </label>
            {pickerLang === 'en' && (
              <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoEnrichAudio}
                  onChange={(e) => setAutoEnrichAudio(e.target.checked)}
                />
                {locale === 'vi'
                  ? 'Tự động tra IPA & MP3 khi import'
                  : 'Auto-enrich IPA & MP3'}
              </label>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="number"
              min={1}
              max={50}
              value={quickBatchCount}
              onChange={(e) => setQuickBatchCount(Number(e.target.value))}
              className="w-16 rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-center"
              title="Số lượng từ import nhanh"
            />
            <button
              type="button"
              disabled={importing || !targetLessonId || total === 0}
              onClick={() => void handleQuickBatchImport(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-600 disabled:opacity-40"
            >
              <Shuffle className="h-3.5 w-3.5" />
              {locale === 'vi'
                ? `Import ${quickBatchCount} từ ngẫu nhiên`
                : `Import ${quickBatchCount} Random`}
            </button>
          </div>
        </div>

        {/* Search & filter */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  pickerLang === 'zh'
                    ? locale === 'vi'
                      ? 'Tìm theo chữ Hán hoặc Pinyin (VD: ni hao, xuexi)...'
                      : 'Filter by Hanzi or Pinyin...'
                    : pickerLang === 'ja'
                      ? locale === 'vi'
                        ? 'Tìm theo Kanji, Hiragana hoặc Romaji (VD: sekai, せかい)...'
                        : 'Filter by Kanji, Kana, or Romaji...'
                      : locale === 'vi'
                        ? 'Lọc theo tiền tố từ (VD: tech, eco, trav)...'
                        : 'Filter by word prefix...'
                }
                className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-xs"
              />
            </div>

            {pickerLang === 'en' && (
              <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasDefOnly}
                  onChange={(e) => {
                    setHasDefOnly(e.target.checked);
                    setPage(1);
                  }}
                />
                {locale === 'vi' ? 'Chỉ từ có định nghĩa' : 'Defined only'}
              </label>
            )}

            <button
              type="button"
              onClick={toggleSelectAllOnPage}
              disabled={results.length === 0}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              {results.length > 0 &&
              results.every((r) => selectedWords[r.word]) ? (
                <CheckSquare className="h-3.5 w-3.5 text-indigo-600" />
              ) : (
                <Square className="h-3.5 w-3.5" />
              )}
              {locale === 'vi' ? 'Chọn trang này' : 'Toggle Page'}
            </button>

            <button
              type="button"
              disabled={importing || !targetLessonId || selectedList.length === 0}
              onClick={() => void handleImportSelected()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-40"
            >
              <Upload className="h-3.5 w-3.5" />
              {importing
                ? '...'
                : locale === 'vi'
                  ? `Import ${selectedList.length} từ đã chọn`
                  : `Import ${selectedList.length} Selected`}
            </button>
          </div>

          {pickerLang === 'en' ? (
            <div className="flex flex-wrap gap-1">
              <button
                type="button"
                onClick={() => {
                  setLetter('');
                  setPage(1);
                }}
                className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                  letter === ''
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                ALL
              </button>
              {ALPHABET.map((ch) => (
                <button
                  key={ch}
                  type="button"
                  onClick={() => {
                    setLetter(letter === ch.toLowerCase() ? '' : ch.toLowerCase());
                    setPage(1);
                  }}
                  className={`rounded-md w-6 py-0.5 text-[11px] font-bold ${
                    letter === ch.toLowerCase()
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {ch}
                </button>
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setPickerLevel('');
                  setPage(1);
                }}
                className={`rounded-md px-2.5 py-0.5 text-[11px] font-bold ${
                  pickerLevel === ''
                    ? pickerLang === 'zh'
                      ? 'bg-rose-600 text-white'
                      : 'bg-violet-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {pickerLang === 'zh' ? 'ALL HSK' : 'ALL JLPT'}
              </button>
              {(pickerLang === 'zh' ? HSK_LEVELS : JLPT_LEVELS).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => {
                    setPickerLevel(pickerLevel === lvl ? '' : lvl);
                    setPage(1);
                  }}
                  className={`rounded-md px-2.5 py-0.5 text-[11px] font-bold ${
                    pickerLevel === lvl
                      ? pickerLang === 'zh'
                        ? 'bg-rose-600 text-white'
                        : 'bg-violet-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Results table */}
        <div className="rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-3.5 py-2 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs text-slate-500">
            <span>
              {loadingList
                ? '...'
                : `${total.toLocaleString()} ${locale === 'vi' ? 'từ khớp bộ lọc' : 'matching words'}`}
            </span>
            <span>
              {locale === 'vi' ? 'Trang' : 'Page'} {page} / {totalPages.toLocaleString()}
            </span>
          </div>

          {results.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400">
              {locale === 'vi'
                ? 'Chưa có từ nào khớp bộ lọc. Hãy nhấn nút Nạp 1-chạm ở phía trên trước.'
                : 'No dictionary entries match. Run 1-click sync above first.'}
            </div>
          ) : (
            <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
              {results.map((entry) => {
                const checked = Boolean(selectedWords[entry.word]);
                return (
                  <label
                    key={entry._id || entry.word}
                    className={`flex items-start gap-3 px-3.5 py-2.5 cursor-pointer hover:bg-slate-50 ${
                      checked ? 'bg-indigo-50/50' : ''
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleWord(entry.word)}
                      className="mt-1"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-sm text-slate-900">
                          {entry.displayWord}
                        </span>
                        {entry.phonetic && (
                          <span className="text-xs text-rose-600 font-mono">
                            {entry.phonetic}
                          </span>
                        )}
                        {entry.levels?.slice(0, 2).map((lvl) => (
                          <span
                            key={lvl}
                            className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700"
                          >
                            {lvl}
                          </span>
                        ))}
                        {(!entry.levels || entry.levels.length === 0) && (
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-500">
                            {entry.source}
                          </span>
                        )}
                      </div>
                      {entry.definitionVi && (
                        <p className="text-xs font-medium text-emerald-700 line-clamp-1 mt-0.5">
                          {entry.definitionVi}
                        </p>
                      )}
                      {entry.definition && (
                        <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                          {entry.definition}
                        </p>
                      )}
                    </div>
                  </label>
                );
              })}
            </div>
          )}

          {totalPages > 1 && (
            <div className="px-3.5 py-2.5 border-t border-slate-200 flex items-center justify-between">
              <button
                type="button"
                disabled={page <= 1 || loadingList}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                {locale === 'vi' ? 'Trước' : 'Prev'}
              </button>
              <span className="text-xs text-slate-500">
                {page} / {totalPages.toLocaleString()}
              </span>
              <button
                type="button"
                disabled={page >= totalPages || loadingList}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 disabled:opacity-40"
              >
                {locale === 'vi' ? 'Sau' : 'Next'}
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
