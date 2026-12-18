'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AudioLines,
  BookA,
  BookmarkPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  Database,
  Gauge,
  Languages,
  Mic,
  RefreshCw,
  Search,
  Shuffle,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { PhoneticsChartPanel } from '@/components/PhoneticsChartPanel';
import { ClickableText } from '@/components/WordLookupProvider';
import { api } from '@/lib/api';
import {
  isConsonantCategory,
  parseIpaTokens,
  type EnglishPhonemeItem,
} from '@/lib/phonetics.data';
import type {
  DictionaryEntry,
  DictionaryLanguage,
  DictionaryStats,
  Locale,
} from '@/lib/types';

interface DictionaryViewProps {
  locale: Locale;
  token: string;
  isAdmin: boolean;
  onWordSavedToSrs: () => Promise<void>;
  onPracticeSpeech: (phrase: string) => void;
  onOpenAdminDictionary?: () => void;
}

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const HSK_LEVELS = ['HSK1', 'HSK2', 'HSK3', 'HSK4', 'HSK5', 'HSK6', 'HSK7-9'];
const JLPT_LEVELS = ['N5', 'N4', 'N3', 'N2', 'N1'];

export function DictionaryView({
  locale,
  token,
  isAdmin,
  onWordSavedToSrs,
  onPracticeSpeech,
  onOpenAdminDictionary,
}: DictionaryViewProps) {
  const [stats, setStats] = useState<DictionaryStats | null>(null);
  const [language, setLanguage] = useState<DictionaryLanguage>('en');
  const [viewMode, setViewMode] = useState<'search' | 'phonetics'>('search');
  const [selectedIpaPhoneme, setSelectedIpaPhoneme] =
    useState<EnglishPhonemeItem | null>(null);
  const [selectedLevel, setSelectedLevel] = useState('');
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [letter, setLetter] = useState('');
  const [hasDefinitionOnly, setHasDefinitionOnly] = useState(true);
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<DictionaryEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loadingList, setLoadingList] = useState(false);

  const [randomWords, setRandomWords] = useState<DictionaryEntry[]>([]);
  const [selectedWord, setSelectedWord] = useState<DictionaryEntry | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [translatingVi, setTranslatingVi] = useState(false);
  const [savingSrs, setSavingSrs] = useState(false);
  const [savedWords, setSavedWords] = useState<Record<string, boolean>>({});
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedQuery(query.trim());
      setPage(1);
    }, 250);
    return () => clearTimeout(t);
  }, [query]);

  const loadStats = useCallback(async () => {
    try {
      const s = await api.getDictionaryStats();
      setStats(s);
    } catch {
      // Ignore stats error, search handles primary error feedback
    }
  }, []);

  const loadRandom = useCallback(async () => {
    try {
      const rnd = await api.getRandomDictionaryWords(
        8,
        true,
        language,
        language !== 'en' ? selectedLevel || undefined : undefined,
      );
      setRandomWords(rnd);
    } catch {
      setRandomWords([]);
    }
  }, [language, selectedLevel]);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  useEffect(() => {
    void loadRandom();
  }, [loadRandom]);

  const loadSearch = useCallback(async () => {
    setLoadingList(true);
    setError(null);
    try {
      const res = await api.searchDictionary({
        q: debouncedQuery || undefined,
        language,
        level: language !== 'en' ? selectedLevel || undefined : undefined,
        letter: language === 'en' ? letter || undefined : undefined,
        hasDefinition: hasDefinitionOnly,
        page,
        limit: 24,
      });
      setItems(res.items);
      setTotal(res.total);
      setTotalPages(res.totalPages);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load dictionary entries',
      );
    } finally {
      setLoadingList(false);
    }
  }, [debouncedQuery, language, selectedLevel, letter, hasDefinitionOnly, page]);

  useEffect(() => {
    void loadSearch();
  }, [loadSearch]);

  const handleSwitchLanguage = (nextLang: DictionaryLanguage) => {
    setLanguage(nextLang);
    setLetter('');
    setSelectedLevel('');
    setQuery('');
    setDebouncedQuery('');
    setSelectedWord(null);
    setSelectedIpaPhoneme(null);
    setPage(1);
  };

  const handleSelectWord = async (word: string) => {
    setLoadingDetail(true);
    setError(null);
    setSelectedIpaPhoneme(null);
    try {
      const detail = await api.getDictionaryWord(word, true, true, language);
      setSelectedWord(detail);
      setItems((prev) =>
        prev.map((item) => (item.word === detail.word ? detail : item)),
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : `Could not look up "${word}"`,
      );
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleRetranslateVi = async (word: string) => {
    setTranslatingVi(true);
    setError(null);
    try {
      const updated = await api.retranslateDictionaryWordVi(
        word,
        language,
        token,
      );
      setSelectedWord(updated);
      setItems((prev) =>
        prev.map((item) => (item.word === updated.word ? updated : item)),
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Vietnamese translation failed',
      );
    } finally {
      setTranslatingVi(false);
    }
  };

  const handleDirectLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    await handleSelectWord(trimmed);
  };

  const speakFallback = (
    text: string,
    lang: DictionaryLanguage,
    slow = false,
  ) => {
    if (!text || typeof window === 'undefined' || !('speechSynthesis' in window))
      return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang === 'zh' ? 'zh-CN' : lang === 'ja' ? 'ja-JP' : 'en-US';
    u.rate = slow ? 0.68 : 0.95;
    window.speechSynthesis.speak(u);
  };

  const playAudio = (entry: DictionaryEntry, slow = false) => {
    const entryLang: DictionaryLanguage =
      entry.language === 'zh' || entry.source === 'hsk'
        ? 'zh'
        : entry.language === 'ja' || entry.source === 'jlpt'
          ? 'ja'
          : 'en';
    if (!slow && entry.audioUrl) {
      void new Audio(entry.audioUrl).play().catch(() => {
        speakFallback(entry.displayWord, entryLang, slow);
      });
      return;
    }
    speakFallback(entry.displayWord, entryLang, slow);
  };

  const handleSaveToSrs = async (word: string) => {
    setSavingSrs(true);
    setError(null);
    try {
      await api.addDictionaryWordToSrs(token, word, language);
      setSavedWords((prev) => ({
        ...prev,
        [`${language}:${word.toLowerCase()}`]: true,
      }));
      await onWordSavedToSrs();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not save word to SRS',
      );
    } finally {
      setSavingSrs(false);
    }
  };

  const parsedIpaTokens = useMemo(() => {
    if (
      !selectedWord?.phonetic ||
      selectedWord.language === 'zh' ||
      selectedWord.language === 'ja'
    ) {
      return [];
    }
    return parseIpaTokens(selectedWord.phonetic);
  }, [selectedWord?.phonetic, selectedWord?.language]);

  const ipaConsonantsCount = useMemo(
    () => parsedIpaTokens.filter((t) => t.kind === 'consonant').length,
    [parsedIpaTokens],
  );
  const ipaVowelsCount = useMemo(
    () => parsedIpaTokens.filter((t) => t.kind === 'vowel').length,
    [parsedIpaTokens],
  );

  const isCurrentLangEmpty =
    stats !== null &&
    (language === 'zh'
      ? stats.hskCount === 0
      : language === 'ja'
        ? (stats.jlptCount ?? 0) === 0
        : stats.englishCount === 0);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <BookA className="h-6 w-6 text-blue-600" />
            {locale === 'vi'
              ? 'Kho Từ điển Đa ngôn ngữ (Anh · Trung HSK · Nhật JLPT)'
              : 'Multilingual Dictionary (English · Chinese HSK · Japanese JLPT)'}
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            {locale === 'vi'
              ? 'Tra cứu nhanh tiếng Anh (Webster), tiếng Trung (HSK 1–9) và tiếng Nhật (JLPT N5–N1) kèm nghĩa tiếng Việt, đọc mẫu, lưu SRS & luyện nói AI.'
              : 'Search English (Webster), Chinese (HSK 1–9), and Japanese (JLPT N5–N1) with Vietnamese meanings, TTS audio, SRS flashcards, and AI speaking practice.'}
          </p>
        </div>

        {stats && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-3 py-1 font-semibold text-blue-700">
              <Database className="h-3.5 w-3.5" />
              EN: {stats.englishCount.toLocaleString()}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 border border-rose-200 px-3 py-1 font-semibold text-rose-700">
              <Languages className="h-3.5 w-3.5" />
              HSK: {stats.hskCount.toLocaleString()}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 border border-violet-200 px-3 py-1 font-semibold text-violet-700">
              🇯🇵 JLPT: {(stats.jlptCount ?? 0).toLocaleString()}
            </span>
          </div>
        )}
      </div>

      {/* Language Switcher + Phonetics Mode Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleSwitchLanguage('en')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
              language === 'en'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            🇬🇧 {locale === 'vi' ? 'Tiếng Anh (Webster / 370k)' : 'English (Webster)'}
          </button>
          <button
            type="button"
            onClick={() => handleSwitchLanguage('zh')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
              language === 'zh'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            🇨🇳 {locale === 'vi' ? 'Tiếng Trung (HSK 1–9)' : 'Chinese (HSK)'}
          </button>
          <button
            type="button"
            onClick={() => handleSwitchLanguage('ja')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
              language === 'ja'
                ? 'bg-violet-600 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            🇯🇵 {locale === 'vi' ? 'Tiếng Nhật (JLPT N5–N1)' : 'Japanese (JLPT)'}
          </button>
        </div>

        <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200">
          <button
            type="button"
            onClick={() => setViewMode('search')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              viewMode === 'search'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Search className="h-3.5 w-3.5" />
            {locale === 'vi' ? 'Tra từ điển' : 'Search'}
          </button>
          <button
            type="button"
            onClick={() => setViewMode('phonetics')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              viewMode === 'phonetics'
                ? 'bg-gradient-to-r from-indigo-600 to-pink-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <AudioLines className="h-3.5 w-3.5" />
            {locale === 'vi' ? 'Bảng Phụ âm & Nguyên âm' : 'Consonants & Vowels'}
          </button>
        </div>
      </div>

      {viewMode === 'phonetics' ? (
        <PhoneticsChartPanel
          language={language}
          locale={locale}
          onLookupWord={(w) => {
            setViewMode('search');
            setQuery(w);
            void handleSelectWord(w);
          }}
          onPracticeSpeech={onPracticeSpeech}
        />
      ) : (
        <>

      {/* Empty DB guidance */}
      {isCurrentLangEmpty && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm font-bold text-amber-900">
              {language === 'zh'
                ? locale === 'vi'
                  ? 'Bộ từ vựng HSK chưa được đồng bộ vào MongoDB'
                  : 'HSK vocabulary has not been synced to MongoDB yet'
                : language === 'ja'
                  ? locale === 'vi'
                    ? 'Bộ từ vựng tiếng Nhật JLPT chưa được đồng bộ vào MongoDB'
                    : 'Japanese JLPT vocabulary has not been synced to MongoDB yet'
                  : locale === 'vi'
                    ? 'Kho từ điển tiếng Anh chưa được đồng bộ vào MongoDB'
                    : 'English dictionary has not been synced to MongoDB yet'}
            </p>
            <p className="text-xs text-amber-800">
              {locale === 'vi'
                ? 'Bạn có thể mở mục Quản trị → Kho Từ điển JSON để đồng bộ 1-chạm trực tiếp từ file web/public/.'
                : 'Open Admin Console → JSON Dictionary to run the 1-click sync from web/public/.'}
            </p>
          </div>
          {isAdmin && onOpenAdminDictionary && (
            <button
              type="button"
              onClick={onOpenAdminDictionary}
              className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2 text-xs font-bold text-white hover:bg-amber-700 transition"
            >
              <Database className="h-4 w-4" />
              {locale === 'vi' ? 'Mở đồng bộ 1-chạm' : 'Open 1-Click Sync'}
            </button>
          )}
        </div>
      )}

      {/* Search + Filters */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm space-y-3">
        <form
          onSubmit={(e) => void handleDirectLookup(e)}
          className="flex flex-col sm:flex-row gap-2.5"
        >
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                language === 'zh'
                  ? locale === 'vi'
                    ? 'Nhập chữ Hán (你好, 阿姨), Pinyin (nihao, ayi) hoặc nghĩa tiếng Anh...'
                    : 'Search Hanzi (你好), Pinyin (nihao), or English meaning...'
                  : language === 'ja'
                    ? locale === 'vi'
                      ? 'Nhập Kanji (世界), Hiragana (せかい), Romaji (sekai) hoặc nghĩa tiếng Anh...'
                      : 'Search Kanji (世界), Kana (せかい), Romaji (sekai), or English meaning...'
                    : locale === 'vi'
                      ? 'Nhập từ tiếng Anh để tìm nhanh (VD: algorithm, eloquent)...'
                      : 'Search English words (e.g., algorithm, eloquent)...'
              }
              className="w-full rounded-xl border border-slate-300 pl-10 pr-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
          </div>
          <button
            type="submit"
            disabled={!query.trim() || loadingDetail}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50 transition ${
              language === 'zh'
                ? 'bg-rose-600 hover:bg-rose-700'
                : language === 'ja'
                  ? 'bg-violet-600 hover:bg-violet-700'
                  : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            <Sparkles className="h-4 w-4" />
            {locale === 'vi' ? 'Tra chi tiết' : 'Look Up'}
          </button>
        </form>

        {/* Letter bar (EN) or Level bar (ZH / JA) */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          {language === 'en' ? (
            <>
              <div className="flex flex-wrap gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setLetter('');
                    setPage(1);
                  }}
                  className={`rounded-lg px-2 py-1 text-xs font-bold transition ${
                    letter === ''
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {locale === 'vi' ? 'Tất cả' : 'All'}
                </button>
                {ALPHABET.map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => {
                      setLetter(letter === ch.toLowerCase() ? '' : ch.toLowerCase());
                      setPage(1);
                    }}
                    className={`rounded-lg w-7 py-1 text-xs font-bold transition ${
                      letter === ch.toLowerCase()
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {ch}
                  </button>
                ))}
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasDefinitionOnly}
                  onChange={(e) => {
                    setHasDefinitionOnly(e.target.checked);
                    setPage(1);
                  }}
                />
                {locale === 'vi'
                  ? 'Chỉ hiện từ có định nghĩa'
                  : 'Defined words only'}
              </label>
            </>
          ) : (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-semibold text-slate-500 mr-1">
                {language === 'zh'
                  ? locale === 'vi'
                    ? 'Cấp độ HSK:'
                    : 'HSK Level:'
                  : locale === 'vi'
                    ? 'Cấp độ JLPT:'
                    : 'JLPT Level:'}
              </span>
              <button
                type="button"
                onClick={() => {
                  setSelectedLevel('');
                  setPage(1);
                }}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                  selectedLevel === ''
                    ? language === 'zh'
                      ? 'bg-rose-600 text-white'
                      : 'bg-violet-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {locale === 'vi' ? 'Tất cả' : 'All'}
              </button>
              {(language === 'zh' ? HSK_LEVELS : JLPT_LEVELS).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => {
                    setSelectedLevel(selectedLevel === lvl ? '' : lvl);
                    setPage(1);
                  }}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                    selectedLevel === lvl
                      ? language === 'zh'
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

        {/* Random suggested words */}
        {randomWords.length > 0 && (
          <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold text-slate-400 mr-1">
              {locale === 'vi' ? 'Gợi ý ngẫu nhiên:' : 'Discover:'}
            </span>
            {randomWords.map((w) => (
              <button
                key={w._id || w.word}
                type="button"
                onClick={() => void handleSelectWord(w.word)}
                className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition"
              >
                {w.displayWord}
                {(w.language === 'zh' || w.language === 'ja') && w.phonetic
                  ? ` (${w.phonetic})`
                  : ''}
              </button>
            ))}
            <button
              type="button"
              onClick={() => void loadRandom()}
              className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold text-blue-600 hover:bg-blue-50"
              title={locale === 'vi' ? 'Đổi gợi ý' : 'Shuffle'}
            >
              <Shuffle className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      {/* Main 2-column content */}
      <div className="grid gap-5 lg:grid-cols-[1fr_1.15fr] items-start">
        {/* Left: Paginated Word List */}
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span className="font-semibold">
              {loadingList
                ? locale === 'vi'
                  ? 'Đang tìm...'
                  : 'Searching...'
                : `${total.toLocaleString()} ${locale === 'vi' ? 'kết quả' : 'results'}`}
            </span>
            <span>
              {locale === 'vi' ? 'Trang' : 'Page'} {page} / {totalPages.toLocaleString()}
            </span>
          </div>

          {items.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-400">
              {loadingList
                ? '...'
                : locale === 'vi'
                  ? 'Không tìm thấy từ phù hợp trong kho MongoDB.'
                  : 'No matching words found in MongoDB.'}
            </div>
          ) : (
            <div className="divide-y divide-slate-100 max-h-[540px] overflow-y-auto">
              {items.map((item) => {
                const active = selectedWord?.word === item.word;
                return (
                  <button
                    key={item._id || item.word}
                    type="button"
                    onClick={() => void handleSelectWord(item.word)}
                    className={`w-full text-left px-4 py-3 transition hover:bg-slate-50 ${
                      active
                        ? language === 'zh'
                          ? 'bg-rose-50/70 border-l-4 border-l-rose-600'
                          : language === 'ja'
                            ? 'bg-violet-50/70 border-l-4 border-l-violet-600'
                            : 'bg-blue-50/70 border-l-4 border-l-blue-600'
                        : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-baseline gap-2 min-w-0">
                        <span className="font-bold text-slate-900 text-sm">
                          {item.displayWord}
                        </span>
                        {item.phonetic && (
                          <span className="text-xs text-slate-500 truncate">
                            {item.phonetic}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {item.levels && item.levels.length > 0 ? (
                          item.levels.slice(0, 2).map((lvl) => (
                            <span
                              key={lvl}
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                item.language === 'ja'
                                  ? 'bg-violet-100 text-violet-700'
                                  : 'bg-rose-100 text-rose-700'
                              }`}
                            >
                              {lvl}
                            </span>
                          ))
                        ) : (
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                              item.source === 'webster'
                                ? 'bg-blue-100 text-blue-700'
                                : item.source === 'wordlist'
                                  ? 'bg-slate-100 text-slate-600'
                                  : 'bg-emerald-100 text-emerald-700'
                            }`}
                          >
                            {item.source}
                          </span>
                        )}
                      </div>
                    </div>
                    {item.definitionVi && (
                      <p className="text-xs font-medium text-emerald-700 line-clamp-1 mt-0.5">
                        {item.definitionVi}
                      </p>
                    )}
                    {item.definition ? (
                      <p className="text-xs text-slate-500 line-clamp-2 mt-0.5">
                        {item.definition}
                      </p>
                    ) : (
                      <p className="text-[11px] italic text-slate-400 mt-0.5">
                        {locale === 'vi'
                          ? 'Bấm để tự động tra định nghĩa + IPA...'
                          : 'Click to auto-fetch definition & IPA...'}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between">
              <button
                type="button"
                disabled={page <= 1 || loadingList}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                {locale === 'vi' ? 'Trước' : 'Prev'}
              </button>
              <span className="text-xs text-slate-500 font-medium">
                {page} / {totalPages.toLocaleString()}
              </span>
              <button
                type="button"
                disabled={page >= totalPages || loadingList}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40"
              >
                {locale === 'vi' ? 'Sau' : 'Next'}
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Right: Word Detail Card */}
        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4 lg:sticky lg:top-20">
          {loadingDetail ? (
            <div className="py-16 text-center text-sm text-slate-500 flex flex-col items-center gap-2">
              <RefreshCw className="h-5 w-5 animate-spin text-blue-600" />
              {locale === 'vi'
                ? 'Đang tải chi tiết từ...'
                : 'Loading word details...'}
            </div>
          ) : !selectedWord ? (
            <div className="py-16 text-center space-y-2">
              <BookA className="h-10 w-10 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-600">
                {locale === 'vi'
                  ? 'Chọn một từ ở danh sách bên trái để xem chi tiết'
                  : 'Select any word on the left to inspect its meaning'}
              </p>
              <p className="text-xs text-slate-400">
                {language === 'zh'
                  ? locale === 'vi'
                    ? 'Hỗ trợ xem Pinyin, chữ Phồn thể, Bộ thủ, cấp độ HSK và phát âm tiếng Trung chuẩn.'
                    : 'View Pinyin, Traditional Hanzi, Radical, HSK levels, and Mandarin TTS pronunciation.'
                  : locale === 'vi'
                    ? 'Hệ thống tự động tra thêm phiên âm IPA & phát âm chuẩn MP3 rồi lưu cache vào MongoDB.'
                    : 'IPA and native MP3 audio are automatically fetched and cached in MongoDB.'}
              </p>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-2xl font-extrabold text-slate-900">
                      {selectedWord.displayWord}
                    </h3>
                    {selectedWord.traditional &&
                      selectedWord.traditional !== selectedWord.displayWord && (
                        <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-sm font-semibold text-slate-600">
                          {selectedWord.traditional}
                        </span>
                      )}
                    {selectedWord.partOfSpeech && (
                      <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700">
                        {selectedWord.partOfSpeech}
                      </span>
                    )}
                  </div>
                  {selectedWord.phonetic && (
                    <p className="text-sm font-mono text-rose-600 mt-1">
                      {selectedWord.phonetic}
                    </p>
                  )}
                  {(selectedWord.levels?.length || selectedWord.radical) && (
                    <div className="flex flex-wrap items-center gap-1.5 mt-2">
                      {selectedWord.levels?.map((lvl) => (
                        <span
                          key={lvl}
                          className="rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-700"
                        >
                          {lvl}
                        </span>
                      ))}
                      {selectedWord.radical && (
                        <span className="rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                          {locale === 'vi' ? 'Bộ thủ:' : 'Radical:'}{' '}
                          {selectedWord.radical}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => playAudio(selectedWord, false)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700 hover:bg-blue-100 transition"
                  >
                    <Volume2 className="h-4 w-4" />
                    {selectedWord.audioUrl
                      ? 'MP3'
                      : locale === 'vi'
                        ? 'Nghe'
                        : 'Listen'}
                  </button>
                  <button
                    type="button"
                    onClick={() => playAudio(selectedWord, true)}
                    className="inline-flex items-center gap-1 rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-200 transition"
                  >
                    <Gauge className="h-3.5 w-3.5 text-amber-600" /> 0.7x
                  </button>
                </div>
              </div>

              {/* Interactive Consonant & Vowel IPA Breakdown (English) */}
              {parsedIpaTokens.length > 0 &&
                (ipaConsonantsCount > 0 || ipaVowelsCount > 0) && (
                  <div className="rounded-xl bg-indigo-50/50 border border-indigo-100 p-3 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-extrabold text-indigo-900 flex items-center gap-1.5">
                        <AudioLines className="h-3.5 w-3.5 text-indigo-600" />
                        {locale === 'vi'
                          ? 'Phân tích Phụ âm & Nguyên âm (bấm từng âm để xem cách đọc)'
                          : 'Consonant & Vowel IPA Breakdown (click any sound)'}
                      </span>
                      <div className="flex items-center gap-1.5 text-[10px] font-bold">
                        <span className="rounded-full bg-indigo-100 text-indigo-800 px-2 py-0.5">
                          {ipaConsonantsCount} Phụ âm
                        </span>
                        <span className="rounded-full bg-pink-100 text-pink-800 px-2 py-0.5">
                          {ipaVowelsCount} Nguyên âm
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1">
                      {parsedIpaTokens.map((tok, idx) => {
                        if (tok.kind === 'punctuation') {
                          if (tok.text === '/' || tok.text === '[' || tok.text === ']') {
                            return null;
                          }
                          return (
                            <span
                              key={idx}
                              className="text-xs font-mono text-slate-400 px-0.5"
                            >
                              {tok.text}
                            </span>
                          );
                        }
                        if (tok.kind === 'stress') {
                          return (
                            <span
                              key={idx}
                              title={
                                tok.text === 'ˈ'
                                  ? 'Trọng âm chính (nhấn mạnh âm tiết sau)'
                                  : 'Trọng âm phụ'
                              }
                              className="text-xs font-black text-amber-600 px-0.5"
                            >
                              {tok.text}
                            </span>
                          );
                        }
                        const active =
                          selectedIpaPhoneme?.symbol === tok.phoneme?.symbol;
                        const isCons = tok.kind === 'consonant';
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              if (!tok.phoneme) return;
                              setSelectedIpaPhoneme(
                                active ? null : tok.phoneme,
                              );
                              if (!active && tok.phoneme.examples[0]?.word) {
                                speakFallback(
                                  tok.phoneme.examples[0].word,
                                  'en',
                                  true,
                                );
                              }
                            }}
                            title={tok.phoneme?.nameVi}
                            className={`rounded-lg px-2 py-1 text-xs font-mono font-extrabold border transition ${
                              isCons
                                ? active
                                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                                  : 'bg-white text-indigo-800 border-indigo-200 hover:bg-indigo-100'
                                : active
                                  ? 'bg-pink-600 text-white border-pink-600 shadow-sm'
                                  : 'bg-white text-pink-700 border-pink-200 hover:bg-pink-100'
                            }`}
                          >
                            {tok.text}
                          </button>
                        );
                      })}
                    </div>

                    {selectedIpaPhoneme && (
                      <div className="rounded-xl bg-white border border-indigo-200/80 p-3 space-y-1.5 shadow-sm">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span
                              className={`rounded-lg px-2 py-0.5 text-sm font-black font-mono ${
                                isConsonantCategory(selectedIpaPhoneme.category)
                                  ? 'bg-indigo-100 text-indigo-800'
                                  : 'bg-pink-100 text-pink-800'
                              }`}
                            >
                              /{selectedIpaPhoneme.symbol}/
                            </span>
                            <span className="text-xs font-extrabold text-slate-900">
                              {selectedIpaPhoneme.nameVi}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setViewMode('phonetics')}
                            className="text-[11px] font-bold text-indigo-600 hover:underline shrink-0"
                          >
                            Mở bảng 44 âm →
                          </button>
                        </div>
                        <p className="text-xs text-slate-700 leading-relaxed">
                          👄 {selectedIpaPhoneme.mouthTipVi}
                        </p>
                        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                          <span className="text-[11px] font-semibold text-slate-500">
                            Ví dụ:
                          </span>
                          {selectedIpaPhoneme.examples.map((ex) => (
                            <button
                              key={ex.word}
                              type="button"
                              onClick={() => speakFallback(ex.word, 'en', true)}
                              className="inline-flex items-center gap-1 rounded-full bg-slate-100 hover:bg-indigo-100 px-2 py-0.5 text-[11px] font-bold text-slate-800"
                            >
                              <Volume2 className="h-3 w-3 text-indigo-600" />
                              {ex.word} ({ex.ipa})
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

              {/* Vietnamese Meaning Box */}
              <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-emerald-700">
                    🇻🇳 {locale === 'vi' ? 'Nghĩa tiếng Việt' : 'Vietnamese Meaning'}
                  </p>
                  <button
                    type="button"
                    disabled={translatingVi}
                    onClick={() => void handleRetranslateVi(selectedWord.word)}
                    className="inline-flex items-center gap-1 rounded-lg bg-white border border-emerald-200 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-50 disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`h-3 w-3 ${translatingVi ? 'animate-spin' : ''}`}
                    />
                    {translatingVi
                      ? locale === 'vi'
                        ? 'Đang dịch...'
                        : 'Translating...'
                      : selectedWord.definitionVi
                        ? locale === 'vi'
                          ? 'Dịch lại'
                          : 'Retranslate'
                        : locale === 'vi'
                          ? 'Dịch sang tiếng Việt'
                          : 'Translate to VI'}
                  </button>
                </div>
                <p className="text-sm font-semibold text-emerald-950 leading-relaxed whitespace-pre-line">
                  {selectedWord.definitionVi ||
                    (locale === 'vi'
                      ? 'Chưa có bản dịch tiếng Việt. Bấm "Dịch sang tiếng Việt" ở góc phải.'
                      : 'No Vietnamese translation yet. Click "Translate to VI".')}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-100 p-4 space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                  {selectedWord.language === 'zh'
                    ? locale === 'vi'
                      ? 'Định nghĩa gốc tiếng Anh (HSK)'
                      : 'Original English Meaning (HSK)'
                    : selectedWord.language === 'ja'
                      ? locale === 'vi'
                        ? 'Định nghĩa gốc tiếng Anh (JLPT)'
                        : 'Original English Meaning (JLPT)'
                      : locale === 'vi'
                        ? 'Định nghĩa gốc (Anh - Anh)'
                        : 'Original Definition (EN-EN)'}
                </p>
                <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-line">
                  {selectedWord.definition ||
                    (locale === 'vi'
                      ? 'Chưa có định nghĩa chi tiết cho từ này.'
                      : 'No definition available for this word.')}
                </p>
              </div>

              {selectedWord.exampleSentence && (
                <div className="rounded-xl bg-blue-50/50 border border-blue-100 p-4 space-y-1">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-blue-600">
                    {locale === 'vi' ? 'Ví dụ' : 'Example'}
                  </p>
                  <p className="text-sm italic text-slate-700">
                    &ldquo;
                    <ClickableText
                      text={selectedWord.exampleSentence}
                      language={selectedWord.language || language}
                      contextSentence={selectedWord.exampleSentence}
                      wordClassName="underline decoration-dotted decoration-blue-300 underline-offset-4 hover:decoration-pink-500"
                    />
                    &rdquo;
                  </p>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  disabled={
                    savingSrs ||
                    savedWords[`${language}:${selectedWord.word}`]
                  }
                  onClick={() => void handleSaveToSrs(selectedWord.word)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                    savedWords[`${language}:${selectedWord.word}`]
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50'
                  }`}
                >
                  {savedWords[`${language}:${selectedWord.word}`] ? (
                    <>
                      <Check className="h-4 w-4" />
                      {locale === 'vi' ? 'Đã thêm vào SRS' : 'Added to SRS'}
                    </>
                  ) : (
                    <>
                      <BookmarkPlus className="h-4 w-4" />
                      {savingSrs
                        ? '...'
                        : locale === 'vi'
                          ? 'Lưu vào thẻ SRS'
                          : 'Save to SRS'}
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onPracticeSpeech(
                      selectedWord.exampleSentence || selectedWord.displayWord,
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
                >
                  <Mic className="h-4 w-4 text-blue-600" />
                  {locale === 'vi' ? 'Luyện phát âm AI' : 'Practice Speaking'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
        </>
      )}
    </div>
  );
}
