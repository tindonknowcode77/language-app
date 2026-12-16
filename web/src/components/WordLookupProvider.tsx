'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  BookmarkCheck,
  BookmarkPlus,
  Loader2,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { api } from '@/lib/api';
import type {
  DictionaryLanguage,
  Locale,
  QuickWordLookupResult,
} from '@/lib/types';

interface LookupAnchor {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

interface WordLookupContextValue {
  openLookup: (params: {
    word: string;
    contextSentence?: string;
    language?: DictionaryLanguage;
    anchor: LookupAnchor;
  }) => void;
  closeLookup: () => void;
}

const WordLookupContext = createContext<WordLookupContextValue | null>(null);

interface WordLookupProviderProps {
  locale: Locale;
  token?: string;
  onWordSavedToSrs?: () => Promise<void> | void;
  children: React.ReactNode;
}

function getSpeechLang(lang: DictionaryLanguage): string {
  if (lang === 'zh') return 'zh-CN';
  if (lang === 'ja') return 'ja-JP';
  return 'en-US';
}

export function WordLookupProvider({
  locale,
  token,
  onWordSavedToSrs,
  children,
}: WordLookupProviderProps) {
  const [open, setOpen] = useState(false);
  const [clickedWord, setClickedWord] = useState('');
  const [anchor, setAnchor] = useState<LookupAnchor | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<QuickWordLookupResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [savingSrs, setSavingSrs] = useState(false);
  const [savedMap, setSavedMap] = useState<Record<string, boolean>>({});

  const cacheRef = useRef<Map<string, QuickWordLookupResult>>(new Map());
  const requestIdRef = useRef(0);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  const closeLookup = useCallback(() => {
    setOpen(false);
  }, []);

  const openLookup = useCallback(
    ({
      word,
      contextSentence,
      language,
      anchor: nextAnchor,
    }: {
      word: string;
      contextSentence?: string;
      language?: DictionaryLanguage;
      anchor: LookupAnchor;
    }) => {
      const cleaned = word.trim();
      if (!cleaned) return;

      setClickedWord(cleaned);
      setAnchor(nextAnchor);
      setOpen(true);
      setError(null);

      const cacheKey = `${language || 'auto'}:${cleaned.toLowerCase()}::${(contextSentence || '').slice(0, 80).toLowerCase()}`;
      const cached = cacheRef.current.get(cacheKey);
      if (cached) {
        setResult(cached);
        setLoading(false);
        return;
      }

      const myReqId = ++requestIdRef.current;
      setResult(null);
      if (!token) {
        setError(
          locale === 'vi'
            ? 'Vui lòng đăng nhập để tra nghĩa nhanh.'
            : 'Please sign in to look up words.',
        );
        setLoading(false);
        return;
      }
      setLoading(true);

      void api
        .quickLookupWord(token, {
          word: cleaned,
          contextSentence,
          language,
        })
        .then((res) => {
          if (requestIdRef.current !== myReqId) return;
          cacheRef.current.set(cacheKey, res);
          setResult(res);
          setLoading(false);
        })
        .catch((err) => {
          if (requestIdRef.current !== myReqId) return;
          setError(
            err instanceof Error
              ? err.message
              : locale === 'vi'
                ? 'Không tra được nghĩa lúc này.'
                : 'Could not look up this word.',
          );
          setLoading(false);
        });
    },
    [locale, token],
  );

  // Close on Escape or outside click
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (popoverRef.current?.contains(target)) return;
      if (target.closest('[data-clickable-word="true"]')) return;
      setOpen(false);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousedown', onPointerDown);
    };
  }, [open]);

  const speakWord = (text: string, lang: DictionaryLanguage, audioUrl?: string) => {
    if (audioUrl) {
      const audio = new Audio(audioUrl);
      audio.play().catch(() => {
        // Fallback to Web Speech API
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          window.speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance(text);
          u.lang = getSpeechLang(lang);
          u.rate = 0.92;
          window.speechSynthesis.speak(u);
        }
      });
      return;
    }
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = getSpeechLang(lang);
    u.rate = 0.92;
    window.speechSynthesis.speak(u);
  };

  const handleSaveToSrs = async () => {
    if (!token || !result || savingSrs) return;
    const term = result.baseForm || result.word;
    const key = `${result.language}:${term.toLowerCase()}`;
    setSavingSrs(true);
    try {
      await api.saveRoleplayPhraseToSrs(token, {
        phrase: term,
        phonetic: result.phonetic,
        translationVi: result.meaningVi,
        usageNoteVi:
          result.contextNoteVi ||
          (result.example ? `${result.example} — ${result.exampleVi}` : undefined),
        scenarioId: 'tap-to-translate',
      });
      setSavedMap((prev) => ({ ...prev, [key]: true }));
      if (onWordSavedToSrs) {
        await onWordSavedToSrs();
      }
    } catch {
      // ignore transient error
    } finally {
      setSavingSrs(false);
    }
  };

  const popoverStyle = useMemo<React.CSSProperties>(() => {
    if (!anchor || typeof window === 'undefined') {
      return { top: 80, left: 16 };
    }
    const width = Math.min(340, window.innerWidth - 24);
    const estHeight = 250;
    const centerX = (anchor.left + anchor.right) / 2;
    const left = Math.max(
      12,
      Math.min(window.innerWidth - width - 12, centerX - width / 2),
    );
    const spaceBelow = window.innerHeight - anchor.bottom;
    const showAbove = spaceBelow < estHeight && anchor.top > estHeight;
    const top = showAbove
      ? Math.max(12, anchor.top - estHeight - 10)
      : Math.min(window.innerHeight - estHeight - 12, anchor.bottom + 10);

    return {
      position: 'fixed',
      top,
      left,
      width,
      zIndex: 80,
    };
  }, [anchor]);

  const savedKey = result
    ? `${result.language}:${(result.baseForm || result.word).toLowerCase()}`
    : '';
  const isSaved = Boolean(savedKey && savedMap[savedKey]);

  const contextValue = useMemo(
    () => ({ openLookup, closeLookup }),
    [openLookup, closeLookup],
  );

  return (
    <WordLookupContext.Provider value={contextValue}>
      {children}

      {open && anchor && (
        <div
          ref={popoverRef}
          style={popoverStyle}
          role="dialog"
          aria-label="Quick word dictionary"
          className="rounded-2xl bg-white/95 backdrop-blur-xl border border-pink-200/90 shadow-2xl shadow-slate-900/15 overflow-hidden text-left animate-in fade-in zoom-in-95 duration-150"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-pink-50 via-rose-50/70 to-indigo-50/80 border-b border-pink-100 px-3.5 py-2.5 flex items-center justify-between gap-2">
            <div className="min-w-0 flex items-center gap-2">
              <span className="text-base font-black text-slate-900 truncate">
                {result?.word || clickedWord}
              </span>
              {result?.baseForm &&
                result.baseForm.toLowerCase() !== result.word.toLowerCase() && (
                  <span className="text-[11px] font-semibold text-slate-500">
                    ({result.baseForm})
                  </span>
                )}
              {result?.partOfSpeech && (
                <span className="rounded-full bg-indigo-100 text-indigo-700 px-2 py-0.5 text-[10px] font-extrabold shrink-0">
                  {result.partOfSpeech}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {result && (
                <button
                  type="button"
                  onClick={() =>
                    speakWord(
                      result.baseForm || result.word,
                      result.language,
                      result.audioUrl,
                    )
                  }
                  title={locale === 'vi' ? 'Nghe phát âm' : 'Listen'}
                  className="rounded-full p-1.5 text-indigo-600 hover:bg-white/90 transition"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={closeLookup}
                aria-label="Close"
                className="rounded-full p-1 text-slate-400 hover:bg-white/90 hover:text-slate-700 transition"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="p-3.5 space-y-2.5">
            {loading ? (
              <div className="py-4 flex items-center justify-center gap-2 text-xs font-semibold text-slate-500">
                <Loader2 className="h-4 w-4 animate-spin text-pink-600" />
                <span>
                  {locale === 'vi' ? 'Đang tra nghĩa nhanh...' : 'Looking up...'}
                </span>
              </div>
            ) : error ? (
              <p className="text-xs text-rose-600 font-medium py-1">{error}</p>
            ) : result ? (
              <>
                {result.phonetic && (
                  <p className="text-xs font-mono text-indigo-600 -mt-1">
                    {result.phonetic}
                  </p>
                )}

                <div>
                  <p className="text-sm font-extrabold text-slate-900 leading-snug">
                    {result.meaningVi}
                  </p>
                  {result.otherMeaningsVi.length > 0 && (
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {locale === 'vi' ? 'Nghĩa khác: ' : 'Also: '}
                      {result.otherMeaningsVi.join(' · ')}
                    </p>
                  )}
                </div>

                {result.contextNoteVi && (
                  <div className="rounded-xl bg-amber-50/80 border border-amber-200/70 px-2.5 py-1.5 text-[11px] text-amber-950 leading-snug">
                    <span className="font-extrabold">💡 </span>
                    {result.contextNoteVi}
                  </div>
                )}

                {result.example && (
                  <div className="rounded-xl bg-slate-50 border border-slate-200/70 px-2.5 py-2 space-y-0.5">
                    <p className="text-xs font-semibold text-slate-800">
                      “{result.example}”
                    </p>
                    {result.exampleVi && (
                      <p className="text-[11px] text-slate-500">
                        {result.exampleVi}
                      </p>
                    )}
                  </div>
                )}

                <div className="pt-1 flex items-center justify-between gap-2 border-t border-slate-100">
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-400">
                    <Sparkles className="h-3 w-3 text-pink-500" />
                    {result.source === 'db'
                      ? locale === 'vi'
                        ? 'Từ điển Hungeo'
                        : 'Hungeo Dict'
                      : locale === 'vi'
                        ? 'Dịch theo ngữ cảnh AI'
                        : 'AI Context Lookup'}
                  </span>

                  {token && (
                    <button
                      type="button"
                      disabled={savingSrs || isSaved}
                      onClick={() => void handleSaveToSrs()}
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-extrabold transition ${
                        isSaved
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                      }`}
                    >
                      {savingSrs ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : isSaved ? (
                        <BookmarkCheck className="h-3 w-3" />
                      ) : (
                        <BookmarkPlus className="h-3 w-3" />
                      )}
                      <span>
                        {isSaved
                          ? locale === 'vi'
                            ? 'Đã lưu SRS'
                            : 'Saved SRS'
                          : locale === 'vi'
                            ? '+ Lưu SRS'
                            : '+ Save SRS'}
                      </span>
                    </button>
                  )}
                </div>
              </>
            ) : null}
          </div>
        </div>
      )}
    </WordLookupContext.Provider>
  );
}

interface TextSegment {
  text: string;
  clickable: boolean;
}

const VIETNAMESE_ONLY_DIACRITIC =
  /[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i;

function isWordClickable(token: string, skipVietnamese: boolean): boolean {
  const trimmed = token.trim();
  if (!trimmed) return false;
  if (/^[\d\s.,!?;:'"“”‘’()[\]{}\-–—/\\@#$%^&*_+=<>|~`、。！？「」『』（）…]+$/.test(trimmed)) {
    return false;
  }
  if (skipVietnamese && VIETNAMESE_ONLY_DIACRITIC.test(trimmed)) {
    return false;
  }
  return /[A-Za-z\u3040-\u30ff\u4e00-\u9fff]/.test(trimmed);
}

function segmentTextForLookup(
  text: string,
  language?: DictionaryLanguage,
  skipVietnamese = true,
): TextSegment[] {
  if (!text) return [];
  const hasCjk = /[\u3040-\u30ff\u4e00-\u9fff]/.test(text);

  // Use built-in Intl.Segmenter for Chinese & Japanese so multi-char words stay together!
  if (hasCjk && typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    try {
      const segLocale =
        language === 'ja' || /[\u3040-\u30ff]/.test(text) ? 'ja' : 'zh';
      const segmenter = new Intl.Segmenter(segLocale, { granularity: 'word' });
      const out: TextSegment[] = [];
      for (const seg of segmenter.segment(text)) {
        out.push({
          text: seg.segment,
          clickable:
            Boolean(seg.isWordLike) &&
            isWordClickable(seg.segment, skipVietnamese),
        });
      }
      return out;
    } catch {
      // Fall through to regex tokenizer
    }
  }

  // Split preserving whitespace & punctuation for Latin/mixed sentences
  const parts = text.split(/([A-Za-zÀ-ỹ]+(?:['’-][A-Za-zÀ-ỹ]+)*|[\u3040-\u30ff\u4e00-\u9fff]+)/g);
  return parts
    .filter((p) => p.length > 0)
    .map((part) => ({
      text: part,
      clickable: isWordClickable(part, skipVietnamese),
    }));
}

interface ClickableTextProps {
  text: string;
  language?: DictionaryLanguage;
  contextSentence?: string;
  className?: string;
  wordClassName?: string;
  skipVietnamese?: boolean;
}

export const ClickableText = React.memo(function ClickableText({
  text,
  language,
  contextSentence,
  className = '',
  wordClassName = '',
  skipVietnamese = true,
}: ClickableTextProps) {
  const ctx = useContext(WordLookupContext);

  const segments = useMemo(
    () => segmentTextForLookup(text, language, skipVietnamese),
    [text, language, skipVietnamese],
  );

  if (!ctx) {
    return <span className={className}>{text}</span>;
  }

  const fullContext = contextSentence || text;

  return (
    <span className={className}>
      {segments.map((seg, idx) =>
        seg.clickable ? (
          <span
            key={idx}
            role="button"
            tabIndex={0}
            data-clickable-word="true"
            title="Nhấn để xem nghĩa"
            onClick={(e) => {
              e.stopPropagation();
              const rect = e.currentTarget.getBoundingClientRect();
              ctx.openLookup({
                word: seg.text,
                contextSentence: fullContext,
                language,
                anchor: {
                  top: rect.top,
                  bottom: rect.bottom,
                  left: rect.left,
                  right: rect.right,
                },
              });
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                e.stopPropagation();
                const rect = e.currentTarget.getBoundingClientRect();
                ctx.openLookup({
                  word: seg.text,
                  contextSentence: fullContext,
                  language,
                  anchor: {
                    top: rect.top,
                    bottom: rect.bottom,
                    left: rect.left,
                    right: rect.right,
                  },
                });
              }
            }}
            className={`cursor-pointer rounded px-[1px] decoration-dotted underline-offset-4 hover:underline hover:bg-pink-100/80 hover:text-pink-900 active:bg-pink-200/80 transition-colors ${wordClassName}`}
          >
            {seg.text}
          </span>
        ) : (
          <React.Fragment key={idx}>{seg.text}</React.Fragment>
        ),
      )}
    </span>
  );
});
