'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookmarkCheck,
  BookmarkPlus,
  BookMarked,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Headphones,
  Loader2,
  MessageSquare,
  Mic,
  MicOff,
  PhoneCall,
  Play,
  RefreshCw,
  Search,
  Send,
  Sparkles,
  Trophy,
  Volume2,
  Wand2,
  Zap,
} from 'lucide-react';
import { LiveVoiceRoleplayPanel } from '@/components/LiveVoiceRoleplayPanel';
import { PigCoachMascot, type PigMood } from '@/components/PigCoachMascot';
import { PostCallSummaryCard } from '@/components/PostCallSummaryCard';
import { ClickableText } from '@/components/WordLookupProvider';
import { api } from '@/lib/api';
import type {
  AiVoiceMood,
  CallSummaryReport,
  Locale,
  ReflexEvaluateResponse,
  RoleplayCategory,
  RoleplayCategoryMeta,
  RoleplayLanguage,
  RoleplayPersonality,
  RoleplayScenario,
  RoleplayTurnResponse,
  SpeechEvaluation,
  WordPronunciationItem,
} from '@/lib/types';

interface RoleplayStudioViewProps {
  locale: Locale;
  token: string;
  initialPracticePhrase?: string;
  onAnalyzeAudio: (
    targetText: string,
    audioBase64: string,
    mimeType: string,
    language?: string,
  ) => Promise<SpeechEvaluation>;
  onWordSavedToSrs: () => Promise<void> | void;
  onXpUpdated: () => Promise<void> | void;
}

type StudioTab = 'roleplay' | 'live' | 'phrases' | 'drills';
type DrillSubTab = 'shadowing' | 'reflex';

interface ChatMessage {
  id: string;
  role: 'ai' | 'user';
  text: string;
  phonetic?: string;
  translationVi?: string;
  directReplyVi?: string;
  voiceMood?: AiVoiceMood;
  coaching?: RoleplayTurnResponse;
}

const PERSONALITY_OPTIONS: Array<{
  key: RoleplayPersonality;
  emoji: string;
  labelVi: string;
  labelEn: string;
  descVi: string;
  activeClass: string;
}> = [
  {
    key: 'natural',
    emoji: '🌿',
    labelVi: 'Tự nhiên',
    labelEn: 'Natural',
    descVi: 'Như nói chuyện ngoài đời',
    activeClass: 'bg-slate-900 text-white border-slate-900',
  },
  {
    key: 'teasing',
    emoji: '😏',
    labelVi: 'Cợt nhả',
    labelEn: 'Teasing',
    descVi: 'Trêu nhẹ, lầy lội kiểu bạn thân',
    activeClass: 'bg-pink-600 text-white border-pink-600',
  },
  {
    key: 'excited',
    emoji: '🤩',
    labelVi: 'Thích thú',
    labelEn: 'Excited',
    descVi: 'Hào hứng, siêu năng lượng',
    activeClass: 'bg-amber-500 text-white border-amber-500',
  },
  {
    key: 'serious',
    emoji: '🧐',
    labelVi: 'Nghiêm túc',
    labelEn: 'Serious',
    descVi: 'Thẳng thắn, chuẩn mực chuyên nghiệp',
    activeClass: 'bg-indigo-700 text-white border-indigo-700',
  },
  {
    key: 'playful',
    emoji: '😄',
    labelVi: 'Đùa vui',
    labelEn: 'Playful',
    descVi: 'Hài hước, pha trò dí dỏm',
    activeClass: 'bg-emerald-600 text-white border-emerald-600',
  },
];

const VOICE_MOOD_META: Record<
  AiVoiceMood,
  { emoji: string; labelVi: string; labelEn: string; badgeClass: string; pitch: number; rate: number }
> = {
  teasing: {
    emoji: '😏',
    labelVi: 'Cợt nhả',
    labelEn: 'Teasing',
    badgeClass: 'bg-pink-100 text-pink-800 border-pink-200',
    pitch: 1.08,
    rate: 0.99,
  },
  excited: {
    emoji: '🤩',
    labelVi: 'Thích thú',
    labelEn: 'Excited',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
    pitch: 1.15,
    rate: 1.07,
  },
  serious: {
    emoji: '🧐',
    labelVi: 'Nghiêm túc',
    labelEn: 'Serious',
    badgeClass: 'bg-slate-200 text-slate-800 border-slate-300',
    pitch: 0.88,
    rate: 0.92,
  },
  playful: {
    emoji: '😄',
    labelVi: 'Đùa vui',
    labelEn: 'Playful',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    pitch: 1.12,
    rate: 1.03,
  },
  surprised: {
    emoji: '😮',
    labelVi: 'Ngạc nhiên',
    labelEn: 'Surprised',
    badgeClass: 'bg-purple-100 text-purple-800 border-purple-200',
    pitch: 1.18,
    rate: 1.05,
  },
  warm: {
    emoji: '🌿',
    labelVi: 'Tự nhiên',
    labelEn: 'Natural',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    pitch: 1.0,
    rate: 0.98,
  },
};

function personalityToMood(p: RoleplayPersonality): AiVoiceMood {
  return p === 'natural' ? 'warm' : p;
}

const LANG_OPTIONS: Array<{
  code: 'all' | RoleplayLanguage;
  flag: string;
  labelVi: string;
  labelEn: string;
}> = [
  { code: 'all', flag: '🌍', labelVi: 'Tất cả', labelEn: 'All' },
  { code: 'en', flag: '🇬🇧', labelVi: 'Tiếng Anh', labelEn: 'English' },
  { code: 'zh', flag: '🇨🇳', labelVi: 'Tiếng Trung', labelEn: 'Chinese' },
  { code: 'ja', flag: '🇯🇵', labelVi: 'Tiếng Nhật', labelEn: 'Japanese' },
];

const LEVEL_PRESETS: Record<RoleplayLanguage, string[]> = {
  en: ['A2', 'B1', 'B2', 'C1'],
  zh: ['HSK 2', 'HSK 3', 'HSK 4', 'HSK 5'],
  ja: ['N5', 'N4', 'N3', 'N2'],
};

function getSpeechLang(lang: RoleplayLanguage): string {
  if (lang === 'zh') return 'zh-CN';
  if (lang === 'ja') return 'ja-JP';
  return 'en-US';
}

function getLangBadge(lang: RoleplayLanguage): { flag: string; label: string } {
  if (lang === 'zh') return { flag: '🇨🇳', label: '中文' };
  if (lang === 'ja') return { flag: '🇯🇵', label: '日本語' };
  return { flag: '🇬🇧', label: 'EN' };
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = String(reader.result || '');
      const idx = result.indexOf(',');
      resolve(idx >= 0 ? result.slice(idx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Failed to read audio recording'));
    reader.readAsDataURL(blob);
  });
}

function scoreColorClass(score: number): string {
  if (score >= 85) return 'bg-emerald-100 text-emerald-800 border-emerald-200';
  if (score >= 65) return 'bg-amber-100 text-amber-800 border-amber-200';
  return 'bg-rose-100 text-rose-800 border-rose-200';
}

