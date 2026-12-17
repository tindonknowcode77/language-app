'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookmarkCheck,
  BookmarkPlus,
  CheckCircle2,
  Lightbulb,
  Loader2,
  MessageSquareQuote,
  Mic,
  MicOff,
  Search,
  Send,
  Sparkles,
  Volume2,
  Wand2,
} from 'lucide-react';
import { ClickableText } from '@/components/WordLookupProvider';
import { api } from '@/lib/api';
import type {
  Locale,
  PatternCategory,
  PatternCategoryMeta,
  PatternPracticeResult,
  PatternTone,
  RoleplayLanguage,
  SentencePatternItem,
} from '@/lib/types';

interface SentencePatternsViewProps {
  locale: Locale;
  token: string;
  onWordSavedToSrs: () => Promise<void> | void;
  onXpUpdated: () => Promise<void> | void;
  onPracticeSpeech: (phrase: string) => void;
}

function getSpeechLang(lang: RoleplayLanguage): string {
  if (lang === 'zh') return 'zh-CN';
  if (lang === 'ja') return 'ja-JP';
  return 'en-US';
}

function getToneMeta(
  tone: PatternTone,
  locale: Locale,
): { label: string; className: string } {
  switch (tone) {
    case 'polite':
      return {
        label: locale === 'vi' ? '💼 Lịch sự' : '💼 Polite',
        className: 'bg-blue-50 text-blue-700 border-blue-200',
      };
    case 'casual':
      return {
        label: locale === 'vi' ? '🌿 Thân mật' : '🌿 Casual',
        className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      };
    default:
      return {
        label: locale === 'vi' ? '🔥 Chuẩn bản xứ' : '🔥 Native',
        className: 'bg-pink-50 text-pink-700 border-pink-200',
      };
  }
}

function renderHighlightedPattern(
  pattern: string,
  language: RoleplayLanguage,
): React.ReactNode {
  const parts = pattern.split(/(\[[^\]]+\])/g);
  return parts.map((part, idx) =>
    part.startsWith('[') && part.endsWith(']') ? (
      <span
        key={idx}
        className="inline-block rounded-lg bg-pink-100/90 text-pink-800 px-1.5 py-0.5 mx-0.5 font-extrabold"
      >
        <ClickableText
          text={part}
          language={language}
          contextSentence={pattern}
          wordClassName="underline decoration-dotted decoration-pink-400/80 underline-offset-4 hover:bg-pink-200/90 hover:text-pink-950"
        />
      </span>
    ) : (
      <ClickableText
        key={idx}
        text={part}
        language={language}
        contextSentence={pattern}
        wordClassName="underline decoration-dotted decoration-slate-300 underline-offset-4 hover:decoration-pink-500"
      />
    ),
  );
}

