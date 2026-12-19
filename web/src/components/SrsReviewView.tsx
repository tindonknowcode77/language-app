'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  BookOpen,
  CheckCircle2,
  Clapperboard,
  Eye,
  Flame,
  Gauge,
  HelpCircle,
  Keyboard,
  Layers,
  ListChecks,
  Loader2,
  Mic,
  RefreshCw,
  RotateCcw,
  RotateCw,
  Search,
  Shuffle,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { ClickableText } from '@/components/WordLookupProvider';
import { api } from '@/lib/api';
import { tr } from '@/lib/i18n';
import type {
  Locale,
  SrsContextQuestion,
  SrsDueCard,
} from '@/lib/types';

interface SrsReviewViewProps {
  locale: Locale;
  token: string;
  targetLanguage: string;
  cards: SrsDueCard[];
  onRateCard: (
    cardId: string,
    quality: number,
    practiceMode?: boolean,
  ) => Promise<void>;
  onRefreshCards: () => Promise<void>;
  onPracticeSpeech: (phrase: string) => void;
  onGoToCurriculum: () => void;
}

type StudyMode = 'flashcard' | 'context' | 'quiz' | 'typing' | 'deck';
type DeckScope = 'due' | 'learning' | 'all' | 'mastered';
type SrsLanguageFilter = 'en' | 'zh' | 'ja' | 'all';

function classifyCardLanguage(card: SrsDueCard): 'en' | 'zh' | 'ja' {
  const tags = (card.vocabId?.tags || []).map((t) => String(t).toLowerCase());
  if (
    tags.some(
      (t) =>
        t === 'lang:ja' ||
        t === 'jlpt' ||
        /^n[1-5]$/.test(t) ||
        t.startsWith('pat-ja-') ||
        t.startsWith('ja-'),
    )
  ) {
    return 'ja';
  }
  if (
    tags.some(
      (t) =>
        t === 'lang:zh' ||
        t === 'hsk' ||
        t.startsWith('hsk') ||
        t.startsWith('pat-zh-') ||
        t.startsWith('zh-'),
    )
  ) {
    return 'zh';
  }
  if (
    tags.some(
      (t) =>
        t === 'lang:en' ||
        t === 'webster' ||
        t === 'wordlist' ||
        t.startsWith('pat-en-') ||
        t.startsWith('en-'),
    )
  ) {
    return 'en';
  }

  const term = card.vocabId?.term || '';
  const phonetic = card.vocabId?.phonetic || '';
  if (/[\u3040-\u30ff]/.test(term) || /[\u3040-\u30ff]/.test(phonetic)) {
    return 'ja';
  }
  if (
    /[\u4e00-\u9fff]/.test(term) ||
    /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/.test(phonetic)
  ) {
    return 'zh';
  }
  return 'en';
}

function getLangSpeechCode(lang: 'en' | 'zh' | 'ja'): string {
  if (lang === 'ja') return 'ja-JP';
  if (lang === 'zh') return 'zh-CN';
  return 'en-US';
}

function getLangMeta(lang: 'en' | 'zh' | 'ja'): {
  flag: string;
  labelVi: string;
  badgeCls: string;
} {
  if (lang === 'zh') {
    return {
      flag: '🇨🇳',
      labelVi: 'Tiếng Trung',
      badgeCls: 'bg-rose-50 text-rose-700 border-rose-200',
    };
  }
  if (lang === 'ja') {
    return {
      flag: '🇯🇵',
      labelVi: 'Tiếng Nhật',
      badgeCls: 'bg-violet-50 text-violet-700 border-violet-200',
    };
  }
  return {
    flag: '🇺🇸',
    labelVi: 'Tiếng Anh',
    badgeCls: 'bg-blue-50 text-blue-700 border-blue-200',
  };
}

function detectCardSpeechLang(
  text: string,
  fallback: string,
  cardLang?: 'en' | 'zh' | 'ja',
): string {
  if (cardLang) return getLangSpeechCode(cardLang);
  if (/[\u3040-\u30ff]/.test(text)) return 'ja-JP';
  if (/[\u4e00-\u9fff]/.test(text)) return 'zh-CN';
  if (fallback === 'zh') return 'zh-CN';
  if (fallback === 'ja') return 'ja-JP';
  return 'en-US';
}