function WordAnalysisChips({
  items,
  locale,
}: {
  items: WordPronunciationItem[];
  locale: Locale;
}) {
  if (!items || items.length === 0) return null;
  const issueItems = items.filter((w) => w.status !== 'correct');

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1.5">
        {items.map((w, idx) => {
          const cls =
            w.status === 'correct'
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : w.status === 'mispronounced'
                ? 'bg-amber-50 text-amber-800 border-amber-300 font-semibold'
                : 'bg-rose-50 text-rose-700 border-rose-200 line-through';
          return (
            <span
              key={`${w.word}-${idx}`}
              title={w.tip || (w.ipa ? `/${w.ipa}/` : undefined)}
              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-xs ${cls}`}
            >
              <span>{w.word}</span>
              {w.ipa && w.status !== 'correct' && (
                <span className="text-[10px] opacity-80">/{w.ipa}/</span>
              )}
            </span>
          );
        })}
      </div>

      {issueItems.length > 0 && (
        <div className="rounded-xl bg-amber-50/80 border border-amber-200/80 p-2.5 space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-wide text-amber-800">
            {locale === 'vi'
              ? 'Âm tiết / từ cần chỉnh phát âm'
              : 'Pronunciation fixes'}
          </p>
          {issueItems.slice(0, 4).map((w, idx) => (
            <div key={`tip-${w.word}-${idx}`} className="text-xs text-slate-700">
              <span className="font-bold text-amber-900">{w.word}</span>
              {w.ipa ? (
                <span className="ml-1 font-mono text-[11px] text-amber-700">
                  /{w.ipa}/
                </span>
              ) : null}
              {w.spokenAs ? (
                <span className="ml-1 text-slate-500">
                  ({locale === 'vi' ? 'nghe giống' : 'heard'}: &ldquo;{w.spokenAs}&rdquo;)
                </span>
              ) : null}
              {w.tip ? <span className="ml-1">— {w.tip}</span> : null}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function RoleplayStudioView({
  locale,
  token,
  initialPracticePhrase,
  onAnalyzeAudio,
  onWordSavedToSrs,
  onXpUpdated,
}: RoleplayStudioViewProps) {
  // ===== Scenario Hub State =====
  const [scenarios, setScenarios] = useState<RoleplayScenario[]>([]);
  const [categories, setCategories] = useState<RoleplayCategoryMeta[]>([]);
  const [loadingHub, setLoadingHub] = useState(true);
  const [hubError, setHubError] = useState<string | null>(null);
  const [langFilter, setLangFilter] = useState<'all' | RoleplayLanguage>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | RoleplayCategory>(
    'all',
  );
  const [searchQuery, setSearchQuery] = useState('');

  // Custom AI scenario generator
  const [customTopic, setCustomTopic] = useState('');
  const [customLang, setCustomLang] = useState<RoleplayLanguage>('en');
  const [customLevel, setCustomLevel] = useState('B1');
  const [generatingCustom, setGeneratingCustom] = useState(false);
  const [customError, setCustomError] = useState<string | null>(null);

  useEffect(() => {
    if (!initialPracticePhrase?.trim()) return;
    const phrase = initialPracticePhrase.trim();
    const detected: RoleplayLanguage = /[\u3040-\u30ff]/.test(phrase)
      ? 'ja'
      : /[\u4e00-\u9fff]/.test(phrase)
        ? 'zh'
        : 'en';
    setActiveScenario(null);
    setCustomLang(detected);
    setCustomLevel(LEVEL_PRESETS[detected][1] ?? LEVEL_PRESETS[detected][0]);
    setCustomTopic(
      locale === 'vi'
        ? `Giao tiếp thực tế sử dụng câu: "${phrase}"`
        : `Real-life conversation using: "${phrase}"`,
    );
  }, [initialPracticePhrase, locale]);

  // ===== Active Scenario Workspace =====
  const [activeScenario, setActiveScenario] = useState<RoleplayScenario | null>(
    null,
  );
  const [studioTab, setStudioTab] = useState<StudioTab>('roleplay');
  const [drillSubTab, setDrillSubTab] = useState<DrillSubTab>('shadowing');

  // Shared audio & mascot state
  const [isRecording, setIsRecording] = useState(false);
  const [recordingContext, setRecordingContext] = useState<
    'roleplay' | 'shadowing' | 'reflex' | null
  >(null);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [audioLevel, setAudioLevel] = useState(0);
  const [isSpeakingTts, setIsSpeakingTts] = useState(false);
  const [xpBanner, setXpBanner] = useState<string | null>(null);

  // Roleplay chat state
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [suggestedReplies, setSuggestedReplies] = useState<
    Array<{ text: string; translationVi: string }>
  >([]);
  const [goalProgress, setGoalProgress] = useState(0);
  const [roleplayBonusClaimed, setRoleplayBonusClaimed] = useState(false);
  const [roleplayInput, setRoleplayInput] = useState('');
  const [sendingTurn, setSendingTurn] = useState(false);
  const [roleplayError, setRoleplayError] = useState<string | null>(null);
  const [roleplaySummary, setRoleplaySummary] =
    useState<CallSummaryReport | null>(null);
  const [loadingRoleplaySummary, setLoadingRoleplaySummary] = useState(false);
  const [roleplaySummaryError, setRoleplaySummaryError] = useState<
    string | null
  >(null);
  const [showTranslations, setShowTranslations] = useState(true);
  const [autoSpeakAi, setAutoSpeakAi] = useState(true);
  const [personality, setPersonality] = useState<RoleplayPersonality>('teasing');
  const [directVietnameseCoach, setDirectVietnameseCoach] = useState(true);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>(
    [],
  );
  const [selectedVoiceURI, setSelectedVoiceURI] = useState<string>('');

  // Phrasebook state
  const [savingPhrase, setSavingPhrase] = useState<string | null>(null);
  const [savedPhrases, setSavedPhrases] = useState<Record<string, boolean>>({});

  // Shadowing drill state
  const [shadowIndex, setShadowIndex] = useState(0);
  const [shadowProcessing, setShadowProcessing] = useState(false);
  const [shadowResults, setShadowResults] = useState<
    Record<number, SpeechEvaluation>
  >({});
  const [shadowError, setShadowError] = useState<string | null>(null);
  const [shadowCompletedXp, setShadowCompletedXp] = useState<number | null>(null);

  // Reflex drill state
  const [reflexIndex, setReflexIndex] = useState(0);
  const [reflexTimer, setReflexTimer] = useState<number | null>(null);
  const [reflexShowHint, setReflexShowHint] = useState(false);
  const [reflexTextInput, setReflexTextInput] = useState('');
  const [reflexProcessing, setReflexProcessing] = useState(false);
  const [reflexResults, setReflexResults] = useState<
    Record<number, ReflexEvaluateResponse>
  >({});
  const [reflexError, setReflexError] = useState<string | null>(null);
  const [reflexCompletedXp, setReflexCompletedXp] = useState<number | null>(null);

  // Refs for MediaRecorder, AudioContext, timers, chat scroll
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRafRef = useRef<number | null>(null);
  const recordIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const chatBottomRef = useRef<HTMLDivElement | null>(null);

  const showXpToast = useCallback((msg: string) => {
    setXpBanner(msg);
    setTimeout(() => {
      setXpBanner((curr) => (curr === msg ? null : curr));
    }, 3500);
  }, []);

  const stopRecordingHardware = useCallback(() => {
    if (recordIntervalRef.current) {
      clearInterval(recordIntervalRef.current);
      recordIntervalRef.current = null;
    }
    if (analyserRafRef.current !== null) {
      cancelAnimationFrame(analyserRafRef.current);
      analyserRafRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    setAudioLevel(0);
    setIsRecording(false);
    setRecordingContext(null);
  }, []);

  // Load scenarios from backend
  const fetchScenarios = useCallback(async () => {
    setLoadingHub(true);
    setHubError(null);
    try {
      const res = await api.listRoleplayScenarios({
        language: langFilter === 'all' ? undefined : langFilter,
        category: categoryFilter === 'all' ? undefined : categoryFilter,
        q: searchQuery.trim() || undefined,
      });
      setCategories(res.categories);
      setScenarios(res.scenarios);
    } catch (err) {
      setHubError(
        err instanceof Error
          ? err.message
          : locale === 'vi'
            ? 'Không tải được danh sách tình huống'
            : 'Failed to load scenarios',
      );
    } finally {
      setLoadingHub(false);
    }
  }, [langFilter, categoryFilter, searchQuery, locale]);

  useEffect(() => {
    const t = setTimeout(() => {
      void fetchScenarios();
    }, 150);
    return () => clearTimeout(t);
  }, [fetchScenarios]);

  // Cleanup hardware & TTS on unmount
  useEffect(() => {
    return () => {
      stopRecordingHardware();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [stopRecordingHardware]);

  // Reflex countdown tick
  useEffect(() => {
    if (reflexTimer === null || reflexTimer <= 0) return;
    const id = setTimeout(() => {
      setReflexTimer((prev) => (prev !== null && prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearTimeout(id);
  }, [reflexTimer]);

  // Load browser TTS voices so user can switch between multiple voices
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        setAvailableVoices(voices);
      }
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  // Auto-scroll chat when new messages arrive
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, sendingTurn]);

  const pickVoice = useCallback(
    (langPrefix: string, preferredURI?: string): SpeechSynthesisVoice | null => {
      if (availableVoices.length === 0) return null;
      if (preferredURI) {
        const exact = availableVoices.find((v) => v.voiceURI === preferredURI);
        if (exact) return exact;
      }
      const lower = langPrefix.toLowerCase();
      const short = lower.split('-')[0];
      return (
        availableVoices.find((v) => v.lang.toLowerCase() === lower) ||
        availableVoices.find((v) => v.lang.toLowerCase().startsWith(short)) ||
        null
      );
    },
    [availableVoices],
  );

  const speakText = useCallback(
    (
      text: string,
      lang: RoleplayLanguage,
      rateOverride?: number,
      mood?: AiVoiceMood,
    ) => {
      if (
        !text.trim() ||
        typeof window === 'undefined' ||
        !('speechSynthesis' in window)
      ) {
        return;
      }
      window.speechSynthesis.cancel();
      const prosody = VOICE_MOOD_META[mood ?? personalityToMood(personality)];
      const speechLang = getSpeechLang(lang);
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = speechLang;
      const chosen = pickVoice(speechLang, selectedVoiceURI);
      if (chosen) utterance.voice = chosen;
      utterance.pitch = prosody.pitch;
      utterance.rate = rateOverride ?? prosody.rate;
      utterance.onstart = () => setIsSpeakingTts(true);
      utterance.onend = () => setIsSpeakingTts(false);
      utterance.onerror = () => setIsSpeakingTts(false);
      window.speechSynthesis.speak(utterance);
    },
    [personality, pickVoice, selectedVoiceURI],
  );

  const speakVietnamese = useCallback(
    (text: string, mood?: AiVoiceMood) => {
      if (
        !text.trim() ||
        typeof window === 'undefined' ||
        !('speechSynthesis' in window)
      ) {
        return;
      }
      window.speechSynthesis.cancel();
      const prosody = VOICE_MOOD_META[mood ?? personalityToMood(personality)];
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'vi-VN';
      const viVoice = pickVoice('vi-VN');
      if (viVoice) utterance.voice = viVoice;
      utterance.pitch = prosody.pitch;
      utterance.rate = Math.min(1.15, prosody.rate + 0.02);
      utterance.onstart = () => setIsSpeakingTts(true);
      utterance.onend = () => setIsSpeakingTts(false);
      utterance.onerror = () => setIsSpeakingTts(false);
      window.speechSynthesis.speak(utterance);
    },
    [personality, pickVoice],
  );

  const speakBilingualReply = useCallback(
    (
      directReplyVi: string | undefined,
      targetText: string,
      lang: RoleplayLanguage,
      mood?: AiVoiceMood,
    ) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        return;
      }
      window.speechSynthesis.cancel();
      const prosody = VOICE_MOOD_META[mood ?? personalityToMood(personality)];
      const speechLang = getSpeechLang(lang);
      const viClean = (directReplyVi ?? '').trim();
      const targetClean = targetText.trim();

      const buildTargetUtterance = () => {
        const u = new SpeechSynthesisUtterance(targetClean);
        u.lang = speechLang;
        const chosen = pickVoice(speechLang, selectedVoiceURI);
        if (chosen) u.voice = chosen;
        u.pitch = prosody.pitch;
        u.rate = prosody.rate;
        u.onstart = () => setIsSpeakingTts(true);
        u.onend = () => setIsSpeakingTts(false);
        u.onerror = () => setIsSpeakingTts(false);
        return u;
      };

      if (viClean) {
        const uVi = new SpeechSynthesisUtterance(viClean);
        uVi.lang = 'vi-VN';
        const viVoice = pickVoice('vi-VN');
        if (viVoice) uVi.voice = viVoice;
        uVi.pitch = prosody.pitch;
        uVi.rate = Math.min(1.15, prosody.rate + 0.02);
        uVi.onstart = () => setIsSpeakingTts(true);
        uVi.onend = () => {
          if (targetClean) {
            window.speechSynthesis.speak(buildTargetUtterance());
          } else {
            setIsSpeakingTts(false);
          }
        };
        uVi.onerror = () => {
          if (targetClean) {
            window.speechSynthesis.speak(buildTargetUtterance());
          } else {
            setIsSpeakingTts(false);
          }
        };
        window.speechSynthesis.speak(uVi);
      } else if (targetClean) {
        window.speechSynthesis.speak(buildTargetUtterance());
      }
    },
    [personality, pickVoice, selectedVoiceURI],
  );

  // Open a scenario into any of the 3 modes
  const openScenario = useCallback(
    (
      scenario: RoleplayScenario,
      initialTab: StudioTab = 'roleplay',
      initialDrill: DrillSubTab = 'shadowing',
    ) => {
      stopRecordingHardware();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setActiveScenario(scenario);
      setSelectedVoiceURI('');
      setStudioTab(initialTab);
      setDrillSubTab(initialDrill);

      // Initialize roleplay conversation
      setMessages([
        {
          id: `open-${Date.now()}`,
          role: 'ai',
          text: scenario.openingLine,
          phonetic: scenario.openingPhonetic,
          translationVi: scenario.openingTranslationVi,
        },
      ]);
      setSuggestedReplies(scenario.starterSuggestions ?? []);
      setGoalProgress(10);
      setRoleplayBonusClaimed(false);
      setRoleplayInput('');
      setRoleplayError(null);
      setRoleplaySummary(null);
      setRoleplaySummaryError(null);
      setLoadingRoleplaySummary(false);

      // Reset phrasebook & drills
      setSavedPhrases({});
      setShadowIndex(0);
      setShadowResults({});
      setShadowError(null);
      setShadowCompletedXp(null);

      setReflexIndex(0);
      setReflexTimer(null);
      setReflexShowHint(false);
      setReflexTextInput('');
      setReflexResults({});
      setReflexError(null);
      setReflexCompletedXp(null);

      if (initialTab === 'roleplay' && autoSpeakAi) {
        setTimeout(() => {
          speakText(scenario.openingLine, scenario.language, 1);
        }, 250);
      }
    },
    [autoSpeakAi, speakText, stopRecordingHardware],
  );

  const handleGenerateCustomScenario = async (e: React.FormEvent) => {
    e.preventDefault();
    const topic = customTopic.trim();
    if (!topic) return;
    setGeneratingCustom(true);
    setCustomError(null);
    try {
      const created = await api.generateCustomRoleplayScenario(token, {
        topic,
        language: customLang,
        level: customLevel,
      });
      setCustomTopic('');
      openScenario(created, 'roleplay');
    } catch (err) {
      setCustomError(
        err instanceof Error
          ? err.message
          : locale === 'vi'
            ? 'Không tạo được tình huống AI'
            : 'Failed to generate custom scenario',
      );
    } finally {
      setGeneratingCustom(false);
    }
  };

  // ===== Roleplay Turn Submission =====
  const submitRoleplayTurn = useCallback(
    async (payload: {
      userText?: string;
      audioBase64?: string;
      mimeType?: string;
    }) => {
      if (!activeScenario || sendingTurn) return;
      setSendingTurn(true);
      setRoleplayError(null);

      try {
        const history = messages.slice(-10).map((m) => ({
          role: m.role,
          text: m.text,
        }));

        const res = await api.sendRoleplayTurn(token, {
          scenarioId: activeScenario.id,
          scenarioTitle: activeScenario.titleEn,
          aiRole: `${activeScenario.aiPersona.name} (${activeScenario.aiPersona.roleEn})`,
          userRole: activeScenario.userRoleEn,
          goal: activeScenario.goalEn,
          language: activeScenario.language,
          feedbackLanguage: locale,
          personality,
          directVietnameseCoach,
          userText: payload.userText,
          audioBase64: payload.audioBase64,
          mimeType: payload.mimeType,
          history,
        });

        const now = Date.now();
        setMessages((prev) => [
          ...prev,
          {
            id: `user-${now}`,
            role: 'user',
            text: res.userTranscript || payload.userText || '...',
            coaching: res,
          },
          {
            id: `ai-${now + 1}`,
            role: 'ai',
            text: res.aiReply,
            phonetic: res.aiReplyPhonetic,
            translationVi: res.aiReplyTranslationVi,
            directReplyVi: res.aiDirectReplyVi,
            voiceMood: res.aiVoiceMood,
          },
        ]);

        setSuggestedReplies(res.suggestedReplies ?? []);
        setGoalProgress((prev) => Math.max(prev, res.goalProgress));
        setRoleplayInput('');

        if (res.xpEarned > 0) {
          showXpToast(`+${res.xpEarned} XP`);
          void onXpUpdated();
        }

        if (autoSpeakAi && (res.aiDirectReplyVi || res.aiReply)) {
          speakBilingualReply(
            directVietnameseCoach ? res.aiDirectReplyVi : '',
            res.aiReply,
            activeScenario.language,
            res.aiVoiceMood,
          );
        }
      } catch (err) {
        setRoleplayError(
          err instanceof Error
            ? err.message
            : locale === 'vi'
              ? 'Lỗi xử lý lượt hội thoại AI'
              : 'Failed to process AI roleplay turn',
        );
      } finally {
        setSendingTurn(false);
      }
    },
    [
      activeScenario,
      autoSpeakAi,
      directVietnameseCoach,
      locale,
      messages,
      onXpUpdated,
      personality,
      sendingTurn,
      showXpToast,
      speakBilingualReply,
      token,
    ],
  );

  const handleClaimRoleplayBonus = async () => {
    if (!activeScenario || roleplayBonusClaimed) return;
    try {
      const res = await api.completeRoleplayDrill(token, {
        mode: 'roleplay',
        scenarioId: activeScenario.id,
      });
      setRoleplayBonusClaimed(true);
      showXpToast(
        locale === 'vi'
          ? `🎉 Hoàn thành tình huống! +${res.xpEarned} XP`
          : `🎉 Scenario completed! +${res.xpEarned} XP`,
      );
      void onXpUpdated();
    } catch {
      // Ignore error
    }
  };

  const handleGenerateRoleplaySummary = async () => {
    if (!activeScenario || loadingRoleplaySummary) return;
    const validMsgs = messages
      .filter((m) => m.text.trim().length > 0)
      .map((m) => ({
        role: m.role,
        text: m.text,
        personaName: m.role === 'ai' ? activeScenario.aiPersona.name : undefined,
      }));
    if (validMsgs.length < 2) return;

    setLoadingRoleplaySummary(true);
    setRoleplaySummaryError(null);
    setRoleplaySummary(null);
    try {
      const res = await api.generateSessionSummary(token, {
        scenarioTitle:
          locale === 'vi' ? activeScenario.titleVi : activeScenario.titleEn,
        language: activeScenario.language,
        feedbackLanguage: locale,
        messages: validMsgs,
      });
      setRoleplaySummary(res.summary);
    } catch (err) {
      setRoleplaySummaryError(
        err instanceof Error
          ? err.message
          : locale === 'vi'
            ? 'Không tạo được phiếu tổng kết AI.'
            : 'Failed to generate AI summary.',
      );
    } finally {
      setLoadingRoleplaySummary(false);
    }
  };

  // ===== Shadowing Submission =====
  const submitShadowingAudio = useCallback(
    async (audioBase64: string, mimeType: string) => {
      if (!activeScenario) return;
      const step = activeScenario.shadowingDrills[shadowIndex];
      if (!step) return;
      setShadowProcessing(true);
      setShadowError(null);
      try {
        const evaluation = await onAnalyzeAudio(
          step.text,
          audioBase64,
          mimeType,
          activeScenario.language,
        );
        const nextResults = { ...shadowResults, [shadowIndex]: evaluation };
        setShadowResults(nextResults);

        const totalSteps = activeScenario.shadowingDrills.length;
        if (
          Object.keys(nextResults).length >= totalSteps &&
          shadowCompletedXp === null
        ) {
          const done = await api.completeRoleplayDrill(token, {
            mode: 'shadowing',
            scenarioId: activeScenario.id,
          });
          setShadowCompletedXp(done.xpEarned);
          showXpToast(
            locale === 'vi'
              ? `🏆 Hoàn tất Shadowing! +${done.xpEarned} XP`
              : `🏆 Shadowing Complete! +${done.xpEarned} XP`,
          );
          void onXpUpdated();
        }
      } catch (err) {
        setShadowError(
          err instanceof Error
            ? err.message
            : locale === 'vi'
              ? 'Không thể chấm điểm câu Shadowing'
              : 'Failed to score shadowing recording',
        );
      } finally {
        setShadowProcessing(false);
      }
    },
    [
      activeScenario,
      locale,
      onAnalyzeAudio,
      onXpUpdated,
      shadowCompletedXp,
      shadowIndex,
      shadowResults,
      showXpToast,
      token,
    ],
  );

  // ===== Reflex Submission =====
  const submitReflexAnswer = useCallback(
    async (payload: {
      userText?: string;
      audioBase64?: string;
      mimeType?: string;
    }) => {
      if (!activeScenario) return;
      const q = activeScenario.reflexPrompts[reflexIndex];
      if (!q) return;
      setReflexProcessing(true);
      setReflexError(null);
      setReflexTimer(null);
      try {
        const res = await api.evaluateRoleplayReflex(token, {
          question: q.question,
          sampleAnswer: q.sampleAnswer,
          language: activeScenario.language,
          feedbackLanguage: locale,
          userText: payload.userText,
          audioBase64: payload.audioBase64,
          mimeType: payload.mimeType,
        });
        const nextResults = { ...reflexResults, [reflexIndex]: res };
        setReflexResults(nextResults);
        setReflexTextInput('');

        if (res.xpEarned > 0) {
          showXpToast(`+${res.xpEarned} XP`);
          void onXpUpdated();
        }

        const totalPrompts = activeScenario.reflexPrompts.length;
        if (
          Object.keys(nextResults).length >= totalPrompts &&
          reflexCompletedXp === null
        ) {
          const done = await api.completeRoleplayDrill(token, {
            mode: 'reflex',
            scenarioId: activeScenario.id,
          });
          setReflexCompletedXp(done.xpEarned);
          showXpToast(
            locale === 'vi'
              ? `⚡ Hoàn tất Phản xạ nhanh! +${done.xpEarned} XP`
              : `⚡ Reflex Complete! +${done.xpEarned} XP`,
          );
          void onXpUpdated();
        }
      } catch (err) {
        setReflexError(
          err instanceof Error
            ? err.message
            : locale === 'vi'
              ? 'Không chấm được câu phản xạ'
              : 'Failed to evaluate reflex response',
        );
      } finally {
        setReflexProcessing(false);
      }
    },
    [
      activeScenario,
      locale,
      onXpUpdated,
      reflexCompletedXp,
      reflexIndex,
      reflexResults,
      showXpToast,
      token,
    ],
  );

  // ===== Unified Voice Recorder (for Roleplay, Shadowing, Reflex) =====
  const startVoiceRecording = async (
    context: 'roleplay' | 'shadowing' | 'reflex',
  ) => {
    if (isRecording) return;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const mimeCandidates = [
        'audio/webm;codecs=opus',
        'audio/webm',
        'audio/mp4',
        'audio/ogg',
      ];
      const chosenMime =
        mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';

      const recorder = chosenMime
        ? new MediaRecorder(stream, { mimeType: chosenMime })
        : new MediaRecorder(stream);

      audioChunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      recorder.onstop = async () => {
        const mimeType = (recorder.mimeType || chosenMime || 'audio/webm').split(
          ';',
        )[0];
        const blob = new Blob(audioChunksRef.current, { type: mimeType });
        stopRecordingHardware();

        if (blob.size < 400) {
          const msg =
            locale === 'vi'
              ? 'Đoạn thu âm quá ngắn, bạn thử nói rõ hơn nhé.'
              : 'Recording was too short. Please speak clearly and try again.';
          if (context === 'roleplay') setRoleplayError(msg);
          else if (context === 'shadowing') setShadowError(msg);
          else setReflexError(msg);
          return;
        }

        const base64 = await blobToBase64(blob);
        if (context === 'roleplay') {
          await submitRoleplayTurn({ audioBase64: base64, mimeType });
        } else if (context === 'shadowing') {
          await submitShadowingAudio(base64, mimeType);
        } else {
          await submitReflexAnswer({ audioBase64: base64, mimeType });
        }
      };

      // Live audio energy meter for mascot animation
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        const ctx = new AudioCtx();
        audioCtxRef.current = ctx;
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);
        const tick = () => {
          analyser.getByteFrequencyData(data);
          let sum = 0;
          for (let i = 0; i < data.length; i++) sum += data[i];
          const avg = sum / data.length / 128;
          setAudioLevel(Math.min(1, avg));
          analyserRafRef.current = requestAnimationFrame(tick);
        };
        tick();
      } catch {
        // Optional audio meter fallback
      }

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setRecordingContext(context);
      setRecordSeconds(0);
      recordIntervalRef.current = setInterval(() => {
        setRecordSeconds((s) => s + 1);
      }, 1000);
    } catch {
      const msg =
        locale === 'vi'
          ? 'Không truy cập được micro. Hãy cấp quyền micro cho trình duyệt hoặc nhập chữ bên dưới.'
          : 'Microphone access denied. Please allow microphone permission or type your reply below.';
      if (context === 'roleplay') setRoleplayError(msg);
      else if (context === 'shadowing') setShadowError(msg);
      else setReflexError(msg);
    }
  };

  const stopVoiceRecording = () => {
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== 'inactive'
    ) {
      mediaRecorderRef.current.stop();
    } else {
      stopRecordingHardware();
    }
  };

  // ===== Save Phrase to SRS =====
  const handleSavePhrase = async (phrase: {
    phrase: string;
    phonetic: string;
    translationVi: string;
    usageNoteVi: string;
  }) => {
    if (!activeScenario || savingPhrase) return;
    setSavingPhrase(phrase.phrase);
    try {
      await api.saveRoleplayPhraseToSrs(token, {
        phrase: phrase.phrase,
        phonetic: phrase.phonetic,
        translationVi: phrase.translationVi,
        usageNoteVi: phrase.usageNoteVi,
        scenarioId: activeScenario.id,
      });
      setSavedPhrases((prev) => ({ ...prev, [phrase.phrase]: true }));
      void onWordSavedToSrs();
    } catch {
      // Ignore transient error
    } finally {
      setSavingPhrase(null);
    }
  };

  // Compute PigCoach mood dynamically from current activity
  const computePigMood = (): { mood: PigMood; message?: string } => {
    if (isRecording) {
      return {
        mood: 'listening',
        message:
          locale === 'vi'
            ? 'Heo Con đang lắng nghe từng âm tiết của bạn...'
            : 'Piggy is listening carefully to every syllable...',
      };
    }
    if (sendingTurn || shadowProcessing || reflexProcessing) {
      return {
        mood: 'thinking',
        message:
          locale === 'vi'
            ? 'Đang chấm phát âm & gợi ý câu Native-like...'
            : 'Scoring pronunciation & crafting Native-like tips...',
      };
    }
    if (isSpeakingTts) {
      return {
        mood: 'speaking',
        message:
          locale === 'vi'
            ? 'Nghe kỹ ngữ điệu bản xứ nhé! 🎵'
            : 'Listen to the native rhythm & tone! 🎵',
      };
    }

    if (studioTab === 'roleplay') {
      const lastAi = [...messages]
        .reverse()
        .find((m) => m.role === 'ai' && m.directReplyVi);
      const lastUser = [...messages]
        .reverse()
        .find((m) => m.role === 'user' && m.coaching);
      if (lastAi?.directReplyVi) {
        const mood: PigMood =
          lastAi.voiceMood === 'excited' || lastAi.voiceMood === 'playful'
            ? 'happy'
            : lastAi.voiceMood === 'serious'
              ? 'thinking'
              : 'encourage';
        return {
          mood,
          message: lastAi.directReplyVi,
        };
      }
      if (lastUser?.coaching) {
        const avg = Math.round(
          (lastUser.coaching.pronunciationScore +
            lastUser.coaching.naturalnessScore) /
            2,
        );
        return avg >= 78
          ? {
              mood: 'happy',
              message:
                locale === 'vi'
                  ? `Tuyệt lắm (${avg}/100)! Tiếp tục giữ phong độ nhé! 🎉`
                  : `Awesome (${avg}/100)! Keep the conversation going! 🎉`,
            }
          : {
              mood: 'encourage',
              message:
                locale === 'vi'
                  ? 'Xem gợi ý Native-like ở dưới rồi nói tiếp nhé! 💪'
                  : 'Check the Native-like upgrade below and keep going! 💪',
            };
      }
    }

    if (studioTab === 'drills' && drillSubTab === 'shadowing') {
      const res = shadowResults[shadowIndex];
      if (res) {
        return res.overallScore >= 80
          ? { mood: 'happy' }
          : { mood: 'encourage' };
      }
    }

    if (studioTab === 'drills' && drillSubTab === 'reflex') {
      const res = reflexResults[reflexIndex];
      if (res) {
        const avg = Math.round((res.pronunciationScore + res.relevanceScore) / 2);
        return avg >= 78 ? { mood: 'happy' } : { mood: 'encourage' };
      }
    }

    return {
      mood: 'idle',
      message:
        studioTab === 'roleplay'
          ? locale === 'vi'
            ? 'Nhấn micro để đối đáp trực tiếp như ngoài đời thực! 🎭'
            : 'Tap the mic to speak naturally in this roleplay! 🎭'
          : studioTab === 'phrases'
            ? locale === 'vi'
              ? 'Lưu cụm từ hay vào SRS để nhớ lâu theo ngữ cảnh nhé! 🔖'
              : 'Save useful expressions to SRS to remember them in context! 🔖'
            : locale === 'vi'
              ? 'Chặng ngắn 2 phút: nghe – lặp lại và phản xạ cực nhanh! ⚡'
              : '2-minute micro-drills: Shadowing & Quick Reflex! ⚡',
    };
  };

  // =========================================================
  // VIEW 1: SCENARIO HUB (Browse + AI Custom Generator)
  // =========================================================
  if (!activeScenario) {
    return (
      <div className="space-y-6">
        {/* AI Custom Scenario Generator */}
        <form
          onSubmit={handleGenerateCustomScenario}
          className="rounded-2xl bg-white border border-indigo-200/80 shadow-sm p-5 space-y-3"
        >
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
              <Wand2 className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                {locale === 'vi'
                  ? 'Tự tạo tình huống đời thực bất kỳ với AI'
                  : 'Generate Any Real-Life Scenario with AI'}
              </h2>
              <p className="text-xs text-slate-500">
                {locale === 'vi'
                  ? 'AI tự động tạo nhân vật nhập vai, mẫu câu trọng tâm, bài Shadowing và câu hỏi phản xạ theo chủ đề bạn muốn.'
                  : 'AI builds a full roleplay character, contextual phrases, shadowing steps, and reflex prompts for your exact topic.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[1fr_140px_115px_auto] gap-2.5">
            <input
              type="text"
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
              placeholder={
                locale === 'vi'
                  ? 'VD: Đàm phán tăng lương với sếp, đặt phòng khách sạn ở Tokyo, gọi trà sữa ở Đài Loan...'
                  : 'e.g. Negotiating a salary raise, renting an apartment in Tokyo, ordering street food...'
              }
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
            <select
              value={customLang}
              onChange={(e) => {
                const next = e.target.value as RoleplayLanguage;
                setCustomLang(next);
                setCustomLevel(LEVEL_PRESETS[next][1] ?? LEVEL_PRESETS[next][0]);
              }}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-700 focus:border-indigo-500 focus:outline-none"
            >
              <option value="en">🇬🇧 English</option>
              <option value="zh">🇨🇳 中文 (HSK)</option>
              <option value="ja">🇯🇵 日本語 (JLPT)</option>
            </select>
            <select
              value={customLevel}
              onChange={(e) => setCustomLevel(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-700 focus:border-indigo-500 focus:outline-none"
            >
              {LEVEL_PRESETS[customLang].map((lv) => (
                <option key={lv} value={lv}>
                  {lv}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={generatingCustom || !customTopic.trim()}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-50 transition"
            >
              {generatingCustom ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {locale === 'vi' ? 'Đang tạo...' : 'Creating...'}
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  {locale === 'vi' ? 'Tạo & Luyện ngay' : 'Create & Start'}
                </>
              )}
            </button>
          </div>

          {customError && (
            <p className="text-xs font-medium text-rose-600">{customError}</p>
          )}
        </form>

        {/* Filters & Search */}
        <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {LANG_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setLangFilter(opt.code)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                    langFilter === opt.code
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <span>{opt.flag}</span>
                  <span>{locale === 'vi' ? opt.labelVi : opt.labelEn}</span>
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  locale === 'vi'
                    ? 'Tìm tình huống (phỏng vấn, nhà hàng...)'
                    : 'Search scenarios...'
                }
                className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-1.5 text-xs text-slate-700 focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Category pills */}
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                categoryFilter === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {locale === 'vi' ? '✨ Tất cả chủ đề' : '✨ All Topics'}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.key}
                type="button"
                onClick={() => setCategoryFilter(cat.key)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  categoryFilter === cat.key
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {cat.emoji} {locale === 'vi' ? cat.labelVi : cat.labelEn}
              </button>
            ))}
          </div>
        </div>

        {/* Scenario Cards Grid */}
        {hubError && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 flex items-center justify-between text-sm text-rose-700">
            <span>{hubError}</span>
            <button
              type="button"
              onClick={() => void fetchScenarios()}
              className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              {locale === 'vi' ? 'Thử lại' : 'Retry'}
            </button>
          </div>
        )}

        {loadingHub ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center text-sm text-slate-500 flex items-center justify-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
            {locale === 'vi'
              ? 'Đang tải thư viện tình huống...'
              : 'Loading scenario library...'}
          </div>
        ) : scenarios.length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center space-y-2">
            <p className="text-sm font-semibold text-slate-700">
              {locale === 'vi'
                ? 'Không tìm thấy tình huống phù hợp với bộ lọc hiện tại.'
                : 'No built-in scenarios match your filters.'}
            </p>
            <p className="text-xs text-slate-500">
              {locale === 'vi'
                ? 'Hãy thử đổi bộ lọc hoặc dùng ô "Tự tạo tình huống với AI" phía trên!'
                : 'Try clearing filters or generate a custom AI scenario above!'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {scenarios.map((sc) => {
              const langMeta = getLangBadge(sc.language);
              return (
                <div
                  key={sc.id}
                  className="group rounded-2xl bg-white border border-slate-200 hover:border-indigo-300 hover:shadow-md transition p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-2xl">
                          {sc.emoji}
                        </span>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                              {langMeta.flag} {langMeta.label}
                            </span>
                            <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-bold text-indigo-700">
                              {sc.level}
                            </span>
                          </div>
                          <h3 className="font-bold text-slate-900 mt-1">
                            {locale === 'vi' ? sc.titleVi : sc.titleEn}
                          </h3>
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed">
                      {locale === 'vi' ? sc.descriptionVi : sc.descriptionEn}
                    </p>

                    <div className="rounded-xl bg-slate-50 border border-slate-100 p-3 space-y-1 text-xs">
                      <p className="text-slate-700">
                        <span className="font-bold">
                          {sc.aiPersona.avatar} {sc.aiPersona.name}
                        </span>{' '}
                        <span className="text-slate-500">
                          —{' '}
                          {locale === 'vi'
                            ? sc.aiPersona.roleVi
                            : sc.aiPersona.roleEn}
                        </span>
                      </p>
                      <p className="text-slate-600">
                        <span className="font-semibold text-indigo-700">
                          {locale === 'vi' ? '🎯 Mục tiêu: ' : '🎯 Goal: '}
                        </span>
                        {locale === 'vi' ? sc.goalVi : sc.goalEn}
                      </p>
                    </div>
                  </div>

                  {/* Quick-Launch Buttons for the 3 core modes */}
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => openScenario(sc, 'roleplay')}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-700 transition"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      Roleplay
                    </button>
                    <button
                      type="button"
                      onClick={() => openScenario(sc, 'phrases')}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs font-bold text-amber-800 hover:bg-amber-100 transition"
                    >
                      <BookMarked className="h-3.5 w-3.5" />
                      {locale === 'vi'
                        ? `Mẫu câu (${sc.keyPhrases.length})`
                        : `Phrases (${sc.keyPhrases.length})`}
                    </button>
                    <button
                      type="button"
                      onClick={() => openScenario(sc, 'drills', 'shadowing')}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100 transition"
                    >
                      <Zap className="h-3.5 w-3.5" />
                      {locale === 'vi' ? 'Luyện nhanh' : 'Drills'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // =========================================================
  // VIEW 2: ACTIVE SCENARIO WORKSPACE
  // =========================================================
  const pigState = computePigMood();
  const langBadge = getLangBadge(activeScenario.language);
  const activeShadowStep = activeScenario.shadowingDrills[shadowIndex];
  const activeReflexPrompt = activeScenario.reflexPrompts[reflexIndex];

  return (
    <div className="space-y-4">
      {/* Floating XP Toast */}
      {xpBanner && (
        <div className="fixed bottom-5 right-5 z-50 rounded-2xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-xl flex items-center gap-2 animate-bounce">
          <Trophy className="h-4 w-4 text-amber-300" />
          {xpBanner}
        </div>
      )}

      {/* Top Workspace Header */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                stopRecordingHardware();
                if (
                  typeof window !== 'undefined' &&
                  'speechSynthesis' in window
                ) {
                  window.speechSynthesis.cancel();
                }
                setActiveScenario(null);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {locale === 'vi' ? 'Chọn tình huống khác' : 'All Scenarios'}
            </button>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl">{activeScenario.emoji}</span>
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                  {locale === 'vi'
                    ? activeScenario.titleVi
                    : activeScenario.titleEn}
                </h2>
                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                  {langBadge.flag} {activeScenario.level}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {activeScenario.aiPersona.avatar}{' '}
                <span className="font-semibold text-slate-700">
                  {activeScenario.aiPersona.name}
                </span>{' '}
                (
                {locale === 'vi'
                  ? activeScenario.aiPersona.roleVi
                  : activeScenario.aiPersona.roleEn}
                ) ·{' '}
                {locale === 'vi'
                  ? `Bạn đóng vai: ${activeScenario.userRoleVi}`
                  : `Your role: ${activeScenario.userRoleEn}`}
              </p>
            </div>
          </div>

          {/* 4-Mode Tab Bar */}
          <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setStudioTab('roleplay')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                studioTab === 'roleplay'
                  ? 'bg-white text-indigo-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" />
              {locale === 'vi' ? 'Hội thoại AI' : 'Roleplay'}
            </button>
            <button
              type="button"
              onClick={() => setStudioTab('live')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                studioTab === 'live'
                  ? 'bg-gradient-to-r from-indigo-600 to-pink-600 text-white shadow-sm'
                  : 'text-pink-700 hover:bg-white/70'
              }`}
            >
              <PhoneCall className="h-3.5 w-3.5" />
              {locale === 'vi' ? 'Gọi Live 2 chiều' : 'Live Voice Call'}
            </button>
            <button
              type="button"
              onClick={() => setStudioTab('phrases')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                studioTab === 'phrases'
                  ? 'bg-white text-amber-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BookMarked className="h-3.5 w-3.5" />
              {locale === 'vi'
                ? `Mẫu câu (${activeScenario.keyPhrases.length})`
                : `Phrases (${activeScenario.keyPhrases.length})`}
            </button>
            <button
              type="button"
              onClick={() => setStudioTab('drills')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                studioTab === 'drills'
                  ? 'bg-white text-emerald-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Zap className="h-3.5 w-3.5" />
              {locale === 'vi' ? 'Shadowing & Phản xạ' : 'Quick Drills'}
            </button>
          </div>
        </div>

        {/* Pig Coach Companion Strip (hidden on 'live' tab which renders its own live mascot) */}
        {studioTab !== 'live' && (
        <div className="rounded-2xl bg-gradient-to-r from-pink-50 via-rose-50/50 to-indigo-50 border border-pink-100 p-3 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="w-full sm:w-auto">
            <PigCoachMascot
              mood={pigState.mood}
              locale={locale}
              audioLevel={audioLevel}
              message={pigState.message}
            />
          </div>
          {studioTab === 'roleplay' && (
            <div className="w-full sm:w-72 space-y-2 bg-white/80 rounded-xl p-3 border border-indigo-100">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-indigo-700">
                  🎯 {locale === 'vi' ? 'Tiến độ mục tiêu' : 'Goal Progress'}
                </span>
                <span className="text-slate-900">{goalProgress}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-500"
                  style={{ width: `${Math.min(100, goalProgress)}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-600 leading-snug">
                {locale === 'vi' ? activeScenario.goalVi : activeScenario.goalEn}
              </p>
              {goalProgress >= 90 && !roleplayBonusClaimed && (
                <button
                  type="button"
                  onClick={() => void handleClaimRoleplayBonus()}
                  className="w-full rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 transition flex items-center justify-center gap-1.5"
                >
                  <Trophy className="h-3.5 w-3.5 text-amber-300" />
                  {locale === 'vi'
                    ? 'Nhận thưởng hoàn thành (+30 XP)'
                    : 'Claim Completion Bonus (+30 XP)'}
                </button>
              )}
              {roleplayBonusClaimed && (
                <p className="text-[11px] font-bold text-emerald-700 flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {locale === 'vi'
                    ? 'Đã hoàn thành xuất sắc (+30 XP)!'
                    : 'Goal completed (+30 XP)!'}
                </p>
              )}
              {messages.some((m) => m.role === 'user') && (
                <button
                  type="button"
                  disabled={loadingRoleplaySummary}
                  onClick={() => void handleGenerateRoleplaySummary()}
                  className="w-full rounded-lg bg-gradient-to-r from-pink-600 to-indigo-600 hover:from-pink-700 hover:to-indigo-700 px-3 py-1.5 text-xs font-bold text-white transition flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  {loadingRoleplaySummary ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" />
                  )}
                  {locale === 'vi'
                    ? 'Xem phiếu tổng kết & lưu SRS'
                    : 'View Learning Summary & SRS'}
                </button>
              )}
            </div>
          )}
        </div>
        )}
      </div>

      {/* Roleplay Post-Session Summary Card */}
      {studioTab === 'roleplay' &&
        (loadingRoleplaySummary || roleplaySummary || roleplaySummaryError) && (
          <div className="flex justify-center">
            <PostCallSummaryCard
              locale={locale}
              token={token}
              summary={roleplaySummary}
              loading={loadingRoleplaySummary}
              error={roleplaySummaryError}
              sessionTitle={
                locale === 'vi' ? activeScenario.titleVi : activeScenario.titleEn
              }
              onClose={() => {
                setRoleplaySummary(null);
                setRoleplaySummaryError(null);
                setLoadingRoleplaySummary(false);
              }}
              onRetry={() => void handleGenerateRoleplaySummary()}
              onWordSavedToSrs={onWordSavedToSrs}
            />
          </div>
        )}

      {/* =================================================
          TAB LIVE: REAL-TIME 2-WAY GEMINI LIVE VOICE CALL
         ================================================= */}
      {studioTab === 'live' && (
        <LiveVoiceRoleplayPanel
          locale={locale}
          token={token}
          onXpUpdated={onXpUpdated}
          onWordSavedToSrs={onWordSavedToSrs}
          scenarioTitle={
            locale === 'vi' ? activeScenario.titleVi : activeScenario.titleEn
          }
          scenarioContext={[
            `Tình huống: ${activeScenario.titleVi} (${activeScenario.titleEn})`,
            `Ngôn ngữ đang luyện: ${activeScenario.language === 'zh' ? 'Tiếng Trung' : activeScenario.language === 'ja' ? 'Tiếng Nhật' : 'Tiếng Anh'} (Trình độ ${activeScenario.level})`,
            `Nhân vật bạn đóng vai: ${activeScenario.aiPersona.name} - ${activeScenario.aiPersona.roleVi}`,
            `Vai của người học: ${activeScenario.userRoleVi}`,
            `Mục tiêu hội thoại: ${activeScenario.goalVi}`,
            `Câu mở đầu gợi ý: "${activeScenario.openingLine}"`,
          ].join('\n')}
        />
      )}

      {/* =================================================
          TAB 1: LIVE AI ROLEPLAY + INSTANT PRONUNCIATION COACH
         ================================================= */}
      {studioTab === 'roleplay' && (
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          {/* Toolbar: Personality Vibes + Multi-Voice Picker + Direct VI Toggle */}
          <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 space-y-2.5 text-xs">
            {/* Row 1: Expressive AI Personality Selector */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-extrabold text-slate-700 mr-1">
                🎭 {locale === 'vi' ? 'Giọng điệu AI:' : 'AI Vibe:'}
              </span>
              {PERSONALITY_OPTIONS.map((opt) => {
                const active = personality === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    title={opt.descVi}
                    onClick={() => setPersonality(opt.key)}
                    className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold transition ${
                      active
                        ? `${opt.activeClass} shadow-sm`
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <span>{opt.emoji}</span>
                    <span>{locale === 'vi' ? opt.labelVi : opt.labelEn}</span>
                  </button>
                );
              })}
            </div>

            {/* Row 2: Voice Selector + Direct Vietnamese Live Reply + Translation/Auto-speak */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {(() => {
                  const prefix = activeScenario.language.toLowerCase();
                  const langVoices = availableVoices.filter((v) =>
                    v.lang.toLowerCase().startsWith(prefix),
                  );
                  return (
                    <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-slate-700 font-semibold">
                      <span>🎙️</span>
                      <select
                        value={selectedVoiceURI}
                        onChange={(e) => setSelectedVoiceURI(e.target.value)}
                        className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-none max-w-[180px]"
                      >
                        <option value="">
                          {locale === 'vi'
                            ? `Giọng mặc định (${langVoices.length} giọng)`
                            : `Default voice (${langVoices.length})`}
                        </option>
                        {langVoices.map((v) => (
                          <option key={v.voiceURI} value={v.voiceURI}>
                            {v.name} ({v.lang})
                          </option>
                        ))}
                      </select>
                    </label>
                  );
                })()}

                <button
                  type="button"
                  onClick={() => setDirectVietnameseCoach((v) => !v)}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-bold transition ${
                    directVietnameseCoach
                      ? 'border-rose-200 bg-rose-50 text-rose-700'
                      : 'border-slate-200 bg-white text-slate-500'
                  }`}
                >
                  🇻🇳{' '}
                  {locale === 'vi'
                    ? 'Reply trực tiếp tiếng Việt khi sai'
                    : 'Live VI Coaching Reply'}
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowTranslations((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-100"
                >
                  {showTranslations ? (
                    <Eye className="h-3.5 w-3.5 text-blue-600" />
                  ) : (
                    <EyeOff className="h-3.5 w-3.5 text-slate-400" />
                  )}
                  {locale === 'vi' ? 'Dịch nghĩa' : 'VI Sub'}
                </button>
                <button
                  type="button"
                  onClick={() => setAutoSpeakAi((v) => !v)}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-semibold ${
                    autoSpeakAi
                      ? 'border-indigo-200 bg-indigo-50 text-indigo-700'
                      : 'border-slate-200 bg-white text-slate-500'
                  }`}
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  {locale === 'vi' ? 'Tự đọc lời AI' : 'Auto-speak'}
                </button>
              </div>
            </div>
          </div>

          {/* Chat Timeline */}
          <div className="p-4 space-y-4 max-h-[540px] overflow-y-auto bg-slate-50/40">
            {messages.map((msg) =>
              msg.role === 'ai' ? (
                <div key={msg.id} className="flex items-start gap-3 max-w-3xl">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-indigo-100 text-xl">
                    {activeScenario.aiPersona.avatar}
                  </div>
                  <div className="rounded-2xl rounded-tl-sm bg-white border border-slate-200 p-3.5 shadow-sm space-y-2 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-indigo-700">
                          {activeScenario.aiPersona.name}
                        </span>
                        {msg.voiceMood && (
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${VOICE_MOOD_META[msg.voiceMood].badgeClass}`}
                          >
                            {VOICE_MOOD_META[msg.voiceMood].emoji}{' '}
                            {locale === 'vi'
                              ? VOICE_MOOD_META[msg.voiceMood].labelVi
                              : VOICE_MOOD_META[msg.voiceMood].labelEn}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1">
                        {msg.directReplyVi && (
                          <button
                            type="button"
                            onClick={() =>
                              speakBilingualReply(
                                msg.directReplyVi,
                                msg.text,
                                activeScenario.language,
                                msg.voiceMood,
                              )
                            }
                            className="inline-flex items-center gap-1 rounded-lg bg-pink-50 px-2 py-0.5 text-[11px] font-bold text-pink-700 hover:bg-pink-100"
                          >
                            <Volume2 className="h-3 w-3" />
                            {locale === 'vi' ? 'Nghe cả 2' : 'Play Both'}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            speakText(
                              msg.text,
                              activeScenario.language,
                              undefined,
                              msg.voiceMood,
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2 py-0.5 text-[11px] font-bold text-indigo-700 hover:bg-indigo-100"
                        >
                          <Volume2 className="h-3 w-3" />
                          1x
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            speakText(
                              msg.text,
                              activeScenario.language,
                              0.7,
                              msg.voiceMood,
                            )
                          }
                          className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600 hover:bg-slate-200"
                        >
                          0.7x
                        </button>
                      </div>
                    </div>

                    {/* Live Conversational Vietnamese Reply (when mispronounced / reacting in real-life tone) */}
                    {msg.directReplyVi && (
                      <div className="rounded-xl bg-gradient-to-r from-rose-50 via-amber-50/70 to-pink-50 border border-rose-200/80 px-3 py-2.5 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-extrabold text-rose-700">
                            💬{' '}
                            {locale === 'vi'
                              ? 'Phản ứng trực tiếp (tiếng Việt):'
                              : 'Direct Vietnamese reaction:'}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              speakVietnamese(msg.directReplyVi!, msg.voiceMood)
                            }
                            className="inline-flex items-center gap-1 rounded-md bg-white/90 border border-rose-200 px-2 py-0.5 text-[10px] font-bold text-rose-700 hover:bg-rose-100"
                          >
                            <Volume2 className="h-3 w-3" />
                            🇻🇳 {locale === 'vi' ? 'Nghe' : 'Hear'}
                          </button>
                        </div>
                        <p className="text-sm font-medium text-slate-800 leading-relaxed">
                          {msg.directReplyVi}
                        </p>
                      </div>
                    )}

                    <p className="text-sm font-semibold text-slate-900 leading-relaxed">
                      <ClickableText
                        text={msg.text}
                        language={activeScenario.language}
                        contextSentence={msg.text}
                      />
                    </p>
                    {msg.phonetic && (
                      <p className="text-xs font-mono text-indigo-600">
                        {msg.phonetic}
                      </p>
                    )}
                    {showTranslations && msg.translationVi && (
                      <p className="text-xs text-slate-500 pt-1 border-t border-slate-100">
                        🇻🇳 {msg.translationVi}
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <div key={msg.id} className="flex flex-col items-end space-y-2">
                  {/* User Speech Bubble */}
                  <div className="max-w-2xl rounded-2xl rounded-tr-sm bg-indigo-600 text-white px-4 py-3 shadow-sm">
                    <p className="text-sm font-medium leading-relaxed">
                      <ClickableText
                        text={msg.text}
                        language={activeScenario.language}
                        contextSentence={msg.text}
                        wordClassName="hover:bg-white/25 hover:text-white"
                      />
                    </p>
                  </div>

                  {/* Instant Pronunciation & Native-like Coaching Card */}
                  {msg.coaching && (
                    <div className="w-full max-w-2xl rounded-2xl bg-white border border-indigo-100 p-4 shadow-sm space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${scoreColorClass(
                              msg.coaching.pronunciationScore,
                            )}`}
                          >
                            🎤 {locale === 'vi' ? 'Phát âm' : 'Pronunciation'}:{' '}
                            {msg.coaching.pronunciationScore}%
                          </span>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${scoreColorClass(
                              msg.coaching.naturalnessScore,
                            )}`}
                          >
                            ✨ {locale === 'vi' ? 'Tự nhiên' : 'Naturalness'}:{' '}
                            {msg.coaching.naturalnessScore}%
                          </span>
                        </div>
                        <span className="text-[11px] font-bold text-emerald-600">
                          +{msg.coaching.xpEarned} XP
                        </span>
                      </div>

                      <WordAnalysisChips
                        items={msg.coaching.wordAnalysis}
                        locale={locale}
                      />

                      {msg.coaching.grammarCorrection && (
                        <div className="rounded-xl bg-rose-50/70 border border-rose-200 px-3 py-2 text-xs text-rose-900">
                          <span className="font-bold">
                            🛠️ {locale === 'vi' ? 'Sửa ngữ pháp: ' : 'Grammar fix: '}
                          </span>
                          <ClickableText
                            text={msg.coaching.grammarCorrection}
                            language={activeScenario.language}
                            contextSentence={msg.coaching.grammarCorrection}
                            wordClassName="hover:bg-rose-200/70 hover:text-rose-950"
                          />
                        </div>
                      )}

                      {msg.coaching.nativeAlternative && (
                        <div className="rounded-xl bg-emerald-50/80 border border-emerald-200 p-3 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold uppercase tracking-wide text-emerald-800">
                              ✨{' '}
                              {locale === 'vi'
                                ? 'Cách nói tự nhiên hơn (Native-like)'
                                : 'More Natural (Native-like)'}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                speakText(
                                  msg.coaching!.nativeAlternative,
                                  activeScenario.language,
                                  0.95,
                                )
                              }
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2 py-0.5 text-[11px] font-bold text-white hover:bg-emerald-700"
                            >
                              <Volume2 className="h-3 w-3" />
                              {locale === 'vi' ? 'Nghe' : 'Listen'}
                            </button>
                          </div>
                          <p className="text-sm font-semibold text-emerald-950">
                            <ClickableText
                              text={msg.coaching.nativeAlternative}
                              language={activeScenario.language}
                              contextSentence={msg.coaching.nativeAlternative}
                              wordClassName="hover:bg-emerald-200/70 hover:text-emerald-950"
                            />
                          </p>
                          {msg.coaching.nativeNote && (
                            <p className="text-xs text-emerald-800">
                              {msg.coaching.nativeNote}
                            </p>
                          )}
                        </div>
                      )}

                      {msg.coaching.feedback && (
                        <p className="text-xs text-slate-600 leading-relaxed">
                          🐷 <span className="font-semibold">Coach:</span>{' '}
                          {msg.coaching.feedback}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              ),
            )}

            {sendingTurn && (
              <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 px-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                {locale === 'vi'
                  ? 'AI đang nghe, chấm phát âm và phản hồi...'
                  : 'AI is evaluating your speech and replying...'}
              </div>
            )}
            <div ref={chatBottomRef} />
          </div>

          {/* Suggested Replies (when stuck) */}
          {suggestedReplies.length > 0 && (
            <div className="px-4 py-2.5 bg-indigo-50/60 border-t border-indigo-100 space-y-1.5">
              <p className="text-[11px] font-bold text-indigo-800">
                💡{' '}
                {locale === 'vi'
                  ? 'Gợi ý cách đáp (bấm nghe mẫu rồi thử nói lại bằng micro):'
                  : 'Suggested replies (listen first, then speak or tap to use):'}
              </p>
              <div className="flex flex-wrap gap-2">
                {suggestedReplies.map((s, idx) => (
                  <div
                    key={idx}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-indigo-200 px-2.5 py-1.5 text-xs shadow-sm"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        speakText(s.text, activeScenario.language, 0.95)
                      }
                      title={locale === 'vi' ? 'Nghe mẫu' : 'Listen'}
                      className="text-indigo-600 hover:text-indigo-800"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setRoleplayInput(s.text)}
                      className="text-left"
                    >
                      <span className="font-semibold text-slate-800 block">
                        {s.text}
                      </span>
                      {showTranslations && s.translationVi && (
                        <span className="text-[11px] text-slate-500 block">
                          {s.translationVi}
                        </span>
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Error Banner */}
          {roleplayError && (
            <div className="px-4 py-2 bg-rose-50 border-t border-rose-200 text-xs font-semibold text-rose-700">
              {roleplayError}
            </div>
          )}

          {/* Voice + Text Input Deck */}
          <div className="p-4 bg-white border-t border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <button
              type="button"
              disabled={sendingTurn}
              onClick={() =>
                isRecording && recordingContext === 'roleplay'
                  ? stopVoiceRecording()
                  : void startVoiceRecording('roleplay')
              }
              className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-white transition shadow-sm shrink-0 ${
                isRecording && recordingContext === 'roleplay'
                  ? 'bg-rose-600 hover:bg-rose-700 animate-pulse'
                  : 'bg-gradient-to-r from-pink-500 to-indigo-600 hover:from-pink-600 hover:to-indigo-700 disabled:opacity-50'
              }`}
            >
              {isRecording && recordingContext === 'roleplay' ? (
                <>
                  <MicOff className="h-4 w-4" />
                  {locale === 'vi'
                    ? `Dừng & Gửi (${recordSeconds}s)`
                    : `Stop & Send (${recordSeconds}s)`}
                </>
              ) : (
                <>
                  <Mic className="h-4 w-4" />
                  {locale === 'vi' ? 'Nhấn để nói' : 'Speak Reply'}
                </>
              )}
            </button>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const trimmed = roleplayInput.trim();
                if (trimmed) {
                  void submitRoleplayTurn({ userText: trimmed });
                }
              }}
              className="flex-1 flex items-center gap-2"
            >
              <input
                type="text"
                value={roleplayInput}
                onChange={(e) => setRoleplayInput(e.target.value)}
                disabled={sendingTurn || isRecording}
                placeholder={
                  locale === 'vi'
                    ? 'Hoặc gõ câu trả lời của bạn tại đây...'
                    : 'Or type your reply here...'
                }
                className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={sendingTurn || isRecording || !roleplayInput.trim()}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-40 transition"
              >
                <Send className="h-4 w-4" />
                {locale === 'vi' ? 'Gửi' : 'Send'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* =================================================
          TAB 2: CONTEXTUAL TOPIC PHRASEBOOK
         ================================================= */}
      {studioTab === 'phrases' && (
        <div className="space-y-3">
          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-amber-950">
                💬{' '}
                {locale === 'vi'
                  ? 'Hệ thống cụm từ & mẫu câu thực chiến theo chủ đề'
                  : 'Contextual Expressions & Topic Phrasebook'}
              </h3>
              <p className="text-xs text-amber-800 mt-0.5">
                {locale === 'vi'
                  ? 'Học nguyên cụm câu gắn với tình huống giao tiếp giúp bật ra tự nhiên thay vì ghép từng từ rời rạc.'
                  : 'Master complete real-world chunks instead of isolated words, and save favorites straight into SRS.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setStudioTab('roleplay')}
              className="rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-amber-700"
            >
              {locale === 'vi'
                ? 'Áp dụng ngay vào Roleplay →'
                : 'Use in Roleplay →'}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {activeScenario.keyPhrases.map((item, idx) => {
              const isSaved = !!savedPhrases[item.phrase];
              const isSaving = savingPhrase === item.phrase;
              return (
                <div
                  key={`${item.phrase}-${idx}`}
                  className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="text-base font-extrabold text-slate-900">
                        {item.phrase}
                      </span>
                      {item.phonetic && (
                        <span className="text-xs font-mono text-indigo-600">
                          {item.phonetic}
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-slate-700">
                      🇻🇳 {item.translationVi}
                    </p>
                    {item.usageNoteVi && (
                      <p className="text-xs text-slate-500 bg-slate-50 rounded-lg px-2.5 py-1.5 border border-slate-100">
                        💡 <span className="font-semibold">Ngữ cảnh dùng:</span>{' '}
                        {item.usageNoteVi}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        speakText(item.phrase, activeScenario.language, 1)
                      }
                      className="inline-flex items-center gap-1 rounded-xl bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      {locale === 'vi' ? 'Nghe' : 'Listen'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        speakText(item.phrase, activeScenario.language, 0.7)
                      }
                      className="rounded-xl bg-slate-100 px-2.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-200"
                    >
                      🐢 0.7x
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRoleplayInput(item.phrase);
                        setStudioTab('roleplay');
                      }}
                      className="inline-flex items-center gap-1 rounded-xl bg-pink-50 border border-pink-200 px-3 py-2 text-xs font-bold text-pink-700 hover:bg-pink-100"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      {locale === 'vi' ? 'Dùng trong Roleplay' : 'Use in Roleplay'}
                    </button>
                    <button
                      type="button"
                      disabled={isSaved || isSaving}
                      onClick={() => void handleSavePhrase(item)}
                      className={`inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold transition ${
                        isSaved
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          : 'bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50'
                      }`}
                    >
                      {isSaving ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : isSaved ? (
                        <BookmarkCheck className="h-3.5 w-3.5" />
                      ) : (
                        <BookmarkPlus className="h-3.5 w-3.5" />
                      )}
                      {isSaved
                        ? locale === 'vi'
                          ? 'Đã lưu SRS'
                          : 'Saved to SRS'
                        : locale === 'vi'
                          ? 'Lưu vào SRS'
                          : 'Save to SRS'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* =================================================
          TAB 3: SHORT INTERACTIVE MICRO-LESSONS (SHADOWING & REFLEX)
         ================================================= */}
      {studioTab === 'drills' && (
        <div className="space-y-4">
          {/* Sub-mode switcher */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setDrillSubTab('shadowing')}
              className={`rounded-2xl border p-4 text-left transition flex items-center gap-3 ${
                drillSubTab === 'shadowing'
                  ? 'bg-emerald-50 border-emerald-400 shadow-sm'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 shrink-0">
                <Headphones className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-extrabold text-slate-900">
                  {locale === 'vi'
                    ? 'Nghe – Lặp lại (Shadowing)'
                    : 'Listen & Repeat (Shadowing)'}
                </p>
                <p className="text-xs text-slate-600">
                  {locale === 'vi'
                    ? `${activeScenario.shadowingDrills.length} chặng ngắn · Bắt chước ngữ điệu & chấm từng âm (+25 XP)`
                    : `${activeScenario.shadowingDrills.length} quick steps · Match rhythm & score pronunciation (+25 XP)`}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setDrillSubTab('reflex')}
              className={`rounded-2xl border p-4 text-left transition flex items-center gap-3 ${
                drillSubTab === 'reflex'
                  ? 'bg-amber-50 border-amber-400 shadow-sm'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-100 text-amber-700 shrink-0">
                <Zap className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-extrabold text-slate-900">
                  {locale === 'vi'
                    ? 'Phản xạ câu hỏi nhanh (15s)'
                    : 'Quick Reflex Drill (15s)'}
                </p>
                <p className="text-xs text-slate-600">
                  {locale === 'vi'
                    ? `${activeScenario.reflexPrompts.length} câu hỏi thực tế · Đáp nhanh trong 15 giây (+25 XP)`
                    : `${activeScenario.reflexPrompts.length} real prompts · Answer spontaneously in 15s (+25 XP)`}
                </p>
              </div>
            </button>
          </div>

          {/* ---- SHADOWING DRILL ---- */}
          {drillSubTab === 'shadowing' && activeShadowStep && (
            <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-4">
              {/* Stepper */}
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-extrabold uppercase tracking-wide text-emerald-700">
                  🎧 Shadowing ·{' '}
                  {locale === 'vi'
                    ? `Chặng ${shadowIndex + 1} / ${activeScenario.shadowingDrills.length}`
                    : `Step ${shadowIndex + 1} / ${activeScenario.shadowingDrills.length}`}
                </span>
                <div className="flex items-center gap-1.5">
                  {activeScenario.shadowingDrills.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setShadowIndex(i)}
                      className={`h-2.5 rounded-full transition-all ${
                        i === shadowIndex
                          ? 'w-7 bg-emerald-600'
                          : shadowResults[i]
                            ? 'w-2.5 bg-emerald-300'
                            : 'w-2.5 bg-slate-200'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Phrase Stage */}
              <div className="rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200 p-5 space-y-2.5">
                <p className="text-lg sm:text-xl font-extrabold text-slate-900 leading-snug">
                  {activeShadowStep.text}
                </p>
                {activeShadowStep.phonetic && (
                  <p className="text-sm font-mono text-emerald-700">
                    {activeShadowStep.phonetic}
                  </p>
                )}
                <p className="text-sm text-slate-700">
                  🇻🇳 {activeShadowStep.translationVi}
                </p>
                {activeShadowStep.focusTipVi && (
                  <p className="text-xs text-emerald-900 bg-white/80 rounded-xl px-3 py-2 border border-emerald-200/80">
                    🎯{' '}
                    <span className="font-bold">
                      {locale === 'vi' ? 'Trọng tâm phát âm: ' : 'Focus tip: '}
                    </span>
                    {activeShadowStep.focusTipVi}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      speakText(
                        activeShadowStep.text,
                        activeScenario.language,
                        1,
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    <Volume2 className="h-4 w-4" />
                    {locale === 'vi' ? 'Nghe mẫu (1x)' : 'Listen (1x)'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      speakText(
                        activeShadowStep.text,
                        activeScenario.language,
                        0.7,
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-emerald-300 px-3.5 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                  >
                    🐢 {locale === 'vi' ? 'Nghe chậm (0.7x)' : 'Slow (0.7x)'}
                  </button>
                  <button
                    type="button"
                    disabled={shadowProcessing}
                    onClick={() =>
                      isRecording && recordingContext === 'shadowing'
                        ? stopVoiceRecording()
                        : void startVoiceRecording('shadowing')
                    }
                    className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white transition shadow-sm ${
                      isRecording && recordingContext === 'shadowing'
                        ? 'bg-rose-600 animate-pulse'
                        : 'bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50'
                    }`}
                  >
                    {isRecording && recordingContext === 'shadowing' ? (
                      <>
                        <MicOff className="h-4 w-4" />
                        {locale === 'vi'
                          ? `Dừng chấm điểm (${recordSeconds}s)`
                          : `Stop & Score (${recordSeconds}s)`}
                      </>
                    ) : (
                      <>
                        <Mic className="h-4 w-4" />
                        {locale === 'vi' ? 'Thu âm lặp lại' : 'Record Shadowing'}
                      </>
                    )}
                  </button>
                </div>
              </div>

              {shadowProcessing && (
                <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {locale === 'vi'
                    ? 'Đang phân tích phát âm & ngữ điệu...'
                    : 'Analyzing pronunciation & fluency...'}
                </div>
              )}

              {shadowError && (
                <p className="text-xs font-semibold text-rose-600">
                  {shadowError}
                </p>
              )}

              {/* Shadowing Evaluation Result */}
              {shadowResults[shadowIndex] && (
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-extrabold ${scoreColorClass(
                        shadowResults[shadowIndex].overallScore,
                      )}`}
                    >
                      ⭐ {locale === 'vi' ? 'Tổng' : 'Overall'}:{' '}
                      {shadowResults[shadowIndex].overallScore}%
                    </span>
                    <span className="rounded-full bg-white border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700">
                      🎤 {locale === 'vi' ? 'Phát âm' : 'Pronunciation'}:{' '}
                      {shadowResults[shadowIndex].pronunciationScore}%
                    </span>
                    <span className="rounded-full bg-white border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700">
                      🌊 {locale === 'vi' ? 'Trôi chảy' : 'Fluency'}:{' '}
                      {shadowResults[shadowIndex].fluencyScore}%
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">
                    <span className="font-bold">
                      {locale === 'vi' ? 'Bạn đã đọc: ' : 'You spoke: '}
                    </span>
                    &ldquo;{shadowResults[shadowIndex].transcript}&rdquo;
                  </p>
                  <WordAnalysisChips
                    items={shadowResults[shadowIndex].wordAnalysis}
                    locale={locale}
                  />
                  <p className="text-xs text-slate-700">
                    🐷 {shadowResults[shadowIndex].feedback}
                  </p>
                </div>
              )}

              {/* Completion Banner */}
              {shadowCompletedXp !== null && (
                <div className="rounded-2xl bg-emerald-600 text-white p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <Trophy className="h-6 w-6 text-amber-300" />
                    <div>
                      <p className="font-extrabold text-sm">
                        {locale === 'vi'
                          ? `Xuất sắc! Hoàn thành chặng Shadowing (+${shadowCompletedXp} XP)`
                          : `Awesome! Shadowing Drill Completed (+${shadowCompletedXp} XP)`}
                      </p>
                      <p className="text-xs text-emerald-100">
                        {locale === 'vi'
                          ? 'Thử tiếp bài Phản xạ nhanh 15 giây để tăng tốc độ bật câu nhé!'
                          : 'Jump into Quick Reflex next to build spontaneous speed!'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDrillSubTab('reflex')}
                    className="rounded-xl bg-white px-3.5 py-2 text-xs font-extrabold text-emerald-700 hover:bg-emerald-50"
                  >
                    {locale === 'vi' ? 'Sang Phản xạ nhanh →' : 'Try Quick Reflex →'}
                  </button>
                </div>
              )}

              {/* Navigation Footer */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <button
                  type="button"
                  disabled={shadowIndex === 0}
                  onClick={() => setShadowIndex((i) => Math.max(0, i - 1))}
                  className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                >
                  ← {locale === 'vi' ? 'Câu trước' : 'Previous'}
                </button>
                <button
                  type="button"
                  disabled={
                    shadowIndex >= activeScenario.shadowingDrills.length - 1
                  }
                  onClick={() =>
                    setShadowIndex((i) =>
                      Math.min(activeScenario.shadowingDrills.length - 1, i + 1),
                    )
                  }
                  className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-40"
                >
                  {locale === 'vi' ? 'Câu tiếp theo →' : 'Next Step →'}
                </button>
              </div>
            </div>
          )}

          {/* ---- QUICK REFLEX DRILL ---- */}
          {drillSubTab === 'reflex' && activeReflexPrompt && (
            <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-4">
              {/* Stepper & Timer */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-extrabold uppercase tracking-wide text-amber-700">
                  ⚡{' '}
                  {locale === 'vi'
                    ? `Phản xạ ${reflexIndex + 1} / ${activeScenario.reflexPrompts.length}`
                    : `Reflex ${reflexIndex + 1} / ${activeScenario.reflexPrompts.length}`}
                </span>

                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold ${
                      reflexTimer !== null && reflexTimer <= 5
                        ? 'bg-rose-100 text-rose-700 animate-pulse'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    <Clock className="h-3.5 w-3.5" />
                    {reflexTimer === null
                      ? '15s'
                      : reflexTimer === 0
                        ? locale === 'vi'
                          ? 'Hết giờ! Vẫn có thể trả lời'
                          : "Time's up! Still answer"
                        : `${reflexTimer}s`}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setReflexTimer(15);
                      speakText(
                        activeReflexPrompt.question,
                        activeScenario.language,
                        1,
                      );
                    }}
                    className="inline-flex items-center gap-1 rounded-xl bg-amber-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-700"
                  >
                    <Play className="h-3.5 w-3.5" />
                    {locale === 'vi'
                      ? 'Nghe & Đếm ngược 15s'
                      : 'Play & Start 15s'}
                  </button>
                </div>
              </div>

              {/* Prompt Card */}
              <div className="rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 p-5 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-lg font-extrabold text-slate-900">
                    &ldquo;{activeReflexPrompt.question}&rdquo;
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      speakText(
                        activeReflexPrompt.question,
                        activeScenario.language,
                        0.95,
                      )
                    }
                    className="shrink-0 rounded-xl bg-white border border-amber-200 p-2 text-amber-700 hover:bg-amber-100"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>
                {activeReflexPrompt.phonetic && (
                  <p className="text-xs font-mono text-amber-700">
                    {activeReflexPrompt.phonetic}
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => setReflexShowHint((v) => !v)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-amber-800 hover:underline"
                >
                  {reflexShowHint ? (
                    <EyeOff className="h-3.5 w-3.5" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" />
                  )}
                  {reflexShowHint
                    ? locale === 'vi'
                      ? 'Ẩn nghĩa & gợi ý'
                      : 'Hide hint'
                    : locale === 'vi'
                      ? 'Xem nghĩa tiếng Việt & gợi ý trả lời'
                      : 'Show Vietnamese meaning & hint'}
                </button>

                {reflexShowHint && (
                  <div className="rounded-xl bg-white/85 border border-amber-200 p-3 space-y-1 text-xs text-slate-700">
                    <p>🇻🇳 {activeReflexPrompt.translationVi}</p>
                    <p className="text-amber-900">
                      💡 <span className="font-bold">Gợi ý:</span>{' '}
                      {activeReflexPrompt.hintVi}
                    </p>
                  </div>
                )}
              </div>

              {/* Reflex Answer Controls */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <button
                  type="button"
                  disabled={reflexProcessing}
                  onClick={() =>
                    isRecording && recordingContext === 'reflex'
                      ? stopVoiceRecording()
                      : void startVoiceRecording('reflex')
                  }
                  className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-white transition shrink-0 ${
                    isRecording && recordingContext === 'reflex'
                      ? 'bg-rose-600 animate-pulse'
                      : 'bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 disabled:opacity-50'
                  }`}
                >
                  {isRecording && recordingContext === 'reflex' ? (
                    <>
                      <MicOff className="h-4 w-4" />
                      {locale === 'vi'
                        ? `Dừng & Chấm (${recordSeconds}s)`
                        : `Stop & Score (${recordSeconds}s)`}
                    </>
                  ) : (
                    <>
                      <Mic className="h-4 w-4" />
                      {locale === 'vi' ? 'Nói câu phản xạ' : 'Speak Reflex Reply'}
                    </>
                  )}
                </button>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const trimmed = reflexTextInput.trim();
                    if (trimmed) {
                      void submitReflexAnswer({ userText: trimmed });
                    }
                  }}
                  className="flex-1 flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={reflexTextInput}
                    onChange={(e) => setReflexTextInput(e.target.value)}
                    disabled={reflexProcessing || isRecording}
                    placeholder={
                      locale === 'vi'
                        ? 'Hoặc gõ nhanh câu phản xạ...'
                        : 'Or type a quick reply...'
                    }
                    className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 focus:border-amber-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={
                      reflexProcessing || isRecording || !reflexTextInput.trim()
                    }
                    className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-40"
                  >
                    {locale === 'vi' ? 'Chấm' : 'Check'}
                  </button>
                </form>
              </div>

              {reflexProcessing && (
                <div className="flex items-center gap-2 text-xs font-semibold text-amber-700">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {locale === 'vi'
                    ? 'Đang chấm độ phản xạ & phát âm...'
                    : 'Scoring your spontaneous response...'}
                </div>
              )}

              {reflexError && (
                <p className="text-xs font-semibold text-rose-600">
                  {reflexError}
                </p>
              )}

              {/* Reflex Evaluation Result */}
              {reflexResults[reflexIndex] && (
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-2">
                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-extrabold ${scoreColorClass(
                          reflexResults[reflexIndex].pronunciationScore,
                        )}`}
                      >
                        🎤 {locale === 'vi' ? 'Phát âm' : 'Pronunciation'}:{' '}
                        {reflexResults[reflexIndex].pronunciationScore}%
                      </span>
                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-extrabold ${scoreColorClass(
                          reflexResults[reflexIndex].relevanceScore,
                        )}`}
                      >
                        🎯 {locale === 'vi' ? 'Đúng ý' : 'Relevance'}:{' '}
                        {reflexResults[reflexIndex].relevanceScore}%
                      </span>
                    </div>
                    <span className="text-xs font-bold text-emerald-600">
                      +{reflexResults[reflexIndex].xpEarned} XP
                    </span>
                  </div>

                  <p className="text-xs text-slate-700">
                    <span className="font-bold">
                      {locale === 'vi' ? 'Bạn trả lời: ' : 'Your answer: '}
                    </span>
                    &ldquo;{reflexResults[reflexIndex].userTranscript}&rdquo;
                  </p>

                  <WordAnalysisChips
                    items={reflexResults[reflexIndex].wordAnalysis}
                    locale={locale}
                  />

                  {reflexResults[reflexIndex].nativeAlternative && (
                    <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold uppercase text-emerald-800">
                          ✨{' '}
                          {locale === 'vi'
                            ? 'Cách trả lời Native-like'
                            : 'Native-like Answer'}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            speakText(
                              reflexResults[reflexIndex].nativeAlternative,
                              activeScenario.language,
                              0.95,
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2 py-0.5 text-[11px] font-bold text-white"
                        >
                          <Volume2 className="h-3 w-3" />
                          {locale === 'vi' ? 'Nghe' : 'Listen'}
                        </button>
                      </div>
                      <p className="text-sm font-semibold text-emerald-950">
                        {reflexResults[reflexIndex].nativeAlternative}
                      </p>
                    </div>
                  )}

                  <p className="text-xs text-slate-600">
                    🐷 {reflexResults[reflexIndex].feedback}
                  </p>
                </div>
              )}

              {reflexCompletedXp !== null && (
                <div className="rounded-2xl bg-amber-500 text-white p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <Trophy className="h-6 w-6 text-yellow-200" />
                    <div>
                      <p className="font-extrabold text-sm">
                        {locale === 'vi'
                          ? `Siêu tốc! Hoàn thành bài Phản xạ nhanh (+${reflexCompletedXp} XP)`
                          : `Lightning fast! Quick Reflex Completed (+${reflexCompletedXp} XP)`}
                      </p>
                      <p className="text-xs text-amber-50">
                        {locale === 'vi'
                          ? 'Giờ bạn đã sẵn sàng thực chiến trực tiếp trong Roleplay rồi!'
                          : 'You are ready to crush the live AI Roleplay now!'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStudioTab('roleplay')}
                    className="rounded-xl bg-white px-3.5 py-2 text-xs font-extrabold text-amber-700 hover:bg-amber-50"
                  >
                    {locale === 'vi' ? 'Vào Roleplay ngay →' : 'Go to Roleplay →'}
                  </button>
                </div>
              )}

              {/* Navigation Footer */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <button
                  type="button"
                  disabled={reflexIndex === 0}
                  onClick={() => {
                    setReflexIndex((i) => Math.max(0, i - 1));
                    setReflexTimer(null);
                    setReflexShowHint(false);
                  }}
                  className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                >
                  ← {locale === 'vi' ? 'Câu trước' : 'Previous'}
                </button>
                <button
                  type="button"
                  disabled={
                    reflexIndex >= activeScenario.reflexPrompts.length - 1
                  }
                  onClick={() => {
                    setReflexIndex((i) =>
                      Math.min(activeScenario.reflexPrompts.length - 1, i + 1),
                    );
                    setReflexTimer(null);
                    setReflexShowHint(false);
                  }}
                  className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-40"
                >
                  {locale === 'vi' ? 'Câu hỏi tiếp theo →' : 'Next Prompt →'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