export function SentencePatternsView({
  locale,
  token,
  onWordSavedToSrs,
  onXpUpdated,
  onPracticeSpeech,
}: SentencePatternsViewProps) {
  const [languageFilter, setLanguageFilter] = useState<'all' | RoleplayLanguage>(
    'en',
  );
  const [categoryFilter, setCategoryFilter] = useState<'all' | PatternCategory>(
    'all',
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState<PatternCategoryMeta[]>([]);
  const [patterns, setPatterns] = useState<SentencePatternItem[]>([]);
  const [customPatterns, setCustomPatterns] = useState<SentencePatternItem[]>(
    [],
  );
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Custom AI pattern generator
  const [customTopic, setCustomTopic] = useState('');
  const [customLang, setCustomLang] = useState<RoleplayLanguage>('en');
  const [generatingCustom, setGeneratingCustom] = useState(false);
  const [customError, setCustomError] = useState<string | null>(null);

  // Active interactive speaking drill per pattern
  const [activePracticeId, setActivePracticeId] = useState<string | null>(null);
  const [showHintId, setShowHintId] = useState<Record<string, boolean>>({});
  const [textInputs, setTextInputs] = useState<Record<string, string>>({});
  const [isRecording, setIsRecording] = useState(false);
  const [recordingPatternId, setRecordingPatternId] = useState<string | null>(
    null,
  );
  const [evaluatingId, setEvaluatingId] = useState<string | null>(null);
  const [practiceResults, setPracticeResults] = useState<
    Record<string, PatternPracticeResult>
  >({});
  const [practiceError, setPracticeError] = useState<string | null>(null);

  // SRS save state
  const [savedKeys, setSavedKeys] = useState<Record<string, boolean>>({});
  const [savingKey, setSavingKey] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const fetchPatterns = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await api.listSentencePatterns({
        language: languageFilter === 'all' ? undefined : languageFilter,
        category: categoryFilter === 'all' ? undefined : categoryFilter,
      });
      setCategories(res.categories);
      setPatterns(res.patterns);
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : locale === 'vi'
            ? 'Không tải được thư viện mẫu câu.'
            : 'Failed to load sentence patterns.',
      );
    } finally {
      setLoading(false);
    }
  }, [categoryFilter, languageFilter, locale]);

  useEffect(() => {
    void fetchPatterns();
  }, [fetchPatterns]);

  // Cleanup microphone on unmount
  useEffect(() => {
    return () => {
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const displayedPatterns = useMemo(() => {
    const merged = [
      ...customPatterns.filter(
        (p) => languageFilter === 'all' || p.language === languageFilter,
      ),
      ...patterns,
    ];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return merged;
    return merged.filter(
      (p) =>
        p.pattern.toLowerCase().includes(q) ||
        p.meaningVi.toLowerCase().includes(q) ||
        p.whenToUseVi.toLowerCase().includes(q) ||
        p.examples.some(
          (e) =>
            e.sentence.toLowerCase().includes(q) ||
            e.translationVi.toLowerCase().includes(q),
        ),
    );
  }, [customPatterns, languageFilter, patterns, searchQuery]);

  const speak = (text: string, lang: RoleplayLanguage, rate = 0.94) => {
    if (
      !text ||
      typeof window === 'undefined' ||
      !('speechSynthesis' in window)
    ) {
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = getSpeechLang(lang);
    u.rate = rate;
    window.speechSynthesis.speak(u);
  };

  const handleSaveToSrs = async (payload: {
    phrase: string;
    phonetic?: string;
    translationVi: string;
    usageNoteVi?: string;
    patternId?: string;
  }) => {
    const key = payload.phrase.trim().toLowerCase();
    if (!key || savingKey) return;
    setSavingKey(key);
    try {
      await api.saveRoleplayPhraseToSrs(token, {
        phrase: payload.phrase.trim(),
        phonetic: payload.phonetic,
        translationVi: payload.translationVi.trim() || payload.phrase.trim(),
        usageNoteVi: payload.usageNoteVi,
        scenarioId: payload.patternId || 'sentence-patterns',
      });
      setSavedKeys((prev) => ({ ...prev, [key]: true }));
      await onWordSavedToSrs();
    } catch {
      // ignore transient error
    } finally {
      setSavingKey(null);
    }
  };

  const submitPatternPractice = async (
    item: SentencePatternItem,
    payload: { userText?: string; audioBase64?: string; mimeType?: string },
  ) => {
    setEvaluatingId(item.id);
    setPracticeError(null);
    try {
      const res = await api.practiceSentencePattern(token, {
        pattern: item.pattern,
        meaningVi: item.meaningVi,
        applyPromptVi: item.applyPromptVi,
        language: item.language,
        feedbackLanguage: locale,
        ...payload,
      });
      setPracticeResults((prev) => ({ ...prev, [item.id]: res }));
      if (res.xpEarned > 0) {
        void onXpUpdated();
      }
      if (res.naturalReaction) {
        speak(res.naturalReaction, item.language, 0.96);
      }
    } catch (err) {
      setPracticeError(
        err instanceof Error
          ? err.message
          : locale === 'vi'
            ? 'Không chấm được câu vừa nói.'
            : 'Failed to evaluate your sentence.',
      );
    } finally {
      setEvaluatingId(null);
    }
  };

  const handleToggleMicRecord = async (item: SentencePatternItem) => {
    if (isRecording) {
      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state !== 'inactive'
      ) {
        mediaRecorderRef.current.stop();
      }
      setIsRecording(false);
      setRecordingPatternId(null);
      return;
    }

    setPracticeError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      audioChunksRef.current = [];

      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : '';
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        mediaStreamRef.current = null;
        const blob = new Blob(audioChunksRef.current, {
          type: recorder.mimeType || 'audio/webm',
        });
        if (blob.size < 400) return;
        const reader = new FileReader();
        reader.onloadend = () => {
          const b64 = String(reader.result || '');
          void submitPatternPractice(item, {
            audioBase64: b64,
            mimeType: blob.type || 'audio/webm',
          });
        };
        reader.readAsDataURL(blob);
      };

      recorder.start();
      setIsRecording(true);
      setRecordingPatternId(item.id);
    } catch {
      setPracticeError(
        locale === 'vi'
          ? 'Không mở được micro. Bạn có thể cấp quyền mic hoặc gõ câu ở ô bên cạnh để AI chấm nhé!'
          : 'Microphone unavailable. You can type your sentence below instead.',
      );
    }
  };

  const handleGenerateCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    const topic = customTopic.trim();
    if (!topic || generatingCustom) return;
    setGeneratingCustom(true);
    setCustomError(null);
    try {
      const res = await api.generateCustomSentencePatterns(token, {
        topic,
        language: customLang,
      });
      if (res.patterns.length > 0) {
        setCustomPatterns((prev) => [...res.patterns, ...prev]);
        setLanguageFilter(customLang);
        setCategoryFilter('all');
        setActivePracticeId(res.patterns[0].id);
        setCustomTopic('');
      }
    } catch (err) {
      setCustomError(
        err instanceof Error
          ? err.message
          : locale === 'vi'
            ? 'Không tạo được mẫu câu lúc này.'
            : 'Failed to generate custom patterns.',
      );
    } finally {
      setGeneratingCustom(false);
    }
  };

  const practicedCount = Object.keys(practiceResults).length;

  return (
    <div className="space-y-5">
      {/* Top Hero + AI Custom Pattern Generator */}
      <div className="rounded-3xl bg-white border border-slate-200 shadow-sm p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-pink-500 to-indigo-600 text-white flex items-center justify-center shadow-sm">
              <MessageSquareQuote className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                {locale === 'vi'
                  ? 'Các loại câu & Công thức áp dụng nói ngay'
                  : 'Real-Life Sentence Patterns & Speak Practice'}
              </h2>
              <p className="text-xs text-slate-500">
                {locale === 'vi'
                  ? 'Học 1 khung câu — lắp ghép nói được hàng chục tình huống thật · 👆 Bấm vào bất kỳ từ nào để hiện dịch & phát âm ngay'
                  : 'Learn 1 reusable pattern — click any word for instant translation & pronunciation'}
              </p>
            </div>
          </div>

          {practicedCount > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-extrabold text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {locale === 'vi'
                ? `Đã thực hành ${practicedCount} mẫu (+${practicedCount * 10} XP)`
                : `Practiced ${practicedCount} (+${practicedCount * 10} XP)`}
            </span>
          )}
        </div>

        {/* Custom AI Pattern Generator */}
        <form
          onSubmit={(e) => void handleGenerateCustom(e)}
          className="rounded-2xl bg-gradient-to-r from-pink-50/80 via-indigo-50/70 to-sky-50/70 border border-indigo-100 p-3.5 flex flex-col sm:flex-row gap-2"
        >
          <div className="flex-1 relative">
            <Wand2 className="h-4 w-4 text-pink-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
              placeholder={
                locale === 'vi'
                  ? 'Tự tạo mẫu câu cho tình huống của bạn (VD: xin dời deadline, đi khám bệnh, tán gẫu bạn bè...)'
                  : 'Generate patterns for your exact situation (e.g., rescheduling a meeting, ordering street food...)'
              }
              className="w-full rounded-xl border border-white bg-white/95 pl-9 pr-3 py-2 text-xs sm:text-sm text-slate-800 focus:border-pink-400 focus:outline-none shadow-sm"
            />
          </div>
          <select
            value={customLang}
            onChange={(e) => setCustomLang(e.target.value as RoleplayLanguage)}
            className="rounded-xl border border-white bg-white/95 px-3 py-2 text-xs font-bold text-slate-700 shadow-sm"
          >
            <option value="en">🇺🇸 Tiếng Anh</option>
            <option value="zh">🇨🇳 Tiếng Trung</option>
            <option value="ja">🇯🇵 Tiếng Nhật</option>
          </select>
          <button
            type="submit"
            disabled={generatingCustom || !customTopic.trim()}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-pink-600 to-indigo-600 hover:from-pink-700 hover:to-indigo-700 disabled:opacity-50 text-white px-4 py-2 text-xs font-extrabold shadow-sm transition shrink-0"
          >
            {generatingCustom ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" />
            )}
            {locale === 'vi' ? 'Tạo 4 mẫu câu AI' : 'Generate 4 Patterns'}
          </button>
        </form>

        {customError && (
          <p className="text-xs font-semibold text-rose-600">{customError}</p>
        )}

        {/* Language + Search + Category Filter Pills */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { key: 'en', label: '🇺🇸 Tiếng Anh' },
                { key: 'zh', label: '🇨🇳 Tiếng Trung' },
                { key: 'ja', label: '🇯🇵 Tiếng Nhật' },
                { key: 'all', label: '🌐 Tất cả' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => {
                  setLanguageFilter(opt.key);
                  if (opt.key !== 'all') setCustomLang(opt.key);
                }}
                className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                  languageFilter === opt.key
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                locale === 'vi'
                  ? 'Tìm loại câu (nhờ vả, từ chối...)'
                  : 'Search patterns...'
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-8 pr-3 py-1.5 text-xs text-slate-800 focus:bg-white focus:border-pink-400 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            className={`rounded-full px-3 py-1 text-xs font-bold transition ${
              categoryFilter === 'all'
                ? 'bg-pink-600 text-white shadow-sm'
                : 'bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100'
            }`}
          >
            ✨ {locale === 'vi' ? 'Tất cả loại câu' : 'All Categories'}
          </button>
          {categories.map((cat) => (
            <button
              key={cat.key}
              type="button"
              title={cat.descVi}
              onClick={() => setCategoryFilter(cat.key)}
              className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                categoryFilter === cat.key
                  ? 'bg-pink-600 text-white shadow-sm'
                  : 'bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {cat.emoji} {locale === 'vi' ? cat.labelVi : cat.labelEn}
            </button>
          ))}
        </div>
      </div>

      {/* Pattern Cards */}
      {loadError && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 text-xs font-semibold text-rose-700">
          {loadError}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-pulse">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-56 rounded-3xl bg-white border border-slate-200"
            />
          ))}
        </div>
      ) : displayedPatterns.length === 0 ? (
        <div className="rounded-3xl bg-white border border-slate-200 p-10 text-center space-y-2">
          <p className="text-sm font-bold text-slate-700">
            {locale === 'vi'
              ? 'Chưa có mẫu câu sẵn khớp bộ lọc này.'
              : 'No built-in patterns match this filter.'}
          </p>
          <p className="text-xs text-slate-500">
            {locale === 'vi'
              ? 'Hãy gõ chủ đề bạn muốn vào ô "Tự tạo mẫu câu AI" ở trên để tạo ngay 4 mẫu câu thực chiến nhé!'
              : 'Type any topic into the AI generator above to create 4 custom patterns!'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {displayedPatterns.map((item) => {
            const toneMeta = getToneMeta(item.tone, locale);
            const isPracticeOpen = activePracticeId === item.id;
            const result = practiceResults[item.id];
            const isRecordingThis =
              isRecording && recordingPatternId === item.id;
            const isEvaluatingThis = evaluatingId === item.id;
            const patternKey = item.pattern.trim().toLowerCase();
            const isPatternSaved = Boolean(savedKeys[patternKey]);

            return (
              <div
                key={item.id}
                className={`rounded-3xl bg-white border shadow-sm transition overflow-hidden flex flex-col justify-between ${
                  result?.usedPatternCorrectly
                    ? 'border-emerald-300'
                    : isPracticeOpen
                      ? 'border-pink-300 shadow-md'
                      : 'border-slate-200 hover:border-indigo-200'
                }`}
              >
                <div className="p-5 space-y-3.5">
                  {/* Top Badges */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                        {item.language === 'zh'
                          ? '🇨🇳 Trung'
                          : item.language === 'ja'
                            ? '🇯🇵 Nhật'
                            : '🇺🇸 Anh'}
                      </span>
                      <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700">
                        {item.level}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${toneMeta.className}`}
                      >
                        {toneMeta.label}
                      </span>
                      {result?.usedPatternCorrectly && (
                        <span className="rounded-full bg-emerald-100 text-emerald-800 px-2 py-0.5 text-[10px] font-extrabold">
                          ✅ Đã nói tốt
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={isPatternSaved || savingKey === patternKey}
                      onClick={() =>
                        void handleSaveToSrs({
                          phrase: item.pattern,
                          phonetic: item.patternPhonetic,
                          translationVi: item.meaningVi,
                          usageNoteVi: item.whenToUseVi,
                          patternId: item.id,
                        })
                      }
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                        isPatternSaved
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                      }`}
                    >
                      {isPatternSaved ? (
                        <BookmarkCheck className="h-3.5 w-3.5" />
                      ) : (
                        <BookmarkPlus className="h-3.5 w-3.5" />
                      )}
                      {isPatternSaved ? 'SRS ✓' : '+ SRS'}
                    </button>
                  </div>

                  {/* Pattern Formula */}
                  <div className="space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base sm:text-lg font-extrabold text-slate-900 leading-snug">
                        {renderHighlightedPattern(item.pattern, item.language)}
                      </h3>
                      <button
                        type="button"
                        onClick={() =>
                          speak(
                            item.pattern.replace(/\[[^\]]+\]/g, ' '),
                            item.language,
                            0.92,
                          )
                        }
                        title={locale === 'vi' ? 'Nghe mẫu câu' : 'Listen to pattern'}
                        className="shrink-0 mt-0.5 rounded-lg bg-slate-100 hover:bg-indigo-50 text-indigo-600 p-1.5 transition"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    {item.patternPhonetic && (
                      <p className="text-xs font-mono text-indigo-600">
                        {item.patternPhonetic}
                      </p>
                    )}
                    <p className="text-sm font-bold text-pink-700">
                      🇻🇳 {item.meaningVi}
                    </p>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      💡 {item.whenToUseVi}
                    </p>
                  </div>

                  {/* Real-Life Examples */}
                  <div className="space-y-2">
                    {item.examples.map((ex, idx) => (
                      <div
                        key={idx}
                        className="rounded-2xl bg-slate-50/90 border border-slate-200/70 px-3.5 py-2.5 space-y-1"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
                            <ClickableText
                              text={ex.sentence}
                              language={item.language}
                              contextSentence={ex.sentence}
                              wordClassName="underline decoration-dotted decoration-slate-300 underline-offset-4 hover:decoration-pink-500"
                            />
                          </p>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                speak(ex.sentence, item.language, 0.96)
                              }
                              title="Nghe 1x"
                              className="rounded-lg bg-white border border-slate-200 hover:bg-indigo-50 text-indigo-600 px-2 py-1 text-[10px] font-bold inline-flex items-center gap-0.5"
                            >
                              <Volume2 className="h-3 w-3" />
                              1x
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                speak(ex.sentence, item.language, 0.72)
                              }
                              title="Nghe chậm 0.7x"
                              className="rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-600 px-1.5 py-1 text-[10px] font-bold"
                            >
                              0.7x
                            </button>
                          </div>
                        </div>
                        {ex.phonetic && (
                          <p className="text-[11px] font-mono text-indigo-500">
                            {ex.phonetic}
                          </p>
                        )}
                        <p className="text-xs text-slate-600">
                          {ex.translationVi}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Action Footer + Interactive Apply-to-Speak Box */}
                <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-3.5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setActivePracticeId(isPracticeOpen ? null : item.id)
                      }
                      className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold transition shadow-sm ${
                        isPracticeOpen
                          ? 'bg-slate-900 text-white'
                          : 'bg-gradient-to-r from-pink-600 to-indigo-600 hover:from-pink-700 hover:to-indigo-700 text-white'
                      }`}
                    >
                      <Mic className="h-3.5 w-3.5" />
                      {isPracticeOpen
                        ? locale === 'vi'
                          ? 'Thu gọn khung tập nói'
                          : 'Hide Practice'
                        : locale === 'vi'
                          ? '🎯 Áp dụng nói câu của bạn ngay'
                          : '🎯 Apply & Speak Now'}
                    </button>

                    {item.examples[0] && (
                      <button
                        type="button"
                        onClick={() =>
                          onPracticeSpeech(item.examples[0].sentence)
                        }
                        className="inline-flex items-center gap-1 rounded-full bg-white border border-slate-200 hover:bg-pink-50 hover:text-pink-700 px-3 py-1.5 text-[11px] font-bold text-slate-600 transition"
                      >
                        🎭 {locale === 'vi' ? 'Đưa vào Roleplay' : 'Use in Roleplay'}
                      </button>
                    )}
                  </div>

                  {/* Interactive Speaking Drill */}
                  {isPracticeOpen && (
                    <div className="rounded-2xl bg-white border border-pink-200/80 p-4 space-y-3 shadow-sm">
                      <div className="space-y-1">
                        <p className="text-[11px] font-extrabold uppercase tracking-wide text-pink-600">
                          🎯{' '}
                          {locale === 'vi'
                            ? 'Tình huống áp dụng thực tế'
                            : 'Real-Life Speaking Task'}
                        </p>
                        <p className="text-xs sm:text-sm font-semibold text-slate-800 leading-relaxed">
                          {item.applyPromptVi}
                        </p>
                        {item.applyHint && (
                          <div>
                            <button
                              type="button"
                              onClick={() =>
                                setShowHintId((prev) => ({
                                  ...prev,
                                  [item.id]: !prev[item.id],
                                }))
                              }
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 hover:underline mt-0.5"
                            >
                              <Lightbulb className="h-3 w-3" />
                              {showHintId[item.id]
                                ? locale === 'vi'
                                  ? 'Ẩn gợi ý'
                                  : 'Hide hint'
                                : locale === 'vi'
                                  ? 'Bí ý? Xem câu mẫu gợi ý'
                                  : 'Need a hint?'}
                            </button>
                            {showHintId[item.id] && (
                              <div className="mt-1 rounded-xl bg-amber-50 border border-amber-200 px-3 py-1.5 flex items-center justify-between gap-2">
                                <p className="text-xs font-semibold text-amber-950">
                                  💬{' '}
                                  <ClickableText
                                    text={item.applyHint}
                                    language={item.language}
                                    contextSentence={item.applyHint}
                                    wordClassName="underline decoration-dotted decoration-amber-400 underline-offset-4 hover:decoration-pink-500"
                                  />
                                </p>
                                <button
                                  type="button"
                                  onClick={() =>
                                    speak(item.applyHint || '', item.language, 0.92)
                                  }
                                  title={locale === 'vi' ? 'Nghe câu gợi ý' : 'Listen'}
                                  className="shrink-0 text-amber-700 hover:text-amber-950 p-1"
                                >
                                  <Volume2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Mic + Quick Text Input */}
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                        <button
                          type="button"
                          disabled={isEvaluatingThis}
                          onClick={() => void handleToggleMicRecord(item)}
                          className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold shadow-sm transition shrink-0 ${
                            isRecordingThis
                              ? 'bg-rose-600 hover:bg-rose-700 text-white animate-pulse'
                              : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                          }`}
                        >
                          {isRecordingThis ? (
                            <>
                              <MicOff className="h-4 w-4" />
                              {locale === 'vi' ? 'Dừng & Chấm điểm' : 'Stop & Check'}
                            </>
                          ) : (
                            <>
                              <Mic className="h-4 w-4" />
                              {locale === 'vi' ? 'Bấm Mic nói thử' : 'Speak with Mic'}
                            </>
                          )}
                        </button>

                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            const txt = (textInputs[item.id] || '').trim();
                            if (!txt || isEvaluatingThis) return;
                            void submitPatternPractice(item, { userText: txt });
                          }}
                          className="flex-1 flex items-center gap-1.5"
                        >
                          <input
                            type="text"
                            value={textInputs[item.id] || ''}
                            onChange={(e) =>
                              setTextInputs((prev) => ({
                                ...prev,
                                [item.id]: e.target.value,
                              }))
                            }
                            placeholder={
                              locale === 'vi'
                                ? 'Hoặc gõ câu bạn tự đặt vào đây...'
                                : 'Or type your sentence here...'
                            }
                            className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:bg-white focus:border-indigo-400 focus:outline-none"
                          />
                          <button
                            type="submit"
                            disabled={
                              isEvaluatingThis ||
                              !(textInputs[item.id] || '').trim()
                            }
                            className="rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white p-2.5 transition"
                          >
                            {isEvaluatingThis ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Send className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </form>
                      </div>

                      {isEvaluatingThis && (
                        <p className="text-xs font-semibold text-indigo-600 flex items-center gap-1.5">
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          {locale === 'vi'
                            ? 'AI đang nghe & chấm cách bạn áp dụng mẫu câu...'
                            : 'AI is checking your pronunciation & usage...'}
                        </p>
                      )}

                      {practiceError && (
                        <p className="text-xs font-semibold text-rose-600">
                          {practiceError}
                        </p>
                      )}

                      {/* AI Practice Evaluation Result */}
                      {result && (
                        <div className="rounded-2xl bg-gradient-to-br from-emerald-50/70 via-white to-indigo-50/70 border border-emerald-200 p-3.5 space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-extrabold">
                              <span
                                className={`rounded-full px-2.5 py-0.5 ${
                                  result.usedPatternCorrectly
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-amber-100 text-amber-800'
                                }`}
                              >
                                {result.usedPatternCorrectly
                                  ? '✅ Dùng đúng mẫu câu!'
                                  : '⚠️ Gần đúng mẫu câu'}
                              </span>
                              <span className="rounded-full bg-blue-100 text-blue-800 px-2.5 py-0.5">
                                🎤 Phát âm: {result.pronunciationScore}%
                              </span>
                              <span className="rounded-full bg-pink-100 text-pink-800 px-2.5 py-0.5">
                                ✨ Tự nhiên: {result.naturalnessScore}%
                              </span>
                            </div>
                            <span className="text-[11px] font-extrabold text-emerald-700">
                              +{result.xpEarned} XP
                            </span>
                          </div>

                          <p className="text-xs text-slate-600">
                            <span className="font-bold text-slate-800">
                              Bạn nói:{' '}
                            </span>
                            “
                            <ClickableText
                              text={result.userTranscript}
                              language={item.language}
                              contextSentence={result.userTranscript}
                              wordClassName="underline decoration-dotted decoration-slate-300 underline-offset-4 hover:decoration-pink-500"
                            />
                            ”
                          </p>

                          {result.nativeAlternative && (
                            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 space-y-0.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[10px] font-extrabold uppercase text-emerald-800">
                                  ✨ Cách nói chuẩn bản xứ hơn
                                </span>
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      speak(
                                        result.nativeAlternative,
                                        item.language,
                                      )
                                    }
                                    className="rounded-full bg-white border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-700 inline-flex items-center gap-0.5"
                                  >
                                    <Volume2 className="h-3 w-3" /> Nghe
                                  </button>
                                  <button
                                    type="button"
                                    disabled={Boolean(
                                      savedKeys[
                                        result.nativeAlternative
                                          .trim()
                                          .toLowerCase()
                                      ],
                                    )}
                                    onClick={() =>
                                      void handleSaveToSrs({
                                        phrase: result.nativeAlternative,
                                        phonetic: result.nativePhonetic,
                                        translationVi: result.feedback,
                                        usageNoteVi: item.pattern,
                                        patternId: item.id,
                                      })
                                    }
                                    className="rounded-full bg-indigo-600 text-white px-2 py-0.5 text-[10px] font-bold disabled:bg-emerald-600"
                                  >
                                    {savedKeys[
                                      result.nativeAlternative
                                        .trim()
                                        .toLowerCase()
                                    ]
                                      ? 'SRS ✓'
                                      : '+ SRS'}
                                  </button>
                                </div>
                              </div>
                              <p className="text-xs sm:text-sm font-extrabold text-emerald-950">
                                <ClickableText
                                  text={result.nativeAlternative}
                                  language={item.language}
                                  contextSentence={result.nativeAlternative}
                                  wordClassName="underline decoration-dotted decoration-emerald-400 underline-offset-4 hover:decoration-pink-500"
                                />
                              </p>
                              {result.nativePhonetic && (
                                <p className="text-[11px] font-mono text-emerald-700">
                                  {result.nativePhonetic}
                                </p>
                              )}
                            </div>
                          )}

                          {result.feedback && (
                            <p className="text-xs text-slate-700 leading-relaxed">
                              🐷 {result.feedback}
                            </p>
                          )}

                          {result.naturalReaction && (
                            <div className="rounded-xl bg-indigo-50/80 border border-indigo-200/80 px-3 py-2 space-y-0.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[10px] font-extrabold uppercase text-indigo-700">
                                  💬 Phản ứng tự nhiên ngoài đời
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    speak(result.naturalReaction, item.language)
                                  }
                                  className="text-indigo-700 hover:text-indigo-900"
                                >
                                  <Volume2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                              <p className="text-xs font-bold text-slate-900">
                                <ClickableText
                                  text={result.naturalReaction}
                                  language={item.language}
                                  contextSentence={result.naturalReaction}
                                  wordClassName="underline decoration-dotted decoration-indigo-300 underline-offset-4 hover:decoration-pink-500"
                                />
                              </p>
                              {result.naturalReactionVi && (
                                <p className="text-[11px] text-slate-600">
                                  🇻🇳 {result.naturalReactionVi}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