function shuffleArray<T>(list: T[]): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function normalizeAnswer(input: string): string {
  return input
    .toLowerCase()
    .replace(/[.,!?;:'"“”‘’()[\]{}\-–—]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function getCardStatus(
  card: SrsDueCard,
): 'due' | 'learning' | 'mastered' {
  const isDue = new Date(card.nextReviewAt).getTime() <= Date.now();
  if (isDue) return 'due';
  if (card.repetitions >= 2 && card.intervalDays >= 6) return 'mastered';
  return 'learning';
}

export function SrsReviewView({
  locale,
  token,
  targetLanguage,
  cards: dueCardsProp,
  onRateCard,
  onRefreshCards,
  onPracticeSpeech,
  onGoToCurriculum,
}: SrsReviewViewProps) {
  const [allCards, setAllCards] = useState<SrsDueCard[]>(dueCardsProp);
  const [loadingDeck, setLoadingDeck] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Study controls
  const [languageFilter, setLanguageFilter] = useState<SrsLanguageFilter>('en');
  const [mode, setMode] = useState<StudyMode>('flashcard');
  const [scope, setScope] = useState<DeckScope>('due');
  const [reverseDirection, setReverseDirection] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);

  // Active repeatable queue
  const [queue, setQueue] = useState<SrsDueCard[]>([]);
  const [roundNumber, setRoundNumber] = useState(1);
  const [completedInRound, setCompletedInRound] = useState(0);
  const [initialRoundSize, setInitialRoundSize] = useState(0);
  const [missedIdsInRound, setMissedIdsInRound] = useState<string[]>([]);
  const [sessionXp, setSessionXp] = useState(0);
  const [totalReviewedInSession, setTotalReviewedInSession] = useState(0);

  // Flashcard state
  const [revealed, setRevealed] = useState(false);

  // Quiz state
  const [quizSelectedId, setQuizSelectedId] = useState<string | null>(null);
  const [quizCorrect, setQuizCorrect] = useState<boolean | null>(null);

  // Real-life Context Quiz state
  const [contextMap, setContextMap] = useState<
    Record<string, SrsContextQuestion>
  >({});
  const [loadingContext, setLoadingContext] = useState(false);
  const [contextSelectedOption, setContextSelectedOption] = useState<
    string | null
  >(null);
  const [contextCorrect, setContextCorrect] = useState<boolean | null>(null);

  // Typing state
  const [typedAnswer, setTypedAnswer] = useState('');
  const [typingHintLevel, setTypingHintLevel] = useState(0);
  const [typingFeedback, setTypingFeedback] = useState<
    'idle' | 'correct' | 'wrong'
  >('idle');

  // Deck manager search & actions
  const [deckSearch, setDeckSearch] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const hasInitializedScopeRef = useRef(false);
  const typingInputRef = useRef<HTMLInputElement | null>(null);

  const speak = useCallback(
    (text: string, slow = false, cardLang?: 'en' | 'zh' | 'ja') => {
      if (
        !text ||
        typeof window === 'undefined' ||
        !('speechSynthesis' in window)
      ) {
        return;
      }
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = detectCardSpeechLang(text, targetLanguage, cardLang);
      u.rate = slow ? 0.68 : 0.94;
      window.speechSynthesis.speak(u);
    },
    [targetLanguage],
  );

  const filterByLanguage = useCallback(
    (list: SrsDueCard[], lang: SrsLanguageFilter): SrsDueCard[] => {
      if (lang === 'all') return list;
      return list.filter((c) => classifyCardLanguage(c) === lang);
    },
    [],
  );

  const langCounts = useMemo(() => {
    let en = 0;
    let zh = 0;
    let ja = 0;
    for (const c of allCards) {
      const l = classifyCardLanguage(c);
      if (l === 'zh') zh += 1;
      else if (l === 'ja') ja += 1;
      else en += 1;
    }
    return { en, zh, ja, all: allCards.length };
  }, [allCards]);

  const langCards = useMemo(
    () => filterByLanguage(allCards, languageFilter),
    [allCards, filterByLanguage, languageFilter],
  );

  const langStats = useMemo(() => {
    const nowMs = Date.now();
    let due = 0;
    let learning = 0;
    let mastered = 0;
    for (const c of langCards) {
      const dueNow = new Date(c.nextReviewAt).getTime() <= nowMs;
      if (dueNow) due += 1;
      if (c.repetitions >= 2 && c.intervalDays >= 6 && !dueNow) {
        mastered += 1;
      } else {
        learning += 1;
      }
    }
    return {
      total: langCards.length,
      due,
      learning,
      mastered,
    };
  }, [langCards]);

  const filterByScope = useCallback(
    (list: SrsDueCard[], targetScope: DeckScope): SrsDueCard[] => {
      const nowMs = Date.now();
      if (targetScope === 'due') {
        return list.filter((c) => new Date(c.nextReviewAt).getTime() <= nowMs);
      }
      if (targetScope === 'learning') {
        return list.filter(
          (c) =>
            c.repetitions < 2 ||
            c.lapses > 0 ||
            new Date(c.nextReviewAt).getTime() <= nowMs,
        );
      }
      if (targetScope === 'mastered') {
        return list.filter(
          (c) =>
            c.repetitions >= 2 &&
            c.intervalDays >= 6 &&
            new Date(c.nextReviewAt).getTime() > nowMs,
        );
      }
      return list;
    },
    [],
  );

  const startRoundWithCards = useCallback(
    (
      nextCards: SrsDueCard[],
      options?: { shuffle?: boolean; incrementRound?: boolean },
    ) => {
      const prepared = options?.shuffle ? shuffleArray(nextCards) : [...nextCards];
      setQueue(prepared);
      setInitialRoundSize(prepared.length);
      setCompletedInRound(0);
      setMissedIdsInRound([]);
      setRevealed(false);
      setQuizSelectedId(null);
      setQuizCorrect(null);
      setTypedAnswer('');
      setTypingHintLevel(0);
      setTypingFeedback('idle');
      if (options?.incrementRound) {
        setRoundNumber((r) => r + 1);
      } else {
        setRoundNumber(1);
      }
    },
    [],
  );

  const loadFullDeck = useCallback(
    async (preserveQueue = false) => {
      setLoadingDeck(true);
      setError(null);
      try {
        const res = await api.getAllSrsCards(token, 250);
        setAllCards(res.cards);

        if (!preserveQueue) {
          let nextLang: SrsLanguageFilter = languageFilter;
          let nextScope: DeckScope = scope;
          if (!hasInitializedScopeRef.current) {
            hasInitializedScopeRef.current = true;
            const pref: 'en' | 'zh' | 'ja' =
              targetLanguage === 'zh'
                ? 'zh'
                : targetLanguage === 'ja'
                  ? 'ja'
                  : 'en';
            const byLang = {
              en: filterByLanguage(res.cards, 'en'),
              zh: filterByLanguage(res.cards, 'zh'),
              ja: filterByLanguage(res.cards, 'ja'),
            };
            if (byLang[pref].length > 0) {
              nextLang = pref;
            } else if (byLang.en.length > 0) {
              nextLang = 'en';
            } else if (byLang.zh.length > 0) {
              nextLang = 'zh';
            } else if (byLang.ja.length > 0) {
              nextLang = 'ja';
            } else {
              nextLang = pref;
            }
            setLanguageFilter(nextLang);
            const initLangCards = filterByLanguage(res.cards, nextLang);
            const hasDue =
              filterByScope(initLangCards, 'due').length > 0;
            nextScope = hasDue ? 'due' : 'all';
            setScope(nextScope);
          }
          const scoped = filterByScope(
            filterByLanguage(res.cards, nextLang),
            nextScope,
          );
          startRoundWithCards(scoped, { shuffle: false });
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Failed to load SRS deck',
        );
        // Fallback to dueCardsProp
        if (!preserveQueue && dueCardsProp.length > 0) {
          setAllCards(dueCardsProp);
          startRoundWithCards(
            filterByLanguage(dueCardsProp, languageFilter),
            { shuffle: false },
          );
        }
      } finally {
        setLoadingDeck(false);
      }
    },
    [
      dueCardsProp,
      filterByLanguage,
      filterByScope,
      languageFilter,
      scope,
      startRoundWithCards,
      targetLanguage,
      token,
    ],
  );

  useEffect(() => {
    void loadFullDeck(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const handleSelectLanguage = (nextLang: SrsLanguageFilter) => {
    setLanguageFilter(nextLang);
    setContextSelectedOption(null);
    setContextCorrect(null);
    const nextLangCards = filterByLanguage(allCards, nextLang);
    const dueCount = filterByScope(nextLangCards, 'due').length;
    const nextScope: DeckScope = dueCount > 0 ? 'due' : 'all';
    setScope(nextScope);
    const scoped = filterByScope(nextLangCards, nextScope);
    startRoundWithCards(scoped, { shuffle: nextScope !== 'due' });
  };

  const handleSelectScope = (nextScope: DeckScope) => {
    setScope(nextScope);
    const scoped = filterByScope(langCards, nextScope);
    startRoundWithCards(scoped, { shuffle: nextScope !== 'due' });
    if (mode === 'deck') {
      setMode('flashcard');
    }
  };

  const current = queue[0] ?? null;
  const isPracticeMode =
    scope !== 'due' ||
    roundNumber > 1 ||
    (current ? new Date(current.nextReviewAt).getTime() > Date.now() : false);

  // Auto-speak when a new card arrives in Flashcard/Quiz/Typing
  useEffect(() => {
    if (!current || mode === 'deck' || !autoSpeak) return;
    const cLang = classifyCardLanguage(current);
    if (mode === 'flashcard' && !reverseDirection) {
      speak(current.vocabId?.term ?? '', false, cLang);
    } else if (mode === 'quiz' && !reverseDirection) {
      speak(current.vocabId?.term ?? '', false, cLang);
    } else if (mode === 'typing') {
      speak(current.vocabId?.term ?? '', false, cLang);
      setTimeout(() => typingInputRef.current?.focus(), 60);
    }
  }, [current?._id, mode, reverseDirection, autoSpeak, speak]);

  // Move to next card instantly (optimistic!) and optionally re-queue forgotten card
  const advanceQueue = useCallback(
    (
      card: SrsDueCard,
      outcome: 'again' | 'hard' | 'good' | 'easy',
    ) => {
      const quality =
        outcome === 'again'
          ? 1
          : outcome === 'hard'
            ? 3
            : outcome === 'good'
              ? 4
              : 5;

      const xpGain = isPracticeMode ? 3 : 5;
      setSessionXp((x) => x + xpGain);
      setTotalReviewedInSession((c) => c + 1);

      if (outcome === 'again' || outcome === 'hard') {
        setMissedIdsInRound((prev) =>
          prev.includes(card._id) ? prev : [...prev, card._id],
        );
      } else {
        setCompletedInRound((c) => c + 1);
      }

      setQueue((prev) => {
        const rest = prev.slice(1);
        if (outcome === 'again') {
          // Re-insert 2 cards ahead so learner repeats it right away until remembered!
          const insertIdx = Math.min(2, rest.length);
          const next = [...rest];
          next.splice(insertIdx, 0, card);
          return next;
        }
        if (outcome === 'hard') {
          // Re-insert at the end of this round for one more repetition
          return [...rest, card];
        }
        return rest;
      });

      // Reset per-card UI states
      setRevealed(false);
      setQuizSelectedId(null);
      setQuizCorrect(null);
      setContextSelectedOption(null);
      setContextCorrect(null);
      setTypedAnswer('');
      setTypingHintLevel(0);
      setTypingFeedback('idle');

      // Persist SM-2 & XP in background without blocking the learner!
      void onRateCard(card._id, quality, isPracticeMode)
        .then(() => api.getAllSrsCards(token, 250))
        .then((fresh) => {
          setAllCards(fresh.cards);
        })
        .catch(() => {
          // Non-fatal background sync error
        });
    },
    [isPracticeMode, onRateCard, token],
  );

  // Build 4 multiple-choice options for Quiz mode (strictly same language!)
  const quizOptions = useMemo(() => {
    if (!current || mode !== 'quiz') return [];
    const currentLang = classifyCardLanguage(current);
    const sameLangPool = allCards.filter(
      (c) =>
        c._id !== current._id &&
        classifyCardLanguage(c) === currentLang &&
        (c.vocabId?.translation || '').trim().toLowerCase() !==
          (current.vocabId?.translation || '').trim().toLowerCase(),
    );
    const others = shuffleArray(sameLangPool).slice(0, 3);
    return shuffleArray([current, ...others]);
  }, [allCards, current, mode]);

  const handleQuizPick = useCallback(
    (picked: SrsDueCard) => {
      if (!current || quizSelectedId) return;
      setQuizSelectedId(picked._id);
      const isRight = picked._id === current._id;
      setQuizCorrect(isRight);
      if (isRight) {
        speak(current.vocabId?.term ?? '', false, classifyCardLanguage(current));
      }
    },
    [current, quizSelectedId, speak],
  );

  // Batch-load real-life context scenarios for upcoming cards in Context Quiz mode
  const fetchContextBatch = useCallback(
    async (cardsToBuild: SrsDueCard[], fresh = false) => {
      if (cardsToBuild.length === 0) return;
      setLoadingContext(true);
      try {
        const res = await api.generateSrsContextQuiz(token, {
          cards: cardsToBuild.slice(0, 8).map((c) => ({
            cardId: c._id,
            term: c.vocabId?.term || '',
            translation: c.vocabId?.translation || '',
            phonetic: c.vocabId?.phonetic || '',
            exampleSentence: c.vocabId?.exampleSentence || '',
            language: classifyCardLanguage(c),
          })),
          fresh,
        });
        setContextMap((prev) => {
          const next = { ...prev };
          for (const q of res.questions) {
            next[q.cardId] = q;
          }
          return next;
        });
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Không tải được tình huống kiểm tra lúc này.',
        );
      } finally {
        setLoadingContext(false);
      }
    },
    [token],
  );

  useEffect(() => {
    if (mode !== 'context' || queue.length === 0 || loadingContext) return;
    const missing = queue
      .slice(0, 8)
      .filter((c) => !contextMap[c._id]);
    if (missing.length > 0 && !contextMap[queue[0]._id]) {
      void fetchContextBatch(missing, false);
    }
  }, [contextMap, fetchContextBatch, loadingContext, mode, queue]);

  const currentContextQ = current ? contextMap[current._id] ?? null : null;

  const handleContextPick = useCallback(
    (option: string) => {
      if (!currentContextQ || contextSelectedOption) return;
      setContextSelectedOption(option);
      const isRight =
        normalizeAnswer(option) ===
        normalizeAnswer(currentContextQ.correctOption);
      setContextCorrect(isRight);
      if (autoSpeak) {
        speak(currentContextQ.fullSentence, false, currentContextQ.language);
      }
    },
    [autoSpeak, contextSelectedOption, currentContextQ, speak],
  );

  const handleTypingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!current || typingFeedback !== 'idle') return;
    const expected = normalizeAnswer(current.vocabId?.term ?? '');
    const actual = normalizeAnswer(typedAnswer);
    if (!actual) return;

    if (actual === expected) {
      setTypingFeedback('correct');
      speak(current.vocabId?.term ?? '', false, classifyCardLanguage(current));
    } else {
      setTypingFeedback('wrong');
    }
  };

  // Keyboard shortcuts for fast effortless studying
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!current || mode === 'deck') return;
      const tag = (e.target as HTMLElement | null)?.tagName;

      if (mode === 'flashcard') {
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        if (e.code === 'Space') {
          e.preventDefault();
          setRevealed((r) => !r);
        } else if (revealed) {
          if (e.key === '1') advanceQueue(current, 'again');
          else if (e.key === '2') advanceQueue(current, 'hard');
          else if (e.key === '3') advanceQueue(current, 'good');
          else if (e.key === '4') advanceQueue(current, 'easy');
        }
      } else if (mode === 'quiz') {
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        if (!quizSelectedId) {
          const idx = ['1', '2', '3', '4'].indexOf(e.key);
          if (idx >= 0 && quizOptions[idx]) {
            handleQuizPick(quizOptions[idx]);
          }
        } else if (e.code === 'Space' || e.key === 'Enter') {
          e.preventDefault();
          advanceQueue(current, quizCorrect ? 'good' : 'again');
        }
      } else if (mode === 'context' && currentContextQ) {
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        if (!contextSelectedOption) {
          const idx = ['1', '2', '3', '4'].indexOf(e.key);
          if (idx >= 0 && currentContextQ.options[idx]) {
            handleContextPick(currentContextQ.options[idx]);
          }
        } else if (e.code === 'Space' || e.key === 'Enter') {
          e.preventDefault();
          advanceQueue(current, contextCorrect ? 'good' : 'again');
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    advanceQueue,
    contextCorrect,
    contextSelectedOption,
    current,
    currentContextQ,
    handleContextPick,
    handleQuizPick,
    mode,
    quizCorrect,
    quizOptions,
    quizSelectedId,
    revealed,
  ]);

  const handleResetCard = async (card: SrsDueCard) => {
    try {
      await api.resetSrsCard(token, card._id);
      await onRefreshCards();
      await loadFullDeck(true);
    } catch {
      // ignore
    }
  };

  const handleDeleteCard = async (cardId: string) => {
    setDeletingId(cardId);
    try {
      await api.deleteSrsCard(token, cardId);
      setAllCards((prev) => prev.filter((c) => c._id !== cardId));
      setQueue((prev) => prev.filter((c) => c._id !== cardId));
      await onRefreshCards();
      await loadFullDeck(true);
    } catch {
      // ignore
    } finally {
      setDeletingId(null);
    }
  };

  const handleRepeatCurrentDeck = (
    targetMode?: StudyMode,
    onlyMissed = false,
  ) => {
    let source = filterByScope(langCards, scope);
    if (onlyMissed && missedIdsInRound.length > 0) {
      const missedSet = new Set(missedIdsInRound);
      source = langCards.filter((c) => missedSet.has(c._id));
    }
    if (source.length === 0) {
      source = langCards;
      setScope('all');
    }
    if (targetMode) setMode(targetMode);
    startRoundWithCards(source, { shuffle: true, incrementRound: true });
  };

  const filteredDeckCards = useMemo(() => {
    const q = deckSearch.trim().toLowerCase();
    if (!q) return langCards;
    return langCards.filter(
      (c) =>
        (c.vocabId?.term || '').toLowerCase().includes(q) ||
        (c.vocabId?.translation || '').toLowerCase().includes(q) ||
        (c.vocabId?.phonetic || '').toLowerCase().includes(q),
    );
  }, [deckSearch, langCards]);

  const roundProgressPct =
    initialRoundSize > 0
      ? Math.min(100, Math.round((completedInRound / initialRoundSize) * 100))
      : 0;

  const typingHintDisplay = useMemo(() => {
    if (!current || typingHintLevel <= 0) return '';
    const term = current.vocabId?.term || '';
    return term
      .split('')
      .map((ch, idx) => {
        if (ch === ' ' || idx < typingHintLevel) return ch;
        return '_';
      })
      .join(' ');
  }, [current, typingHintLevel]);

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      {/* Header & Live Stats */}
      <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 flex items-center gap-2">
              <Layers className="h-6 w-6 text-indigo-600" />
              {tr(locale, 'navSrs')}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {locale === 'vi'
                ? 'Học dễ nhớ với 4 chế độ (Lật thẻ · Hoàn cảnh thực tế · Trắc nghiệm · Nghe gõ) — Thẻ quên tự động lặp lại ngay, học lại bao nhiêu vòng tùy thích!'
                : 'Study easily with Flashcard, Real-Life Context, Quiz & Typing modes — repeat any cards unlimited times!'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {sessionXp > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-extrabold text-emerald-700">
                <Sparkles className="h-3.5 w-3.5" />+{sessionXp} XP · Vòng{' '}
                {roundNumber}
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                void onRefreshCards();
                void loadFullDeck(false);
              }}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50 transition"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loadingDeck ? 'animate-spin' : ''}`}
              />
              {locale === 'vi' ? 'Làm mới' : 'Refresh'}
            </button>
          </div>
        </div>

        {/* 3 Separate Language Decks: English · Chinese · Japanese (+ All) */}
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              {
                key: 'en' as const,
                label: '🇺🇸 Tiếng Anh',
                count: langCounts.en,
                activeCls: 'bg-blue-600 text-white border-blue-600 shadow-sm',
                idleCls:
                  'bg-white border-slate-200 text-slate-700 hover:bg-blue-50 hover:border-blue-200',
              },
              {
                key: 'zh' as const,
                label: '🇨🇳 Tiếng Trung',
                count: langCounts.zh,
                activeCls: 'bg-rose-600 text-white border-rose-600 shadow-sm',
                idleCls:
                  'bg-white border-slate-200 text-slate-700 hover:bg-rose-50 hover:border-rose-200',
              },
              {
                key: 'ja' as const,
                label: '🇯🇵 Tiếng Nhật',
                count: langCounts.ja,
                activeCls:
                  'bg-violet-600 text-white border-violet-600 shadow-sm',
                idleCls:
                  'bg-white border-slate-200 text-slate-700 hover:bg-violet-50 hover:border-violet-200',
              },
              {
                key: 'all' as const,
                label: '🌐 Tất cả 3 tiếng',
                count: langCounts.all,
                activeCls: 'bg-slate-900 text-white border-slate-900 shadow-sm',
                idleCls:
                  'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100',
              },
            ] as const
          ).map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => handleSelectLanguage(opt.key)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-extrabold transition ${
                languageFilter === opt.key ? opt.activeCls : opt.idleCls
              }`}
            >
              <span>{opt.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-black ${
                  languageFilter === opt.key
                    ? 'bg-white/25 text-white'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {opt.count}
              </span>
            </button>
          ))}
        </div>

        {/* 4 Scope Cards (Counts scoped to selected language!) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {(
            [
              {
                key: 'due' as const,
                label: locale === 'vi' ? 'Đến hạn hôm nay' : 'Due Today',
                count: langStats.due,
                activeCls: 'bg-rose-600 text-white border-rose-600 shadow-sm',
                idleCls:
                  'bg-rose-50/70 text-rose-800 border-rose-200/80 hover:bg-rose-100/70',
              },
              {
                key: 'learning' as const,
                label: locale === 'vi' ? 'Đang học / Hay quên' : 'Learning',
                count: langStats.learning,
                activeCls:
                  'bg-amber-500 text-white border-amber-500 shadow-sm',
                idleCls:
                  'bg-amber-50/70 text-amber-900 border-amber-200/80 hover:bg-amber-100/70',
              },
              {
                key: 'all' as const,
                label: locale === 'vi' ? 'Tất cả (Học vô hạn)' : 'All Cards',
                count: langStats.total,
                activeCls:
                  'bg-indigo-600 text-white border-indigo-600 shadow-sm',
                idleCls:
                  'bg-indigo-50/70 text-indigo-800 border-indigo-200/80 hover:bg-indigo-100/70',
              },
              {
                key: 'mastered' as const,
                label: locale === 'vi' ? 'Đã thuộc (Ôn lại)' : 'Mastered',
                count: langStats.mastered,
                activeCls:
                  'bg-emerald-600 text-white border-emerald-600 shadow-sm',
                idleCls:
                  'bg-emerald-50/70 text-emerald-800 border-emerald-200/80 hover:bg-emerald-100/70',
              },
            ] as const
          ).map((item) => {
            const active = scope === item.key && mode !== 'deck';
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleSelectScope(item.key)}
                className={`rounded-2xl border px-3 py-2.5 text-left transition ${
                  active ? item.activeCls : item.idleCls
                }`}
              >
                <div className="text-lg font-black leading-none">
                  {item.count}
                </div>
                <div className="text-[11px] font-bold mt-1 opacity-95">
                  {item.label}
                </div>
              </button>
            );
          })}
        </div>

        {/* Study Mode Switcher + Quick Toggles */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                {
                  key: 'flashcard' as const,
                  icon: <RotateCw className="h-3.5 w-3.5" />,
                  label: locale === 'vi' ? 'Lật thẻ' : 'Flashcard',
                },
                {
                  key: 'context' as const,
                  icon: <Clapperboard className="h-3.5 w-3.5" />,
                  label:
                    locale === 'vi'
                      ? 'Hoàn cảnh thực tế'
                      : 'Real-Life Context',
                },
                {
                  key: 'quiz' as const,
                  icon: <ListChecks className="h-3.5 w-3.5" />,
                  label: locale === 'vi' ? 'Trắc nghiệm 4 đáp án' : 'Quiz',
                },
                {
                  key: 'typing' as const,
                  icon: <Keyboard className="h-3.5 w-3.5" />,
                  label: locale === 'vi' ? 'Nghe & Gõ từ' : 'Typing',
                },
                {
                  key: 'deck' as const,
                  icon: <BookOpen className="h-3.5 w-3.5" />,
                  label: `${locale === 'vi' ? 'Sổ từ' : 'My Deck'} (${langCards.length})`,
                },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setMode(tab.key);
                  setQuizSelectedId(null);
                  setQuizCorrect(null);
                  setContextSelectedOption(null);
                  setContextCorrect(null);
                  setTypingFeedback('idle');
                  setTypedAnswer('');
                  setTypingHintLevel(0);
                  if (tab.key !== 'deck' && queue.length === 0 && langCards.length > 0) {
                    const scoped = filterByScope(langCards, scope);
                    startRoundWithCards(scoped.length > 0 ? scoped : langCards, {
                      shuffle: true,
                    });
                  }
                }}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  mode === tab.key
                    ? tab.key === 'context'
                      ? 'bg-gradient-to-r from-pink-600 to-indigo-600 text-white shadow-sm'
                      : 'bg-slate-900 text-white shadow-sm'
                    : tab.key === 'context'
                      ? 'bg-pink-50 text-pink-700 border border-pink-200 hover:bg-pink-100'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>

          {mode !== 'deck' && (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setAutoSpeak((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold border transition ${
                  autoSpeak
                    ? 'bg-blue-50 text-blue-700 border-blue-200'
                    : 'bg-white text-slate-500 border-slate-200'
                }`}
                title="Tự động đọc phát âm khi hiện thẻ mới"
              >
                {autoSpeak ? (
                  <Volume2 className="h-3.5 w-3.5" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5" />
                )}
                {locale === 'vi' ? 'Tự đọc' : 'Auto-TTS'}
              </button>

              {mode !== 'typing' && mode !== 'context' && (
                <button
                  type="button"
                  onClick={() => {
                    setReverseDirection((v) => !v);
                    setRevealed(false);
                    setQuizSelectedId(null);
                  }}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold border transition ${
                    reverseDirection
                      ? 'bg-pink-50 text-pink-700 border-pink-200'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                  title="Đổi chiều hỏi: Ngoại ngữ → Tiếng Việt hoặc Tiếng Việt → Ngoại ngữ"
                >
                  <ArrowLeftRight className="h-3.5 w-3.5" />
                  {reverseDirection ? 'Việt → Ngoại ngữ' : 'Ngoại ngữ → Việt'}
                </button>
              )}

              {queue.length > 1 && (
                <button
                  type="button"
                  onClick={() => setQueue((prev) => shuffleArray(prev))}
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 transition"
                >
                  <Shuffle className="h-3.5 w-3.5" />
                  {locale === 'vi' ? 'Trộn thẻ' : 'Shuffle'}
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-2xl bg-red-50 border border-red-200 p-3.5 text-xs font-semibold text-red-700">
          {error}
        </div>
      )}

      {/* ==================== DECK MANAGER TAB ==================== */}
      {mode === 'deck' ? (
        <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={deckSearch}
                onChange={(e) => setDeckSearch(e.target.value)}
                placeholder={
                  locale === 'vi'
                    ? 'Tìm từ đã lưu theo ngoại ngữ, phiên âm hoặc nghĩa tiếng Việt...'
                    : 'Search your saved cards...'
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-xs sm:text-sm focus:bg-white focus:border-indigo-400 focus:outline-none"
              />
            </div>

            {langCards.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setScope('all');
                  setMode('flashcard');
                  startRoundWithCards(langCards, {
                    shuffle: true,
                    incrementRound: true,
                  });
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-pink-600 to-indigo-600 hover:from-pink-700 hover:to-indigo-700 text-white px-4 py-2 text-xs font-extrabold shadow-sm transition shrink-0"
              >
                <Shuffle className="h-3.5 w-3.5" />
                {locale === 'vi'
                  ? `Ôn lại cả ${langCards.length} từ ngay`
                  : `Drill all ${langCards.length} cards`}
              </button>
            )}
          </div>

          {filteredDeckCards.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <p className="text-sm font-bold text-slate-600">
                {langCards.length === 0
                  ? locale === 'vi'
                    ? `Bạn chưa lưu thẻ ${
                        languageFilter === 'zh'
                          ? 'Tiếng Trung'
                          : languageFilter === 'ja'
                            ? 'Tiếng Nhật'
                            : languageFilter === 'en'
                              ? 'Tiếng Anh'
                              : ''
                      } nào. Hãy vào Từ điển hoặc Mẫu câu nói để bấm "+ Lưu SRS" nhé!`
                    : 'No SRS cards saved for this language yet!'
                  : locale === 'vi'
                    ? 'Không tìm thấy thẻ nào khớp từ khóa.'
                    : 'No cards match your search.'}
              </p>
              {langCards.length === 0 && (
                <button
                  type="button"
                  onClick={onGoToCurriculum}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700"
                >
                  <BookOpen className="h-4 w-4" />
                  {locale === 'vi' ? 'Mở Từ điển lưu từ mới' : 'Go learn words'}
                </button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-slate-100 max-h-[520px] overflow-y-auto">
              {filteredDeckCards.map((card) => {
                const status = getCardStatus(card);
                const cardLang = classifyCardLanguage(card);
                const langMeta = getLangMeta(cardLang);
                return (
                  <div
                    key={card._id}
                    className="py-3 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full border px-1.5 py-0.5 text-[10px] font-bold ${langMeta.badgeCls}`}
                        >
                          {langMeta.flag}
                        </span>
                        <span className="text-sm sm:text-base font-extrabold text-slate-900">
                          {card.vocabId?.term}
                        </span>
                        {card.vocabId?.phonetic && (
                          <span className="text-xs font-mono text-indigo-600">
                            {card.vocabId.phonetic}
                          </span>
                        )}
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                            status === 'due'
                              ? 'bg-rose-100 text-rose-700'
                              : status === 'mastered'
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {status === 'due'
                            ? '🔥 Đến hạn'
                            : status === 'mastered'
                              ? `✅ Thuộc (${card.intervalDays}d)`
                              : `🔁 Đang học (${card.repetitions} lần)`}
                        </span>
                        {card.lapses > 0 && (
                          <span className="rounded-full bg-orange-100 text-orange-800 px-2 py-0.5 text-[10px] font-bold">
                            Hay quên ×{card.lapses}
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-semibold text-emerald-800">
                        🇻🇳 {card.vocabId?.translation}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          speak(card.vocabId?.term ?? '', false, cardLang)
                        }
                        title="Nghe phát âm"
                        className="rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 p-2 transition"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMode('flashcard');
                          const rest = langCards.filter(
                            (c) => c._id !== card._id,
                          );
                          startRoundWithCards([card, ...shuffleArray(rest)], {
                            shuffle: false,
                            incrementRound: true,
                          });
                        }}
                        title="Học bắt đầu từ thẻ này"
                        className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-2.5 py-1.5 text-[11px] font-bold transition"
                      >
                        <RotateCcw className="h-3 w-3" />
                        Học lại
                      </button>
                      {status !== 'due' && (
                        <button
                          type="button"
                          onClick={() => void handleResetCard(card)}
                          title="Đưa lại vào hàng đợi Đến hạn hôm nay"
                          className="rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 px-2 py-1.5 text-[11px] font-bold transition"
                        >
                          Đặt lại
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          onPracticeSpeech(
                            card.vocabId?.exampleSentence ||
                              card.vocabId?.term ||
                              '',
                          )
                        }
                        title="Luyện nói AI"
                        className="rounded-lg bg-pink-50 hover:bg-pink-100 text-pink-700 p-2 transition"
                      >
                        <Mic className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={deletingId === card._id}
                        onClick={() => void handleDeleteCard(card._id)}
                        title="Xóa thẻ khỏi sổ SRS"
                        className="rounded-lg bg-slate-100 hover:bg-rose-100 text-slate-500 hover:text-rose-600 p-2 transition disabled:opacity-40"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* ==================== STUDY MODES (FLASHCARD / QUIZ / TYPING) ==================== */
        <>
          {/* Progress Bar */}
          {initialRoundSize > 0 && (
            <div className="space-y-1.5 px-1">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-600">
                <span className="flex items-center gap-1.5">
                  <Flame className="h-3.5 w-3.5 text-orange-500" />
                  {locale === 'vi'
                    ? `Vòng ${roundNumber}: Đã thuộc ${completedInRound}/${initialRoundSize} thẻ · Còn ${queue.length} thẻ`
                    : `Round ${roundNumber}: ${completedInRound}/${initialRoundSize} passed · ${queue.length} left`}
                </span>
                <span className="text-indigo-700">
                  {roundProgressPct}%
                  {missedIdsInRound.length > 0 &&
                    ` · 🔁 ${missedIdsInRound.length} thẻ đang lặp lại`}
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-slate-200/80 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 via-pink-500 to-emerald-500 transition-all duration-300"
                  style={{ width: `${roundProgressPct}%` }}
                />
              </div>
            </div>
          )}

          {/* EMPTY OR ROUND COMPLETE STATE */}
          {loadingDeck && !current ? (
            <div className="rounded-3xl bg-white border border-slate-200 p-12 text-center animate-pulse space-y-3">
              <div className="h-7 w-48 mx-auto rounded-full bg-slate-200" />
              <div className="h-4 w-72 mx-auto rounded-full bg-slate-100" />
            </div>
          ) : !current ? (
            <div className="rounded-3xl bg-white border border-slate-200 p-8 sm:p-10 text-center space-y-5 shadow-sm">
              {langCards.length === 0 ? (
                <>
                  <div className="text-4xl">
                    {languageFilter === 'zh'
                      ? '🇨🇳'
                      : languageFilter === 'ja'
                        ? '🇯🇵'
                        : languageFilter === 'en'
                          ? '🇺🇸'
                          : '📚'}
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-lg font-extrabold text-slate-900">
                      {locale === 'vi'
                        ? `Chưa có thẻ ${
                            languageFilter === 'zh'
                              ? 'Tiếng Trung'
                              : languageFilter === 'ja'
                                ? 'Tiếng Nhật'
                                : languageFilter === 'en'
                                  ? 'Tiếng Anh'
                                  : 'từ vựng'
                          } nào trong sổ SRS!`
                        : 'No flashcards saved for this language yet!'}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
                      {locale === 'vi'
                        ? 'Vào Từ điển, Mẫu câu nói hoặc bấm vào bất kỳ từ nào trong Hội thoại AI rồi nhấn "+ Lưu SRS" — từ sẽ tự động phân loại vào đúng ngôn ngữ tại đây.'
                        : 'Save words from Dictionary, Sentence Patterns, or AI conversations using "+ SRS".'}
                    </p>
                  </div>
                  <div className="flex flex-wrap justify-center gap-2">
                    <button
                      type="button"
                      onClick={onGoToCurriculum}
                      className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-5 py-2.5 text-sm font-extrabold text-white hover:bg-indigo-700 shadow-sm transition"
                    >
                      <BookOpen className="h-4 w-4" />
                      {locale === 'vi' ? 'Mở Từ điển lưu từ mới' : 'Open Dictionary'}
                    </button>
                    {allCards.length > 0 && languageFilter !== 'all' && (
                      <button
                        type="button"
                        onClick={() => handleSelectLanguage('all')}
                        className="inline-flex items-center gap-2 rounded-2xl bg-slate-100 hover:bg-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 transition"
                      >
                        🌐 Xem tất cả ({allCards.length} thẻ)
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <div className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 mx-auto">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-xl font-extrabold text-emerald-800">
                      {totalReviewedInSession > 0
                        ? locale === 'vi'
                          ? `🎉 Tuyệt vời! Bạn vừa hoàn thành vòng ${roundNumber}!`
                          : `🎉 Awesome! Round ${roundNumber} complete!`
                        : locale === 'vi'
                          ? '✨ Không có thẻ nào trong nhóm lọc này!'
                          : '✨ All caught up in this group!'}
                    </h3>
                    <p className="text-sm text-slate-600">
                      {totalReviewedInSession > 0
                        ? locale === 'vi'
                          ? `Tổng phiên này: ${totalReviewedInSession} lượt ôn · +${sessionXp} XP. Muốn nhớ thật sâu? Học lặp lại vòng nữa hoặc đổi chế độ kiểm tra ngay!`
                          : `Session total: ${totalReviewedInSession} reviews · +${sessionXp} XP. Ready for another repeat round?`
                        : locale === 'vi'
                          ? `Bạn đang có tổng cộng ${allCards.length} thẻ đã lưu — bấm bên dưới để học lặp lại ngay mà không cần đợi ngày mai!`
                          : `You have ${allCards.length} saved cards ready for unlimited practice right now!`}
                    </p>
                  </div>

                  {/* Instant Unlimited Repeat Buttons */}
                  <div className="flex flex-wrap justify-center gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => handleRepeatCurrentDeck('flashcard', false)}
                      className="inline-flex items-center gap-1.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-pink-600 hover:from-indigo-700 hover:to-pink-700 px-5 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-sm transition"
                    >
                      <RotateCcw className="h-4 w-4" />
                      {locale === 'vi'
                        ? '🔁 Học lại vòng nữa (Trộn thẻ)'
                        : '🔁 Repeat Another Round'}
                    </button>

                    {missedIdsInRound.length > 0 && (
                      <button
                        type="button"
                        onClick={() => handleRepeatCurrentDeck(mode, true)}
                        className="inline-flex items-center gap-1.5 rounded-2xl bg-amber-500 hover:bg-amber-600 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-sm transition"
                      >
                        <Flame className="h-4 w-4" />
                        {locale === 'vi'
                          ? `Ôn riêng ${missedIdsInRound.length} từ hay quên`
                          : `Drill ${missedIdsInRound.length} missed`}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setContextMap({});
                        handleRepeatCurrentDeck('context', false);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-2xl bg-pink-50 hover:bg-pink-100 border border-pink-200 px-4 py-2.5 text-xs sm:text-sm font-bold text-pink-800 transition"
                    >
                      <Clapperboard className="h-4 w-4" />
                      {locale === 'vi'
                        ? '🎬 Kiểm tra Hoàn cảnh thực tế mới'
                        : '🎬 New Real-Life Scenarios'}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRepeatCurrentDeck('quiz', false)}
                      className="inline-flex items-center gap-1.5 rounded-2xl bg-blue-50 hover:bg-blue-100 border border-blue-200 px-4 py-2.5 text-xs sm:text-sm font-bold text-blue-800 transition"
                    >
                      <ListChecks className="h-4 w-4" />
                      {locale === 'vi'
                        ? '🎯 Thử Trắc nghiệm 4 đáp án'
                        : '🎯 Try 4-Choice Quiz'}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRepeatCurrentDeck('typing', false)}
                      className="inline-flex items-center gap-1.5 rounded-2xl bg-violet-50 hover:bg-violet-100 border border-violet-200 px-4 py-2.5 text-xs sm:text-sm font-bold text-violet-800 transition"
                    >
                      <Keyboard className="h-4 w-4" />
                      {locale === 'vi'
                        ? '⌨️ Thử Nghe & Gõ từ'
                        : '⌨️ Try Typing'}
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : mode === 'flashcard' ? (
            /* ==================== MODE 1: EASY FLASHCARD ==================== */
            <div className="rounded-3xl bg-white border border-slate-200 shadow-sm overflow-hidden">
              {/* Clickable Card Face */}
              <div
                role="button"
                tabIndex={0}
                onClick={() => setRevealed((r) => !r)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') setRevealed((r) => !r);
                }}
                className="p-7 sm:p-10 text-center space-y-4 cursor-pointer select-none hover:bg-slate-50/50 transition"
              >
                <div className="flex items-center justify-center gap-2 text-[11px] font-bold">
                  <span className="rounded-full bg-indigo-50 text-indigo-700 px-2.5 py-0.5">
                    {reverseDirection ? '🇻🇳 Nghĩa tiếng Việt' : '🌍 Ngoại ngữ'}
                  </span>
                  {missedIdsInRound.includes(current._id) && (
                    <span className="rounded-full bg-amber-100 text-amber-800 px-2.5 py-0.5">
                      🔁 Đang lặp lại để nhớ
                    </span>
                  )}
                  {isPracticeMode && (
                    <span className="rounded-full bg-pink-50 text-pink-700 px-2.5 py-0.5">
                      Chế độ luyện tự do (+3 XP)
                    </span>
                  )}
                </div>

                {/* Front Content */}
                <div className="space-y-2 py-2">
                  <p className="text-3xl sm:text-4xl font-black text-slate-900 leading-tight">
                    {reverseDirection
                      ? current.vocabId?.translation
                      : current.vocabId?.term}
                  </p>
                  {!reverseDirection && current.vocabId?.phonetic && (
                    <p className="text-sm sm:text-base font-mono text-rose-600">
                      {current.vocabId.phonetic}
                    </p>
                  )}
                </div>

                {/* Audio & Speak Bar (stopPropagation so clicking buttons doesn't flip card) */}
                {(!reverseDirection || revealed) && (
                  <div
                    className="flex flex-wrap justify-center gap-2"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        speak(
                          current.vocabId?.term ?? '',
                          false,
                          classifyCardLanguage(current),
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 hover:bg-blue-100 px-3.5 py-1.5 text-xs font-bold text-blue-700 transition"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      {locale === 'vi' ? 'Nghe 1x' : 'Listen'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        speak(
                          current.vocabId?.term ?? '',
                          true,
                          classifyCardLanguage(current),
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-full bg-slate-100 hover:bg-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 transition"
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
                      className="inline-flex items-center gap-1.5 rounded-full bg-pink-50 hover:bg-pink-100 px-3.5 py-1.5 text-xs font-bold text-pink-700 transition"
                    >
                      <Mic className="h-3.5 w-3.5" />
                      {locale === 'vi' ? 'Tập nói AI' : 'Speak'}
                    </button>
                  </div>
                )}

                {/* Back Answer */}
                {!revealed ? (
                  <div className="pt-4">
                    <span className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 px-6 py-3 text-sm font-extrabold text-white shadow-sm">
                      <Eye className="h-4 w-4" />
                      {locale === 'vi'
                        ? 'Chạm vào thẻ để xem đáp án (Space)'
                        : 'Tap card to reveal answer (Space)'}
                    </span>
                  </div>
                ) : (
                  <div className="pt-5 mt-4 border-t border-slate-100 space-y-2.5 animate-in fade-in duration-150">
                    <p className="text-xl sm:text-2xl font-extrabold text-emerald-700">
                      {reverseDirection
                        ? current.vocabId?.term
                        : current.vocabId?.translation}
                    </p>
                    {reverseDirection && current.vocabId?.phonetic && (
                      <p className="text-sm font-mono text-rose-600">
                        {current.vocabId.phonetic}
                      </p>
                    )}
                    {current.vocabId?.exampleSentence && (
                      <div
                        className="rounded-2xl bg-slate-50 border border-slate-200/80 px-4 py-3 max-w-lg mx-auto space-y-1"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <p className="text-xs sm:text-sm font-semibold text-slate-800 italic">
                          &ldquo;{current.vocabId.exampleSentence}&rdquo;
                        </p>
                        {current.vocabId.exampleTranslation && (
                          <p className="text-xs text-slate-500">
                            {current.vocabId.exampleTranslation}
                          </p>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            speak(
                              current.vocabId?.exampleSentence ?? '',
                              false,
                              classifyCardLanguage(current),
                            )
                          }
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 hover:underline pt-0.5"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                          {locale === 'vi' ? 'Nghe câu ví dụ' : 'Play example'}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Action Footer */}
              {revealed && (
                <div className="bg-slate-50/90 border-t border-slate-100 p-4 space-y-2">
                  <p className="text-center text-[11px] font-bold text-slate-500">
                    {locale === 'vi'
                      ? 'Bạn nhớ từ này mức nào? (Phím 1 · 2 · 3 · 4)'
                      : 'How well did you remember? (Keys 1 · 2 · 3 · 4)'}
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <button
                      type="button"
                      onClick={() => advanceQueue(current, 'again')}
                      className="rounded-2xl bg-rose-500 hover:bg-rose-600 text-white py-2.5 px-2 transition shadow-sm"
                    >
                      <div className="text-xs sm:text-sm font-extrabold">
                        ❌ Chưa nhớ (1)
                      </div>
                      <div className="text-[10px] opacity-90">
                        Lặp lại sau 2 thẻ
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => advanceQueue(current, 'hard')}
                      className="rounded-2xl bg-amber-500 hover:bg-amber-600 text-white py-2.5 px-2 transition shadow-sm"
                    >
                      <div className="text-xs sm:text-sm font-extrabold">
                        🤔 Hơi quên (2)
                      </div>
                      <div className="text-[10px] opacity-90">
                        Lặp lại cuối vòng
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => advanceQueue(current, 'good')}
                      className="rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 px-2 transition shadow-sm"
                    >
                      <div className="text-xs sm:text-sm font-extrabold">
                        ✅ Đã nhớ (3)
                      </div>
                      <div className="text-[10px] opacity-90">
                        Qua thẻ tiếp theo
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => advanceQueue(current, 'easy')}
                      className="rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 px-2 transition shadow-sm"
                    >
                      <div className="text-xs sm:text-sm font-extrabold">
                        ⚡ Rất dễ (4)
                      </div>
                      <div className="text-[10px] opacity-90">
                        Thuộc làu luôn
                      </div>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : mode === 'context' ? (
            /* ==================== MODE 2: REAL-LIFE CONTEXT SCENARIO QUIZ ==================== */
            <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
              {loadingContext && !currentContextQ ? (
                <div className="py-12 text-center space-y-3">
                  <Loader2 className="h-7 w-7 animate-spin text-pink-600 mx-auto" />
                  <p className="text-sm font-bold text-slate-700">
                    {locale === 'vi'
                      ? 'Đang dựng hoàn cảnh giao tiếp thực tế cho các thẻ của bạn...'
                      : 'Generating real-life situations for your flashcards...'}
                  </p>
                  <p className="text-xs text-slate-400">
                    {locale === 'vi'
                      ? 'AI đang tạo bối cảnh đời thực để bạn hình dung và nhớ từ ngay lập tức'
                      : 'Creating vivid everyday scenarios so you picture how each word is used'}
                  </p>
                </div>
              ) : !currentContextQ ? (
                <div className="py-10 text-center space-y-3">
                  <p className="text-sm font-semibold text-slate-600">
                    Chưa tải được hoàn cảnh cho thẻ này.
                  </p>
                  <button
                    type="button"
                    onClick={() => void fetchContextBatch(queue.slice(0, 8), true)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-pink-600 text-white px-4 py-2 text-xs font-bold hover:bg-pink-700"
                  >
                    <RefreshCw className="h-3.5 w-3.5" /> Tạo lại tình huống
                  </button>
                </div>
              ) : (
                <>
                  {/* Top Setting Badge & Fresh Scenario Button */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-pink-50 to-indigo-50 border border-pink-200/80 px-3.5 py-1 text-xs font-extrabold text-pink-800">
                      <span>{currentContextQ.settingEmoji}</span>
                      <span>
                        {locale === 'vi' ? 'Hoàn cảnh:' : 'Setting:'}{' '}
                        {currentContextQ.settingLabelVi}
                      </span>
                    </span>

                    <button
                      type="button"
                      disabled={loadingContext}
                      onClick={() => {
                        setContextSelectedOption(null);
                        setContextCorrect(null);
                        void fetchContextBatch([current], true);
                      }}
                      className="inline-flex items-center gap-1 rounded-full bg-slate-100 hover:bg-slate-200 px-3 py-1 text-[11px] font-bold text-slate-600 transition disabled:opacity-50"
                      title="Tạo một tình huống đời thực khác cho cùng từ này"
                    >
                      <RefreshCw
                        className={`h-3 w-3 ${loadingContext ? 'animate-spin' : ''}`}
                      />
                      {locale === 'vi' ? 'Đổi hoàn cảnh khác' : 'New Scenario'}
                    </button>
                  </div>

                  {/* Vivid Vietnamese Situation Card */}
                  <div className="rounded-2xl bg-amber-50/80 border border-amber-200/80 p-4 space-y-1">
                    <p className="text-[11px] font-extrabold uppercase tracking-wide text-amber-800">
                      🎬{' '}
                      {locale === 'vi'
                        ? 'Hãy hình dung tình huống này:'
                        : 'Picture this real-life moment:'}
                    </p>
                    <p className="text-sm sm:text-base font-semibold text-amber-950 leading-relaxed">
                      {currentContextQ.situationVi}
                    </p>
                  </div>

                  {/* Dialogue Sentence with Highlighted Blank (or Filled Answer) */}
                  <div className="rounded-2xl bg-slate-50 border border-slate-200/90 p-5 text-center space-y-2.5">
                    <p className="text-lg sm:text-xl font-extrabold text-slate-900 leading-relaxed">
                      {contextSelectedOption ? (
                        <ClickableText
                          text={currentContextQ.fullSentence}
                          language={currentContextQ.language}
                          contextSentence={currentContextQ.fullSentence}
                          wordClassName="underline decoration-dotted decoration-slate-300 underline-offset-4 hover:decoration-pink-500"
                        />
                      ) : (
                        currentContextQ.sentenceWithBlank
                          .split(/(_{3,})/g)
                          .map((part, i) =>
                            /^_{3,}$/.test(part) ? (
                              <span
                                key={i}
                                className="inline-block align-baseline mx-1 rounded-xl border-2 border-dashed border-pink-400 bg-pink-50 px-4 py-0.5 text-pink-600 font-black"
                              >
                                ???
                              </span>
                            ) : (
                              <ClickableText
                                key={i}
                                text={part}
                                language={currentContextQ.language}
                                contextSentence={currentContextQ.fullSentence}
                                wordClassName="underline decoration-dotted decoration-slate-300 underline-offset-4 hover:decoration-pink-500"
                              />
                            ),
                          )
                      )}
                    </p>

                    {contextSelectedOption ? (
                      <div className="space-y-2 pt-1">
                        <p className="text-xs sm:text-sm font-semibold text-emerald-800">
                          🇻🇳 {currentContextQ.fullSentenceVi}
                        </p>
                        <div className="flex flex-wrap justify-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              speak(
                                currentContextQ.fullSentence,
                                false,
                                currentContextQ.language,
                              )
                            }
                            className="inline-flex items-center gap-1 rounded-full bg-blue-50 hover:bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700"
                          >
                            <Volume2 className="h-3.5 w-3.5" /> Nghe cả câu 1x
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              speak(
                                currentContextQ.fullSentence,
                                true,
                                currentContextQ.language,
                              )
                            }
                            className="inline-flex items-center gap-1 rounded-full bg-slate-200/70 hover:bg-slate-200 px-2.5 py-1 text-xs font-bold text-slate-700"
                          >
                            0.7x
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onPracticeSpeech(currentContextQ.fullSentence)
                            }
                            className="inline-flex items-center gap-1 rounded-full bg-pink-50 hover:bg-pink-100 px-3 py-1 text-xs font-bold text-pink-700"
                          >
                            <Mic className="h-3.5 w-3.5" /> Tập nói câu này
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-[11px] text-slate-400">
                        👆 Bấm vào từ bất kỳ trong câu để tra nghĩa · Chọn từ đúng điền vào ô trống (Phím 1–4)
                      </p>
                    )}
                  </div>

                  {/* 4 Choices */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {currentContextQ.options.map((opt, idx) => {
                      const isPicked = contextSelectedOption === opt;
                      const isRightOpt =
                        normalizeAnswer(opt) ===
                        normalizeAnswer(currentContextQ.correctOption);

                      let cls =
                        'bg-white border-slate-200 text-slate-800 hover:border-pink-400 hover:bg-pink-50/40';
                      if (contextSelectedOption) {
                        if (isRightOpt) {
                          cls =
                            'bg-emerald-50 border-emerald-500 text-emerald-900 ring-2 ring-emerald-200';
                        } else if (isPicked && !isRightOpt) {
                          cls =
                            'bg-rose-50 border-rose-500 text-rose-900 ring-2 ring-rose-200';
                        } else {
                          cls = 'bg-slate-50/60 border-slate-200 text-slate-400';
                        }
                      }

                      return (
                        <button
                          key={`${opt}-${idx}`}
                          type="button"
                          disabled={Boolean(contextSelectedOption)}
                          onClick={() => handleContextPick(opt)}
                          className={`rounded-2xl border p-3.5 text-left transition flex items-center gap-3 ${cls}`}
                        >
                          <span className="shrink-0 h-6 w-6 rounded-full bg-slate-100 border border-slate-200 text-xs font-extrabold flex items-center justify-center text-slate-600">
                            {idx + 1}
                          </span>
                          <span className="text-sm sm:text-base font-extrabold">
                            {opt}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Explanation + Next Button */}
                  {contextSelectedOption && (
                    <div
                      className={`rounded-2xl p-4 space-y-2.5 ${
                        contextCorrect
                          ? 'bg-emerald-50 border border-emerald-200'
                          : 'bg-rose-50 border border-rose-200'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs sm:text-sm font-extrabold">
                          {contextCorrect ? (
                            <>
                              <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                              <span className="text-emerald-900">
                                Chính xác! “{currentContextQ.correctOption}” (
                                {currentContextQ.translation})
                              </span>
                            </>
                          ) : (
                            <>
                              <XCircle className="h-5 w-5 text-rose-600 shrink-0" />
                              <span className="text-rose-900">
                                Đáp án đúng là “{currentContextQ.correctOption}”
                                ({currentContextQ.translation}) — sẽ lặp lại sau
                                2 câu!
                              </span>
                            </>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            advanceQueue(
                              current,
                              contextCorrect ? 'good' : 'again',
                            )
                          }
                          className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 text-xs font-extrabold transition shrink-0"
                        >
                          {locale === 'vi' ? 'Câu tiếp (Enter) →' : 'Next →'}
                        </button>
                      </div>

                      {currentContextQ.usageTipVi && (
                        <p className="text-xs text-slate-700 leading-relaxed bg-white/80 rounded-xl px-3 py-2 border border-white">
                          💡 <span className="font-bold">Mẹo hiểu nhanh:</span>{' '}
                          {currentContextQ.usageTipVi}
                        </p>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          ) : mode === 'quiz' ? (
            /* ==================== MODE 2: 4-CHOICE QUIZ ==================== */
            <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
              <div className="text-center space-y-2">
                <span className="inline-block rounded-full bg-blue-50 text-blue-700 px-3 py-0.5 text-[11px] font-extrabold">
                  🎯{' '}
                  {reverseDirection
                    ? 'Chọn từ ngoại ngữ đúng với nghĩa này'
                    : 'Chọn nghĩa tiếng Việt đúng nhất'}
                </span>
                <p className="text-2xl sm:text-3xl font-black text-slate-900">
                  {reverseDirection
                    ? current.vocabId?.translation
                    : current.vocabId?.term}
                </p>
                {!reverseDirection && current.vocabId?.phonetic && (
                  <p className="text-sm font-mono text-rose-600">
                    {current.vocabId.phonetic}
                  </p>
                )}
                {!reverseDirection && (
                  <div className="flex justify-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        speak(
                          current.vocabId?.term ?? '',
                          false,
                          classifyCardLanguage(current),
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-full bg-blue-50 hover:bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700"
                    >
                      <Volume2 className="h-3.5 w-3.5" /> Nghe lại
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        speak(
                          current.vocabId?.term ?? '',
                          true,
                          classifyCardLanguage(current),
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-full bg-slate-100 hover:bg-slate-200 px-2.5 py-1 text-xs font-bold text-slate-700"
                    >
                      0.7x
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {quizOptions.map((opt, idx) => {
                  const isPicked = quizSelectedId === opt._id;
                  const isRightOpt = opt._id === current._id;

                  let cls =
                    'bg-slate-50 border-slate-200 text-slate-800 hover:border-indigo-400 hover:bg-indigo-50/50';
                  if (quizSelectedId) {
                    if (isRightOpt) {
                      cls =
                        'bg-emerald-50 border-emerald-500 text-emerald-900 ring-2 ring-emerald-200';
                    } else if (isPicked && !isRightOpt) {
                      cls =
                        'bg-rose-50 border-rose-500 text-rose-900 ring-2 ring-rose-200';
                    } else {
                      cls = 'bg-slate-50/60 border-slate-200 text-slate-400';
                    }
                  }

                  return (
                    <button
                      key={opt._id}
                      type="button"
                      disabled={Boolean(quizSelectedId)}
                      onClick={() => handleQuizPick(opt)}
                      className={`rounded-2xl border p-4 text-left transition flex items-start gap-3 ${cls}`}
                    >
                      <span className="shrink-0 h-6 w-6 rounded-full bg-white border border-slate-200 text-xs font-extrabold flex items-center justify-center text-slate-600">
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-extrabold leading-snug">
                          {reverseDirection
                            ? opt.vocabId?.term
                            : opt.vocabId?.translation}
                        </p>
                        {reverseDirection && opt.vocabId?.phonetic && (
                          <p className="text-xs font-mono text-slate-500 mt-0.5">
                            {opt.vocabId.phonetic}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {quizSelectedId && (
                <div
                  className={`rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 ${
                    quizCorrect
                      ? 'bg-emerald-50 border border-emerald-200'
                      : 'bg-rose-50 border border-rose-200'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs sm:text-sm font-extrabold">
                    {quizCorrect ? (
                      <>
                        <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                        <span className="text-emerald-900">
                          Chính xác! {current.vocabId?.term} ={' '}
                          {current.vocabId?.translation}
                        </span>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-5 w-5 text-rose-600 shrink-0" />
                        <span className="text-rose-900">
                          Chưa đúng — Đáp án:{' '}
                          <span className="underline">
                            {reverseDirection
                              ? current.vocabId?.term
                              : current.vocabId?.translation}
                          </span>{' '}
                          (sẽ tự lặp lại sau 2 câu!)
                        </span>
                      </>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      advanceQueue(current, quizCorrect ? 'good' : 'again')
                    }
                    className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 text-xs font-extrabold transition"
                  >
                    {locale === 'vi' ? 'Câu tiếp (Enter) →' : 'Next →'}
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* ==================== MODE 3: LISTEN & TYPE RECALL ==================== */
            <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
              <div className="text-center space-y-2">
                <span className="inline-block rounded-full bg-violet-50 text-violet-700 px-3 py-0.5 text-[11px] font-extrabold">
                  ⌨️ Nghe phát âm & gõ lại từ đúng để nhớ mặt chữ
                </span>
                <p className="text-xl sm:text-2xl font-extrabold text-emerald-800">
                  🇻🇳 {current.vocabId?.translation}
                </p>
                {current.vocabId?.phonetic && (
                  <p className="text-xs sm:text-sm font-mono text-rose-600">
                    {current.vocabId.phonetic}
                  </p>
                )}

                <div className="flex flex-wrap justify-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => speak(current.vocabId?.term ?? '', false)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 hover:bg-blue-100 px-3.5 py-1.5 text-xs font-bold text-blue-700"
                  >
                    <Volume2 className="h-3.5 w-3.5" /> Nghe 1x
                  </button>
                  <button
                    type="button"
                    onClick={() => speak(current.vocabId?.term ?? '', true)}
                    className="inline-flex items-center gap-1 rounded-full bg-slate-100 hover:bg-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700"
                  >
                    <Gauge className="h-3.5 w-3.5 text-amber-600" /> Nghe chậm
                    0.7x
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setTypingHintLevel((lvl) =>
                        Math.min(
                          (current.vocabId?.term || '').length,
                          lvl + 2,
                        ),
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-full bg-amber-50 hover:bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-800"
                  >
                    <HelpCircle className="h-3.5 w-3.5" /> Gợi ý chữ
                  </button>
                </div>

                {typingHintDisplay && (
                  <p className="text-base font-mono font-black tracking-widest text-indigo-700 pt-1">
                    {typingHintDisplay}
                  </p>
                )}
              </div>

              <form
                onSubmit={handleTypingSubmit}
                className="flex flex-col sm:flex-row gap-2 max-w-lg mx-auto"
              >
                <input
                  ref={typingInputRef}
                  type="text"
                  disabled={typingFeedback !== 'idle'}
                  value={typedAnswer}
                  onChange={(e) => setTypedAnswer(e.target.value)}
                  placeholder={
                    locale === 'vi'
                      ? 'Gõ từ ngoại ngữ tại đây rồi bấm Enter...'
                      : 'Type the word and press Enter...'
                  }
                  className="flex-1 rounded-2xl border border-slate-300 px-4 py-3 text-sm font-bold text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-50"
                />
                {typingFeedback === 'idle' && (
                  <button
                    type="submit"
                    disabled={!typedAnswer.trim()}
                    className="rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white px-5 py-3 text-xs sm:text-sm font-extrabold transition"
                  >
                    Kiểm tra
                  </button>
                )}
              </form>

              {typingFeedback === 'idle' && (
                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => setTypingFeedback('wrong')}
                    className="text-xs font-bold text-slate-400 hover:text-rose-600 hover:underline"
                  >
                    Không nhớ? Hiện đáp án & lặp lại sau
                  </button>
                </div>
              )}

              {typingFeedback !== 'idle' && (
                <div
                  className={`rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 max-w-lg mx-auto ${
                    typingFeedback === 'correct'
                      ? 'bg-emerald-50 border border-emerald-200'
                      : 'bg-rose-50 border border-rose-200'
                  }`}
                >
                  <div className="space-y-0.5">
                    <p
                      className={`text-sm font-extrabold ${
                        typingFeedback === 'correct'
                          ? 'text-emerald-800'
                          : 'text-rose-800'
                      }`}
                    >
                      {typingFeedback === 'correct'
                        ? '✅ Chuẩn xác 100%!'
                        : `❌ Đáp án đúng: ${current.vocabId?.term}`}
                    </p>
                    {typingFeedback === 'wrong' && (
                      <p className="text-xs text-rose-700">
                        Từ này sẽ tự động quay lại sau 2 câu để bạn gõ lại cho
                        thuộc!
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      advanceQueue(
                        current,
                        typingFeedback === 'correct' ? 'good' : 'again',
                      )
                    }
                    className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 text-xs font-extrabold transition"
                  >
                    Tiếp tục →
                  </button>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
