'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  Download,
  History,
  Loader2,
  MessageCircle,
  Mic,
  MicOff,
  PhoneCall,
  PhoneOff,
  Save,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { PigCoachMascot, type PigMood } from '@/components/PigCoachMascot';
import { PostCallSummaryCard } from '@/components/PostCallSummaryCard';
import { ClickableText } from '@/components/WordLookupProvider';
import { api, getApiBaseUrl } from '@/lib/api';
import type {
  CallSummaryReport,
  Locale,
  SavedLiveSession,
  SavedLiveSessionMessage,
} from '@/lib/types';

export type LivePersonaId = 'chill' | 'teasing' | 'excited' | 'strict' | 'roleplay';

interface LivePersonaMeta {
  id: LivePersonaId;
  name: string;
  emoji: string;
  tagline: string;
  voiceName: string;
  activeClass: string;
}

const LIVE_PERSONAS: LivePersonaMeta[] = [
  {
    id: 'chill',
    name: 'Heo Vui Tính',
    emoji: '🐷',
    tagline: 'Hài hước, đùa vui thân thiện',
    voiceName: 'Puck',
    activeClass: 'bg-pink-600 text-white border-pink-600',
  },
  {
    id: 'teasing',
    name: 'Heo Cợt Nhả',
    emoji: '😏',
    tagline: 'Lầy lội, trêu nhẹ kiểu bạn thân',
    voiceName: 'Charon',
    activeClass: 'bg-purple-600 text-white border-purple-600',
  },
  {
    id: 'excited',
    name: 'Bạn Thân Hào Hứng',
    emoji: '🤩',
    tagline: 'Thích thú, cổ vũ siêu năng lượng',
    voiceName: 'Kore',
    activeClass: 'bg-amber-500 text-white border-amber-500',
  },
  {
    id: 'strict',
    name: 'Thầy Giáo Nghiêm Khắc',
    emoji: '🧐',
    tagline: 'Dứt khoát, chuẩn phát âm 3s',
    voiceName: 'Fenrir',
    activeClass: 'bg-slate-900 text-white border-slate-900',
  },
  {
    id: 'roleplay',
    name: 'Bạn Đồng Hành Bản Xứ',
    emoji: '🌿',
    tagline: 'Ấm áp, tự nhiên như người bản xứ',
    voiceName: 'Aoede',
    activeClass: 'bg-emerald-600 text-white border-emerald-600',
  },
];

interface LiveTranscriptItem {
  id: string;
  role: 'user' | 'ai' | 'system';
  text: string;
  personaName?: string;
  voiceName?: string;
}

interface LiveVoiceRoleplayPanelProps {
  locale: Locale;
  token?: string;
  onXpUpdated?: () => Promise<void> | void;
  onWordSavedToSrs?: () => Promise<void> | void;
  scenarioContext?: string;
  scenarioTitle?: string;
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

function getWsProxyUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_WS_PROXY_URL?.trim();
  const isBrowserProd =
    typeof window !== 'undefined' &&
    window.location.hostname !== 'localhost' &&
    window.location.hostname !== '127.0.0.1';

  if (
    explicit &&
    (!isBrowserProd ||
      !/^wss?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(explicit))
  ) {
    return explicit;
  }

  const apiUrl = getApiBaseUrl();
  try {
    const parsed = new URL(apiUrl);
    const wsProtocol = parsed.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${wsProtocol}//${parsed.host}/ws/live`;
  } catch {
    return 'ws://localhost:3000/ws/live';
  }
}

function downsampleToInt16(
  float32: Float32Array,
  inputSampleRate: number,
  targetSampleRate = 16000,
): Int16Array {
  if (inputSampleRate === targetSampleRate) {
    const out = new Int16Array(float32.length);
    for (let i = 0; i < float32.length; i++) {
      const s = Math.max(-1, Math.min(1, float32[i]));
      out[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
    }
    return out;
  }
  const ratio = inputSampleRate / targetSampleRate;
  const newLength = Math.floor(float32.length / ratio);
  const out = new Int16Array(newLength);
  for (let i = 0; i < newLength; i++) {
    const start = Math.floor(i * ratio);
    const end = Math.min(float32.length, Math.floor((i + 1) * ratio));
    let sum = 0;
    let count = 0;
    for (let j = start; j < end; j++) {
      sum += float32[j];
      count++;
    }
    const sample = count > 0 ? sum / count : 0;
    const clamped = Math.max(-1, Math.min(1, sample));
    out[i] = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff;
  }
  return out;
}

function int16ToBase64(int16: Int16Array): string {
  const bytes = new Uint8Array(int16.buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function base64Pcm24kToFloat32(base64: string): Float32Array {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const int16 = new Int16Array(bytes.buffer);
  const float32 = new Float32Array(int16.length);
  for (let i = 0; i < int16.length; i++) {
    float32[i] = int16[i] / 32768;
  }
  return float32;
}

function extractFixTags(text: string): { cleanText: string; fixes: string[] } {
  const fixes: string[] = [];
  const cleanText = text
    .replace(/<noise>/gi, '')
    .replace(/\[FIX:\s*([^\]]+)\]/gi, (_, match: string) => {
      const trimmed = match.trim();
      if (trimmed) fixes.push(trimmed);
      return '';
    })
    .replace(/\s{2,}/g, ' ')
    .trim();
  return { cleanText, fixes };
}

export function LiveVoiceRoleplayPanel({
  locale,
  token,
  onXpUpdated,
  onWordSavedToSrs,
  scenarioContext,
  scenarioTitle,
}: LiveVoiceRoleplayPanelProps) {
  const [status, setStatus] = useState<
    'disconnected' | 'connecting' | 'switching' | 'live'
  >('disconnected');
  const [activePersona, setActivePersona] = useState<LivePersonaId>('chill');
  const [activeVoiceName, setActiveVoiceName] = useState<string>('Puck');
  const [, setActiveModel] = useState<string>('');
  const [isMicMuted, setIsMicMuted] = useState(false);
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const [transcripts, setTranscripts] = useState<LiveTranscriptItem[]>([]);
  const [liveUserDraft, setLiveUserDraft] = useState('');
  const [liveAiDraft, setLiveAiDraft] = useState('');
  const [textInput, setTextInput] = useState('');

  // Saved conversation history state
  const [savedSessions, setSavedSessions] = useState<SavedLiveSession[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [savingSession, setSavingSession] = useState(false);
  const [saveToast, setSaveToast] = useState<string | null>(null);
  const [expandedSessionId, setExpandedSessionId] = useState<string | null>(null);
  const [copiedSessionId, setCopiedSessionId] = useState<string | null>(null);
  const [showHistoryDrawer, setShowHistoryDrawer] = useState(false);
  const [showTextBar, setShowTextBar] = useState(false);

  // Post-call AI Summary Report state
  const [activeSummary, setActiveSummary] = useState<CallSummaryReport | null>(
    null,
  );
  const [summaryTitle, setSummaryTitle] = useState<string | undefined>(undefined);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [summaryError, setSummaryError] = useState<string | null>(null);
  const [lastSummaryPayload, setLastSummaryPayload] = useState<{
    sessionId?: string;
    title?: string;
    durationSeconds?: number;
    messages: SavedLiveSessionMessage[];
  } | null>(null);
  const summarySectionRef = useRef<HTMLDivElement | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const micCtxRef = useRef<AudioContext | null>(null);
  const micProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const micMutedRef = useRef(false);

  const playbackCtxRef = useRef<AudioContext | null>(null);
  const nextPlayTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<AudioBufferSourceNode[]>([]);
  const aiSpeakingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const callStartedAtRef = useRef<number | null>(null);
  const lastSavedCountRef = useRef<number>(0);
  const subtitleTickerRef = useRef<HTMLDivElement | null>(null);
  const silentFramesRef = useRef<number>(0);
  const wasSpeakingRef = useRef<boolean>(false);
  const noiseFloorRef = useRef<number>(0.004);
  const lastLevelUiUpdateRef = useRef<number>(0);
  const isAiSpeakingRef = useRef<boolean>(false);

  const liveUserDraftRef = useRef('');
  const liveAiDraftRef = useRef('');
  const activePersonaRef = useRef<LivePersonaId>('chill');
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    micMutedRef.current = isMicMuted;
  }, [isMicMuted]);

  useEffect(() => {
    activePersonaRef.current = activePersona;
  }, [activePersona]);

  useEffect(() => {
    isAiSpeakingRef.current = isAiSpeaking;
  }, [isAiSpeaking]);

  const showSaveToast = useCallback((msg: string) => {
    setSaveToast(msg);
    setTimeout(() => {
      setSaveToast((curr) => (curr === msg ? null : curr));
    }, 3500);
  }, []);

  // Load saved conversations from backend MongoDB
  const loadSavedSessions = useCallback(async () => {
    if (!token) return;
    setLoadingHistory(true);
    try {
      const list = await api.listLiveSessions(token);
      setSavedSessions(list);
    } catch {
      // Ignore transient load error
    } finally {
      setLoadingHistory(false);
    }
  }, [token]);

  useEffect(() => {
    void loadSavedSessions();
  }, [loadSavedSessions]);

  const collectCurrentRealMessages = useCallback((): SavedLiveSessionMessage[] => {
    const realMessages: SavedLiveSessionMessage[] = transcripts
      .filter((t) => t.role !== 'system' && t.text.trim().length > 0)
      .map((t) => ({
        role: t.role,
        text: t.text,
        personaName: t.personaName,
        voiceName: t.voiceName,
      }));

    if (liveUserDraftRef.current.trim()) {
      realMessages.push({
        role: 'user',
        text: liveUserDraftRef.current.trim(),
        personaName: undefined,
        voiceName: undefined,
      });
    }
    if (liveAiDraftRef.current.trim()) {
      const meta = LIVE_PERSONAS.find((p) => p.id === activePersonaRef.current);
      realMessages.push({
        role: 'ai',
        text: liveAiDraftRef.current.trim(),
        personaName: meta?.name,
        voiceName: meta?.voiceName,
      });
    }
    return realMessages;
  }, [transcripts]);

  const requestSummary = useCallback(
    async (payload: {
      sessionId?: string;
      title?: string;
      durationSeconds?: number;
      messages: SavedLiveSessionMessage[];
    }) => {
      if (!token || payload.messages.length === 0) return;
      setLastSummaryPayload(payload);
      setSummaryTitle(payload.title);
      setSummaryError(null);
      setActiveSummary(null);
      setLoadingSummary(true);

      setTimeout(() => {
        summarySectionRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
        });
      }, 60);

      try {
        const res = await api.generateSessionSummary(token, {
          sessionId: payload.sessionId,
          scenarioTitle: payload.title || scenarioTitle || undefined,
          feedbackLanguage: locale,
          durationSeconds: payload.durationSeconds,
          messages: payload.messages,
        });
        setActiveSummary(res.summary);
        if (payload.sessionId) {
          setSavedSessions((prev) =>
            prev.map((s) =>
              s._id === payload.sessionId ? { ...s, summary: res.summary } : s,
            ),
          );
        }
      } catch (err) {
        setSummaryError(
          err instanceof Error
            ? err.message
            : locale === 'vi'
              ? 'Không tạo được phiếu tổng kết AI.'
              : 'Failed to generate post-call summary.',
        );
      } finally {
        setLoadingSummary(false);
      }
    },
    [locale, scenarioTitle, token],
  );

  const handleSaveCurrentConversation = useCallback(
    async (silentIfEmpty = false): Promise<SavedLiveSession | null> => {
      if (!token || savingSession) return null;
      const realMessages = collectCurrentRealMessages();

      if (realMessages.length === 0) {
        if (!silentIfEmpty) {
          showSaveToast(
            locale === 'vi'
              ? 'Chưa có câu hội thoại nào để lưu.'
              : 'No conversation messages to save yet.',
          );
        }
        return null;
      }

      if (silentIfEmpty && realMessages.length <= lastSavedCountRef.current) {
        return null;
      }

      setSavingSession(true);
      try {
        const meta =
          LIVE_PERSONAS.find((p) => p.id === activePersonaRef.current) ??
          LIVE_PERSONAS[0];
        const durationSeconds = callStartedAtRef.current
          ? Math.max(
              1,
              Math.round((Date.now() - callStartedAtRef.current) / 1000),
            )
          : 0;

        const res = await api.saveLiveSession(token, {
          title: scenarioTitle || undefined,
          personaId: meta.id,
          personaName: meta.name,
          voiceName: meta.voiceName,
          durationSeconds,
          messages: realMessages,
        });

        lastSavedCountRef.current = realMessages.length;
        setSavedSessions((prev) => [res.session, ...prev]);
        setExpandedSessionId(res.session._id);
        showSaveToast(
          locale === 'vi'
            ? `💾 Đã lưu đoạn hội thoại với ${meta.name}${res.xpEarned > 0 ? ` (+${res.xpEarned} XP)` : ''}!`
            : `💾 Conversation saved${res.xpEarned > 0 ? ` (+${res.xpEarned} XP)` : ''}!`,
        );
        if (res.xpEarned > 0 && onXpUpdated) {
          void onXpUpdated();
        }
        return res.session;
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : locale === 'vi'
              ? 'Không lưu được đoạn hội thoại.'
              : 'Failed to save conversation.',
        );
        return null;
      } finally {
        setSavingSession(false);
      }
    },
    [
      collectCurrentRealMessages,
      locale,
      onXpUpdated,
      savingSession,
      scenarioTitle,
      showSaveToast,
      token,
    ],
  );

  const handleDeleteSavedSession = async (sessionId: string) => {
    if (!token) return;
    try {
      await api.deleteLiveSession(token, sessionId);
      setSavedSessions((prev) => prev.filter((s) => s._id !== sessionId));
      if (expandedSessionId === sessionId) {
        setExpandedSessionId(null);
      }
    } catch {
      // ignore
    }
  };

  const formatSessionPlainText = (s: SavedLiveSession): string => {
    const header = `${s.title} (${s.personaName} - ${s.voiceName}) | ${formatDateTime(s.createdAt)}\n${'='.repeat(50)}\n`;
    const body = s.messages
      .map(
        (m) =>
          `${m.role === 'user' ? 'Bạn' : m.personaName || s.personaName}: ${m.text}`,
      )
      .join('\n');
    const fixSection =
      s.fixes && s.fixes.length > 0
        ? `\n\n--- CÁC CÂU SỬA CHUẨN [FIX] ---\n${s.fixes.map((f, i) => `${i + 1}. ${f}`).join('\n')}`
        : '';
    return `${header}${body}${fixSection}\n`;
  };

  const handleCopySession = async (s: SavedLiveSession) => {
    try {
      await navigator.clipboard.writeText(formatSessionPlainText(s));
      setCopiedSessionId(s._id);
      setTimeout(() => {
        setCopiedSessionId((curr) => (curr === s._id ? null : curr));
      }, 2000);
    } catch {
      // ignore
    }
  };

  const handleDownloadSession = (s: SavedLiveSession) => {
    const content = formatSessionPlainText(s);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `heo-conversation-${s._id.slice(-6)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcripts.length, liveUserDraft, liveAiDraft]);

  // Smooth horizontal auto-scroll for the live subtitle ticker right below Porky
  useEffect(() => {
    const el = subtitleTickerRef.current;
    if (!el) return;
    el.scrollTo({
      left: el.scrollWidth,
      behavior: 'smooth',
    });
  }, [liveAiDraft, liveUserDraft, transcripts.length]);

  const stopAllPlayback = useCallback(() => {
    for (const src of activeSourcesRef.current) {
      try {
        src.stop();
      } catch {
        // already ended
      }
    }
    activeSourcesRef.current = [];
    if (playbackCtxRef.current) {
      nextPlayTimeRef.current = playbackCtxRef.current.currentTime;
    }
    if (aiSpeakingTimeoutRef.current) {
      clearTimeout(aiSpeakingTimeoutRef.current);
      aiSpeakingTimeoutRef.current = null;
    }
    setIsAiSpeaking(false);
  }, []);

  const enqueueAiPcmAudio = useCallback((base64Pcm: string) => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!playbackCtxRef.current || playbackCtxRef.current.state === 'closed') {
        playbackCtxRef.current = new AudioCtx({ sampleRate: 24000 });
        nextPlayTimeRef.current = playbackCtxRef.current.currentTime;
      }
      const ctx = playbackCtxRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }

      const float32 = base64Pcm24kToFloat32(base64Pcm);
      if (float32.length === 0) return;

      const buffer = ctx.createBuffer(1, float32.length, 24000);
      buffer.getChannelData(0).set(float32);

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);

      const now = ctx.currentTime;
      const startAt = Math.max(now + 0.005, nextPlayTimeRef.current);
      source.start(startAt);
      nextPlayTimeRef.current = startAt + buffer.duration;

      activeSourcesRef.current.push(source);
      source.onended = () => {
        activeSourcesRef.current = activeSourcesRef.current.filter(
          (s) => s !== source,
        );
      };

      setIsAiSpeaking(true);
      if (aiSpeakingTimeoutRef.current) {
        clearTimeout(aiSpeakingTimeoutRef.current);
      }
      const remainingMs = Math.max(250, (nextPlayTimeRef.current - now) * 1000 + 180);
      aiSpeakingTimeoutRef.current = setTimeout(() => {
        setIsAiSpeaking(false);
      }, remainingMs);
    } catch {
      // Ignore malformed audio chunk
    }
  }, []);

  const stopMicHardware = useCallback(() => {
    if (micProcessorRef.current) {
      try {
        micProcessorRef.current.disconnect();
      } catch {
        // ignore
      }
      micProcessorRef.current = null;
    }
    if (micCtxRef.current) {
      micCtxRef.current.close().catch(() => {});
      micCtxRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop());
      micStreamRef.current = null;
    }
    setAudioLevel(0);
  }, []);

  const disconnectCall = useCallback(() => {
    stopMicHardware();
    stopAllPlayback();
    if (playbackCtxRef.current) {
      playbackCtxRef.current.close().catch(() => {});
      playbackCtxRef.current = null;
    }
    if (wsRef.current) {
      try {
        wsRef.current.close();
      } catch {
        // ignore
      }
      wsRef.current = null;
    }
    setStatus('disconnected');
  }, [stopAllPlayback, stopMicHardware]);

  const handleHangUpAndSave = useCallback(() => {
    const messagesSnapshot = collectCurrentRealMessages();
    const durationSeconds = callStartedAtRef.current
      ? Math.max(1, Math.round((Date.now() - callStartedAtRef.current) / 1000))
      : 0;
    disconnectCall();

    if (!token || messagesSnapshot.length === 0) return;

    void (async () => {
      const saved = await handleSaveCurrentConversation(true);
      await requestSummary({
        sessionId: saved?._id,
        title: saved?.title || scenarioTitle || undefined,
        durationSeconds,
        messages: messagesSnapshot,
      });
    })();
  }, [
    collectCurrentRealMessages,
    disconnectCall,
    handleSaveCurrentConversation,
    requestSummary,
    scenarioTitle,
    token,
  ]);

  const handleOpenSavedSessionSummary = useCallback(
    (s: SavedLiveSession) => {
      if (s.summary) {
        setSummaryError(null);
        setLoadingSummary(false);
        setSummaryTitle(s.title);
        setActiveSummary(s.summary);
        setLastSummaryPayload({
          sessionId: s._id,
          title: s.title,
          durationSeconds: s.durationSeconds,
          messages: s.messages,
        });
        setTimeout(() => {
          summarySectionRef.current?.scrollIntoView({
            behavior: 'smooth',
            block: 'nearest',
          });
        }, 60);
        return;
      }

      void requestSummary({
        sessionId: s._id,
        title: s.title,
        durationSeconds: s.durationSeconds,
        messages: s.messages,
      });
    },
    [requestSummary],
  );

  useEffect(() => {
    return () => {
      disconnectCall();
    };
  }, [disconnectCall]);

  const startMicStreaming = useCallback(async () => {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    });
    micStreamRef.current = stream;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new AudioCtx();
    micCtxRef.current = ctx;

    const source = ctx.createMediaStreamSource(stream);
    // 2048 samples (~42ms at 48kHz) — snappy streaming without CPU thrashing
    const processor = ctx.createScriptProcessor(2048, 1, 1);
    micProcessorRef.current = processor;

    processor.onaudioprocess = (event) => {
      if (micMutedRef.current) {
        if (Date.now() - lastLevelUiUpdateRef.current > 150) {
          lastLevelUiUpdateRef.current = Date.now();
          setAudioLevel(0);
        }
        return;
      }
      const ws = wsRef.current;
      if (!ws || ws.readyState !== WebSocket.OPEN) return;

      const input = event.inputBuffer.getChannelData(0);
      let sumSq = 0;
      for (let i = 0; i < input.length; i++) {
        sumSq += input[i] * input[i];
      }
      const rms = Math.sqrt(sumSq / input.length);

      // Throttle React audioLevel re-renders to ~8fps (120ms) so main thread & WebSocket stay instant!
      const nowMs = Date.now();
      if (nowMs - lastLevelUiUpdateRef.current > 120) {
        lastLevelUiUpdateRef.current = nowMs;
        setAudioLevel(Math.min(1, rms * 6));
      }

      // Adaptive room noise floor: never clip soft speaking voices, cleanly detect end-of-speech
      if (!wasSpeakingRef.current && rms < 0.02) {
        noiseFloorRef.current = noiseFloorRef.current * 0.94 + rms * 0.06;
      }
      const speechThreshold = Math.max(
        isAiSpeakingRef.current ? 0.018 : 0.006,
        noiseFloorRef.current * 2.1,
      );

      if (rms >= speechThreshold) {
        wasSpeakingRef.current = true;
        silentFramesRef.current = 0;
      } else {
        silentFramesRef.current += 1;
      }

      // Once user stops talking for ~280ms (7 frames), send audioStreamEnd to trigger instant AI reply!
      if (wasSpeakingRef.current && silentFramesRef.current === 7) {
        wasSpeakingRef.current = false;
        ws.send(JSON.stringify({ realtimeInput: { audioStreamEnd: true } }));
        return;
      }

      // Don't flood WebSocket with useless zero frames during long silence (> 10 frames quiet)
      if (!wasSpeakingRef.current && silentFramesRef.current > 10) {
        return;
      }

      const pcm16 =
        silentFramesRef.current > 4
          ? new Int16Array(Math.floor(input.length / (ctx.sampleRate / 16000)))
          : downsampleToInt16(input, ctx.sampleRate, 16000);
      const b64 = int16ToBase64(pcm16);

      // Official v1beta low-latency realtimeInput.audio packet
      ws.send(
        JSON.stringify({
          realtimeInput: {
            audio: {
              mimeType: 'audio/pcm;rate=16000',
              data: b64,
            },
          },
        }),
      );
    };

    source.connect(processor);
    processor.connect(ctx.destination);
  }, []);

  const startLiveCall = async () => {
    if (status !== 'disconnected') return;
    setError(null);
    setActiveSummary(null);
    setSummaryError(null);
    setLoadingSummary(false);
    setStatus('connecting');
    callStartedAtRef.current = Date.now();
    lastSavedCountRef.current = 0;

    try {
      // Prime AudioContext on user gesture so autoplay works reliably
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      playbackCtxRef.current = new AudioCtx({ sampleRate: 24000 });
      await playbackCtxRef.current.resume();
    } catch {
      // fallback
    }

    let micReady = false;
    try {
      await startMicStreaming();
      micReady = true;
    } catch {
      setError(
        locale === 'vi'
          ? 'Không mở được micro (vẫn có thể gõ tin nhắn để nghe AI trả lời bằng giọng thật!).'
          : 'Microphone unavailable (you can still type messages and hear live AI voice!).',
      );
    }

    const baseWsUrl = getWsProxyUrl();
    const wsUrl = token
      ? `${baseWsUrl}${baseWsUrl.includes('?') ? '&' : '?'}token=${encodeURIComponent(token)}`
      : baseWsUrl;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      ws.send(
        JSON.stringify({
          type: 'START_SESSION',
          personaId: activePersonaRef.current,
          scenarioContext: scenarioContext || '',
        }),
      );
    };

    ws.onmessage = (event) => {
      let data: Record<string, unknown>;
      try {
        data = JSON.parse(String(event.data)) as Record<string, unknown>;
      } catch {
        return;
      }

      if (data.type === 'PERSONA_CHANGED') {
        const persona = data.persona as {
          id: LivePersonaId;
          name: string;
          voiceName: string;
        };
        setActivePersona(persona.id);
        setActiveVoiceName(persona.voiceName);
        if (typeof data.model === 'string') setActiveModel(data.model);
        setStatus('live');
        setTranscripts((prev) => [
          ...prev,
          {
            id: `sys-${Date.now()}`,
            role: 'system',
            text:
              locale === 'vi'
                ? `🎙️ Đã kết nối giọng thật: ${persona.name} (${persona.voiceName})${micReady ? ' — Hãy bắt đầu nói!' : ''}`
                : `🎙️ Connected live voice: ${persona.name} (${persona.voiceName})`,
          },
        ]);
        return;
      }

      if (data.type === 'ERROR') {
        setError(String(data.message || 'WebSocket Proxy error'));
        return;
      }

      if (data.type === 'GEMINI_CLOSED') {
        setError(
          locale === 'vi'
            ? `Phiên Gemini Live đã đóng (${String(data.reason || '')}). Nhấn Gọi lại để tiếp tục.`
            : `Gemini Live session closed (${String(data.reason || '')}).`,
        );
        disconnectCall();
        return;
      }

      const sc = data.serverContent as
        | {
            interrupted?: boolean;
            turnComplete?: boolean;
            inputTranscription?: { text?: string };
            outputTranscription?: { text?: string };
            modelTurn?: {
              parts?: Array<{
                text?: string;
                inlineData?: { mimeType?: string; data?: string };
              }>;
            };
          }
        | undefined;

      if (!sc) return;

      // Instant barge-in interruption
      if (sc.interrupted) {
        stopAllPlayback();
      }

      // Live user speech transcript
      if (sc.inputTranscription?.text) {
        liveUserDraftRef.current += sc.inputTranscription.text;
        setLiveUserDraft(liveUserDraftRef.current);
      }

      // Live AI speech transcript
      if (sc.outputTranscription?.text) {
        liveAiDraftRef.current += sc.outputTranscription.text;
        setLiveAiDraft(liveAiDraftRef.current);
      }

      // Live AI streaming audio chunks (PCM 24kHz)
      if (sc.modelTurn?.parts) {
        for (const part of sc.modelTurn.parts) {
          if (part.inlineData?.data) {
            enqueueAiPcmAudio(part.inlineData.data);
          }
        }
      }

      // Flush transcripts to timeline when a turn completes
      if (sc.turnComplete) {
        const userText = liveUserDraftRef.current.trim();
        const aiText = liveAiDraftRef.current.trim();
        const now = Date.now();
        const meta = LIVE_PERSONAS.find((p) => p.id === activePersonaRef.current);

        setTranscripts((prev) => {
          const next = [...prev];
          if (userText) {
            next.push({ id: `u-${now}`, role: 'user', text: userText });
          }
          if (aiText) {
            next.push({
              id: `a-${now + 1}`,
              role: 'ai',
              text: aiText,
              personaName: meta?.name,
              voiceName: meta?.voiceName,
            });
          }
          return next;
        });

        liveUserDraftRef.current = '';
        liveAiDraftRef.current = '';
        setLiveUserDraft('');
        setLiveAiDraft('');
      }
    };

    ws.onerror = () => {
      setError(
        locale === 'vi'
          ? `Không kết nối được WebSocket Proxy (${getWsProxyUrl()}). Hãy chắc chắn đã chạy "npm run start:ws-proxy" trong thư mục backend.`
          : `Cannot connect to WebSocket Proxy (${getWsProxyUrl()}).`,
      );
      disconnectCall();
    };

    ws.onclose = () => {
      stopMicHardware();
      stopAllPlayback();
      setStatus('disconnected');
    };
  };

  // Hot-switch Persona / Voice WITHOUT closing WebSocket
  const handleSelectPersona = (personaId: LivePersonaId) => {
    const meta = LIVE_PERSONAS.find((p) => p.id === personaId);
    setActivePersona(personaId);
    if (meta) setActiveVoiceName(meta.voiceName);

    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      stopAllPlayback();
      setStatus('switching');
      ws.send(
        JSON.stringify({
          type: 'SWITCH_PERSONA',
          personaId,
          scenarioContext: scenarioContext || '',
        }),
      );
    }
  };

  const handleSendText = (textToSend: string) => {
    const trimmed = textToSend.trim();
    const ws = wsRef.current;
    if (!trimmed || !ws || ws.readyState !== WebSocket.OPEN) return;

    stopAllPlayback();
    setTranscripts((prev) => [
      ...prev,
      { id: `u-txt-${Date.now()}`, role: 'user', text: trimmed },
    ]);
    setTextInput('');

    ws.send(
      JSON.stringify({
        clientContent: {
          turns: [
            {
              role: 'user',
              parts: [{ text: trimmed }],
            },
          ],
          turnComplete: true,
        },
      }),
    );
  };

  const pigMood: PigMood =
    status === 'connecting' || status === 'switching'
      ? 'thinking'
      : isAiSpeaking
        ? 'speaking'
        : status === 'live' && !isMicMuted && audioLevel > 0.08
          ? 'listening'
          : status === 'live'
            ? activePersona === 'strict'
              ? 'idle'
              : 'happy'
            : 'idle';

  const currentPersonaMeta =
    LIVE_PERSONAS.find((p) => p.id === activePersona) ?? LIVE_PERSONAS[0];

  const pigMessage =
    status === 'disconnected'
      ? locale === 'vi'
        ? 'Bấm "Bắt đầu gọi thoại AI" để nói chuyện trực tiếp 2 chiều bằng giọng thật Gemini Live nhé! 📞'
        : 'Press Start Live Call for real-time 2-way voice chat with Gemini Live! 📞'
      : status === 'connecting'
        ? locale === 'vi'
          ? 'Đang kết nối đường truyền giọng thật Gemini Live...'
          : 'Connecting to Gemini Live voice stream...'
        : status === 'switching'
          ? locale === 'vi'
            ? `Đang đổi nóng sang giọng ${currentPersonaMeta.name} (${currentPersonaMeta.voiceName})...`
            : `Hot-switching voice to ${currentPersonaMeta.name} (${currentPersonaMeta.voiceName})...`
          : isAiSpeaking
            ? `${currentPersonaMeta.emoji} ${currentPersonaMeta.name} (${activeVoiceName}) đang nói...`
            : isMicMuted
              ? locale === 'vi'
                ? 'Micro đang tắt — mở micro hoặc gõ chữ để nói tiếp!'
                : 'Mic muted — unmute or type to continue!'
              : locale === 'vi'
                ? 'Đang nghe trực tiếp! Cứ nói tự nhiên như gọi điện thoại ngoài đời 🎙️'
                : 'Live! Speak naturally just like a real phone call 🎙️';

  const realMessageCount = transcripts.filter((t) => t.role !== 'system').length;

  // Compute active horizontal subtitle right underneath Porky
  const horizontalSub = (() => {
    if (liveAiDraft.trim()) {
      return {
        speaker: 'ai' as const,
        label: `${currentPersonaMeta.emoji} ${currentPersonaMeta.name}`,
        text: liveAiDraft.trim(),
        streaming: true,
      };
    }
    if (liveUserDraft.trim()) {
      return {
        speaker: 'user' as const,
        label: locale === 'vi' ? '🎙️ Bạn' : '🎙️ You',
        text: liveUserDraft.trim(),
        streaming: true,
      };
    }
    const lastSpoken = [...transcripts]
      .reverse()
      .find((t) => t.role === 'ai' || t.role === 'user');
    if (lastSpoken) {
      return {
        speaker: lastSpoken.role === 'user' ? ('user' as const) : ('ai' as const),
        label:
          lastSpoken.role === 'user'
            ? locale === 'vi'
              ? '🎙️ Bạn'
              : '🎙️ You'
            : `${currentPersonaMeta.emoji} ${lastSpoken.personaName || currentPersonaMeta.name}`,
        text: lastSpoken.text,
        streaming: false,
      };
    }
    return null;
  })();

  const personaTheme = (() => {
    switch (activePersona) {
      case 'teasing':
        return {
          orbA: 'bg-fuchsia-300/45',
          orbB: 'bg-violet-300/40',
          ring: 'border-fuchsia-300/60',
          glow: 'from-fuchsia-400/30 via-purple-400/20 to-pink-300/25',
          subBorder: 'border-fuchsia-200/80',
          barColor: 'bg-fuchsia-400',
        };
      case 'excited':
        return {
          orbA: 'bg-amber-300/45',
          orbB: 'bg-rose-300/35',
          ring: 'border-amber-300/60',
          glow: 'from-amber-400/30 via-orange-300/20 to-pink-300/25',
          subBorder: 'border-amber-200/80',
          barColor: 'bg-amber-400',
        };
      case 'strict':
        return {
          orbA: 'bg-indigo-300/45',
          orbB: 'bg-cyan-300/35',
          ring: 'border-indigo-300/60',
          glow: 'from-indigo-400/30 via-blue-400/20 to-cyan-300/25',
          subBorder: 'border-indigo-200/80',
          barColor: 'bg-cyan-400',
        };
      case 'roleplay':
        return {
          orbA: 'bg-emerald-300/40',
          orbB: 'bg-teal-300/35',
          ring: 'border-emerald-300/60',
          glow: 'from-emerald-400/30 via-teal-300/20 to-sky-300/25',
          subBorder: 'border-emerald-200/80',
          barColor: 'bg-emerald-400',
        };
      default:
        return {
          orbA: 'bg-pink-300/45',
          orbB: 'bg-indigo-300/35',
          ring: 'border-pink-300/60',
          glow: 'from-pink-400/30 via-rose-300/20 to-indigo-300/25',
          subBorder: 'border-pink-200/80',
          barColor: 'bg-pink-400',
        };
    }
  })();

  const voicePulseScale =
    status === 'live'
      ? 1 + (isAiSpeaking ? 0.14 : Math.min(0.18, audioLevel * 0.28))
      : 1;

  return (
    <div className="relative flex flex-col items-center justify-between min-h-[calc(100vh-120px)] py-4 sm:py-6 overflow-x-clip">
      {saveToast && (
        <div className="fixed bottom-6 right-6 z-50 rounded-full bg-slate-900/90 backdrop-blur-md px-4 py-2.5 text-xs font-bold text-white shadow-2xl flex items-center gap-2 border border-white/10">
          <Check className="h-4 w-4 text-emerald-400" />
          {saveToast}
        </div>
      )}

      {/* Full-Canvas Persona-Reactive Ambient Aurora (No boxy card!) */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div
          className={`absolute top-[38%] left-[50%] h-[520px] w-[520px] rounded-full blur-[110px] transition-colors duration-700 animate-porky-aurora ${personaTheme.orbA}`}
        />
        <div
          className={`absolute top-[58%] left-[28%] h-[380px] w-[380px] rounded-full blur-[110px] transition-colors duration-700 opacity-60 ${personaTheme.orbB}`}
        />
        <div
          className={`absolute top-[25%] right-[12%] h-[340px] w-[340px] rounded-full blur-[110px] transition-colors duration-700 opacity-50 ${personaTheme.orbB}`}
        />
      </div>

      {/* Centerpiece: Giant Borderless Heo + Concentric Living Orbital Halos */}
      <div className="relative z-10 flex flex-col items-center justify-center gap-6 w-full my-auto py-4">
        <div className="relative flex items-center justify-center">
          {/* Outer slow-spinning dashed orbital ring */}
          <div
            className={`pointer-events-none absolute h-[320px] w-[320px] sm:h-[380px] sm:w-[380px] rounded-full border border-dashed transition-colors duration-700 animate-porky-orbit ${personaTheme.ring}`}
          />
          {/* Second counter-rotating subtle ring with tiny orbital dots */}
          <div
            className={`pointer-events-none absolute h-[270px] w-[270px] sm:h-[325px] sm:w-[325px] rounded-full border transition-colors duration-700 animate-porky-orbit-reverse ${personaTheme.ring} opacity-60`}
          >
            <span className="absolute -top-1 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-pink-400/70 blur-[0.5px]" />
            <span className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-indigo-400/70 blur-[0.5px]" />
          </div>
          {/* Voice-reactive soft gradient aura directly behind Porky */}
          <div
            className={`pointer-events-none absolute h-[250px] w-[250px] sm:h-[300px] sm:w-[300px] rounded-full bg-gradient-to-tr blur-2xl transition-all duration-150 ${personaTheme.glow}`}
            style={{ transform: `scale(${voicePulseScale})` }}
          />

          <div className="relative z-10">
            <PigCoachMascot
              mood={pigMood}
              locale={locale}
              size="hero"
              hideBubble
              hideStatus
              audioLevel={isAiSpeaking ? 0.65 : audioLevel}
              message={pigMessage}
            />
          </div>
        </div>

        {/* Luminous Frosted-Glass Horizontal Subtitle Strip */}
        <div className="w-full max-w-2xl px-2">
          <div
            className={`relative rounded-full bg-white/75 backdrop-blur-xl border shadow-xl shadow-slate-900/5 px-4 py-2.5 flex items-center gap-3 overflow-hidden min-h-[48px] transition-colors duration-500 ${personaTheme.subBorder}`}
          >
            {horizontalSub && (
              <span
                className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                  horizontalSub.speaker === 'user'
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-pink-100 text-pink-700'
                }`}
              >
                {horizontalSub.label}
              </span>
            )}

            <div
              ref={subtitleTickerRef}
              className="flex-1 overflow-x-auto whitespace-nowrap [&::-webkit-scrollbar]:hidden scroll-smooth"
            >
              {horizontalSub ? (
                (() => {
                  const { cleanText, fixes } = extractFixTags(horizontalSub.text);
                  return (
                    <div className="inline-flex items-center gap-2.5 pr-6 text-sm sm:text-base font-semibold text-slate-800">
                      <ClickableText
                        text={cleanText || horizontalSub.text}
                        contextSentence={cleanText || horizontalSub.text}
                      />
                      {fixes.map((f, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1 rounded-full bg-emerald-100 border border-emerald-300 px-2.5 py-0.5 text-xs font-extrabold text-emerald-800"
                        >
                          ✅{' '}
                          <ClickableText
                            text={f}
                            contextSentence={f}
                            wordClassName="hover:bg-emerald-200/80 hover:text-emerald-950"
                          />
                        </span>
                      ))}
                      {horizontalSub.streaming && (
                        <span className="inline-block h-4 w-0.5 bg-pink-500 animate-pulse" />
                      )}
                    </div>
                  );
                })()
              ) : (
                <span className="block text-center text-xs font-medium text-slate-400">
                  {status === 'connecting'
                    ? locale === 'vi'
                      ? 'Đang kết nối...'
                      : 'Connecting...'
                    : status === 'switching'
                      ? locale === 'vi'
                        ? 'Đang đổi giọng...'
                        : 'Switching voice...'
                      : status === 'live'
                        ? locale === 'vi'
                          ? '🎙️ Đang lắng nghe...'
                          : '🎙️ Listening...'
                        : '• • •'}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Dynamic-Island Floating Call Control Dock */}
        <div className="flex flex-col items-center gap-3">
          {status === 'disconnected' ? (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => void startLiveCall()}
                className="group relative inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 text-white px-8 py-3.5 text-sm font-extrabold shadow-xl shadow-emerald-500/30 transition-all duration-200 hover:scale-105 active:scale-95"
              >
                <span className="pointer-events-none absolute -inset-1 rounded-full bg-emerald-400/25 blur-md group-hover:bg-emerald-400/40 transition" />
                <PhoneCall className="relative h-4 w-4" />
                <span className="relative">
                  {locale === 'vi' ? 'Gọi ngay' : 'Call Now'}
                </span>
              </button>

              {token && realMessageCount > 0 && (
                <>
                  <button
                    type="button"
                    disabled={loadingSummary}
                    onClick={() => {
                      const msgs = collectCurrentRealMessages();
                      const durationSeconds = callStartedAtRef.current
                        ? Math.max(
                            1,
                            Math.round(
                              (Date.now() - callStartedAtRef.current) / 1000,
                            ),
                          )
                        : 0;
                      void requestSummary({
                        title: scenarioTitle || undefined,
                        durationSeconds,
                        messages: msgs,
                      });
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-pink-600 to-indigo-600 hover:from-pink-700 hover:to-indigo-700 text-white px-4 py-3 text-xs font-bold shadow-md transition disabled:opacity-50"
                  >
                    {loadingSummary ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Sparkles className="h-4 w-4" />
                    )}
                    {locale === 'vi' ? 'Phiếu tổng kết' : 'Summary'}
                  </button>

                  <button
                    type="button"
                    disabled={savingSession}
                    onClick={() => void handleSaveCurrentConversation(false)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/80 backdrop-blur-md border border-slate-200 hover:bg-white text-indigo-700 px-4 py-3 text-xs font-bold shadow-md transition"
                  >
                    {savingSession ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4" />
                    )}
                    {locale === 'vi' ? 'Lưu' : 'Save'}
                  </button>
                </>
              )}
            </div>
          ) : (
            <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full bg-slate-900/90 backdrop-blur-xl border border-white/15 px-3 py-2 shadow-2xl">
              {/* Mini live soundwave inside dock */}
              <div className="flex items-center gap-0.5 h-7 px-2">
                {Array.from({ length: 10 }).map((_, i) => {
                  const level = isAiSpeaking ? 0.72 : isMicMuted ? 0.1 : audioLevel;
                  const factor = 0.4 + ((i * 7) % 10) / 14;
                  const h = Math.max(18, Math.min(100, Math.round(level * factor * 115)));
                  return (
                    <span
                      key={i}
                      className={`w-1 rounded-full transition-all duration-75 ${
                        isAiSpeaking
                          ? personaTheme.barColor
                          : isMicMuted
                            ? 'bg-slate-600'
                            : 'bg-emerald-400'
                      }`}
                      style={{ height: `${h}%` }}
                    />
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setIsMicMuted((m) => !m)}
                title={isMicMuted ? 'Bật mic' : 'Tắt mic'}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold transition ${
                  isMicMuted
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                {isMicMuted ? (
                  <MicOff className="h-4 w-4" />
                ) : (
                  <Mic className="h-4 w-4 text-emerald-400" />
                )}
                <span>{isMicMuted ? 'Bật mic' : 'Mic'}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowTextBar((v) => !v)}
                title={locale === 'vi' ? 'Nhắn chữ' : 'Type message'}
                className={`inline-flex items-center justify-center rounded-full p-2 text-xs font-bold transition ${
                  showTextBar
                    ? 'bg-indigo-500 text-white'
                    : 'bg-white/10 text-white/80 hover:bg-white/20'
                }`}
              >
                <MessageCircle className="h-4 w-4" />
              </button>

              {token && realMessageCount > 0 && (
                <button
                  type="button"
                  disabled={savingSession}
                  onClick={() => void handleSaveCurrentConversation(false)}
                  title={locale === 'vi' ? 'Lưu hội thoại' : 'Save chat'}
                  className="inline-flex items-center gap-1 rounded-full bg-indigo-500/80 hover:bg-indigo-500 text-white px-3 py-2 text-xs font-bold transition disabled:opacity-50"
                >
                  {savingSession ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Save className="h-3.5 w-3.5" />
                  )}
                  <span>{locale === 'vi' ? 'Lưu' : 'Save'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleHangUpAndSave}
                className="inline-flex items-center gap-1.5 rounded-full bg-rose-500 hover:bg-rose-600 text-white px-4 py-2 text-xs font-extrabold shadow transition"
              >
                <PhoneOff className="h-4 w-4" />
                <span>{locale === 'vi' ? 'Kết thúc' : 'End'}</span>
              </button>
            </div>
          )}

          {/* Optional glass text input (toggled by 💬 icon while live) */}
          {status === 'live' && showTextBar && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendText(textInput);
              }}
              className="w-full max-w-md flex items-center gap-2 rounded-full bg-white/80 backdrop-blur-xl border border-white shadow-lg p-1.5 pl-4"
            >
              <input
                type="text"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder={locale === 'vi' ? 'Nhắn thêm cho Heo...' : 'Type to Heo...'}
                className="flex-1 bg-transparent text-sm text-slate-800 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!textInput.trim()}
                className="inline-flex items-center justify-center rounded-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white p-2 transition"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          )}

          {error && (
            <p className="rounded-full bg-rose-50/90 border border-rose-200 px-4 py-1.5 text-xs font-semibold text-rose-700 shadow-sm">
              {error}
            </p>
          )}
        </div>

        {/* Floating Frosted-Glass Persona Dock (below Call Button) */}
        <div className="max-w-full px-2 pt-1">
          <div className="inline-flex flex-wrap items-center justify-center gap-1.5 rounded-full bg-white/65 backdrop-blur-xl border border-white/90 shadow-lg shadow-slate-900/5 p-1.5">
            {LIVE_PERSONAS.map((p) => {
              const active = activePersona === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  title={`${p.name} (${p.voiceName}) — ${p.tagline}`}
                  disabled={status === 'connecting' || status === 'switching'}
                  onClick={() => handleSelectPersona(p.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all duration-200 ${
                    active
                      ? `${p.activeClass} shadow-md scale-[1.03]`
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/80'
                  }`}
                >
                  <span className="text-sm leading-none">{p.emoji}</span>
                  <span>{p.name}</span>
                </button>
              );
            })}
            {status === 'live' && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 px-2.5 py-1 text-[11px] font-extrabold text-emerald-700 ml-1">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
                Live
              </span>
            )}
          </div>
        </div>

        {/* Post-Call Learning Summary Report (appears right after ending a call or inspecting saved history) */}
        {(loadingSummary || activeSummary || summaryError) && (
          <div ref={summarySectionRef} className="w-full flex justify-center px-2 pt-2">
            <PostCallSummaryCard
              locale={locale}
              token={token}
              summary={activeSummary}
              loading={loadingSummary}
              error={summaryError}
              sessionTitle={summaryTitle}
              onClose={() => {
                setActiveSummary(null);
                setSummaryError(null);
                setLoadingSummary(false);
              }}
              onRetry={
                lastSummaryPayload
                  ? () => void requestSummary(lastSummaryPayload)
                  : undefined
              }
              onWordSavedToSrs={onWordSavedToSrs}
            />
          </div>
        )}
      </div>

      {/* Collapsible Floating Saved History Drawer (unobtrusive, no heavy box!) */}
      {token && (
        <div className="relative z-10 w-full max-w-2xl px-2 pt-2">
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => setShowHistoryDrawer((v) => !v)}
              className="inline-flex items-center gap-2 rounded-full bg-white/65 backdrop-blur-xl border border-white/90 hover:bg-white/90 px-4 py-2 text-xs font-bold text-slate-700 shadow-sm transition"
            >
              <History className="h-3.5 w-3.5 text-pink-600" />
              <span>
                {locale === 'vi'
                  ? `Hội thoại đã lưu (${savedSessions.length})`
                  : `Saved Chats (${savedSessions.length})`}
              </span>
              {showHistoryDrawer ? (
                <ChevronUp className="h-3.5 w-3.5 text-slate-400" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              )}
            </button>
          </div>

          {showHistoryDrawer && (
            <div className="mt-3 rounded-3xl bg-white/75 backdrop-blur-xl border border-white/90 shadow-xl p-4 space-y-2.5">
              {loadingHistory ? (
                <div className="py-4 text-center text-xs text-slate-500 flex items-center justify-center">
                  <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
                </div>
              ) : savedSessions.length === 0 ? (
                <div className="py-4 text-center text-xs text-slate-400">
                  {locale === 'vi' ? 'Chưa có hội thoại nào.' : 'No saved chats yet.'}
                </div>
              ) : (
                savedSessions.map((s) => {
                  const isExpanded = expandedSessionId === s._id;
                  return (
                  <div
                    key={s._id}
                    className="rounded-2xl border border-slate-200 overflow-hidden transition hover:border-pink-200"
                  >
                    <div className="p-3.5 bg-white flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedSessionId(isExpanded ? null : s._id)
                        }
                        className="flex-1 text-left space-y-1 min-w-[200px]"
                      >
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-sm font-extrabold text-slate-900">
                            {s.title}
                          </span>
                          <span className="rounded-full bg-pink-50 border border-pink-200 px-2 py-0.5 text-[10px] font-bold text-pink-700">
                            {s.personaName} ({s.voiceName})
                          </span>
                          {s.fixes.length > 0 && (
                            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                              ✅ {s.fixes.length}{' '}
                              {locale === 'vi' ? 'câu sửa' : 'fixes'}
                            </span>
                          )}
                          {s.summary && (
                            <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                              🎯 {s.summary.overallScore}/100
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatDateTime(s.createdAt)}
                          </span>
                          <span>
                            💬 {s.messages.length}{' '}
                            {locale === 'vi' ? 'lượt nói' : 'turns'}
                          </span>
                          {s.durationSeconds > 0 && (
                            <span>⏱️ {formatDuration(s.durationSeconds)}</span>
                          )}
                        </div>
                      </button>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleOpenSavedSessionSummary(s)}
                          title={
                            s.summary
                              ? locale === 'vi'
                                ? 'Xem phiếu tổng kết AI'
                                : 'View AI summary'
                              : locale === 'vi'
                                ? 'Tạo phiếu tổng kết AI'
                                : 'Generate AI summary'
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-pink-50 border border-pink-200 px-2.5 py-1.5 text-[11px] font-bold text-pink-700 hover:bg-pink-100"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          {s.summary
                            ? locale === 'vi'
                              ? 'Tổng kết'
                              : 'Report'
                            : locale === 'vi'
                              ? 'Tạo tổng kết'
                              : 'Summarize'}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleCopySession(s)}
                          title={locale === 'vi' ? 'Sao chép' : 'Copy'}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
                        >
                          {copiedSessionId === s._id ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                              {locale === 'vi' ? 'Đã chép' : 'Copied'}
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              {locale === 'vi' ? 'Chép' : 'Copy'}
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownloadSession(s)}
                          title={locale === 'vi' ? 'Tải file .txt' : 'Download .txt'}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
                        >
                          <Download className="h-3.5 w-3.5" />
                          .txt
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteSavedSession(s._id)}
                          title={locale === 'vi' ? 'Xóa' : 'Delete'}
                          className="inline-flex items-center rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedSessionId(isExpanded ? null : s._id)
                          }
                          className="inline-flex items-center rounded-lg bg-slate-100 p-1.5 text-slate-600 hover:bg-slate-200"
                        >
                          {isExpanded ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="p-4 bg-slate-50 border-t border-slate-200 space-y-3">
                        {s.fixes.length > 0 && (
                          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 space-y-1">
                            <p className="text-[11px] font-extrabold uppercase tracking-wide text-emerald-800">
                              ✨{' '}
                              {locale === 'vi'
                                ? 'Tổng hợp câu sửa chuẩn trong buổi này'
                                : 'Key Corrections from This Session'}
                            </p>
                            {s.fixes.map((fix, idx) => (
                              <p
                                key={idx}
                                className="text-xs font-semibold text-emerald-950"
                              >
                                ✅{' '}
                                <ClickableText
                                  text={fix}
                                  contextSentence={fix}
                                  wordClassName="hover:bg-emerald-200/80 hover:text-emerald-950"
                                />
                              </p>
                            ))}
                          </div>
                        )}

                        <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                          {s.messages.map((m, idx) => {
                            if (m.role === 'user') {
                              return (
                                <div key={idx} className="flex justify-end">
                                  <div className="max-w-xl rounded-2xl rounded-tr-sm bg-indigo-600 text-white px-3 py-2 text-xs font-medium">
                                    <ClickableText
                                      text={m.text}
                                      contextSentence={m.text}
                                      wordClassName="hover:bg-white/25 hover:text-white"
                                    />
                                  </div>
                                </div>
                              );
                            }
                            const { cleanText, fixes } = extractFixTags(m.text);
                            return (
                              <div key={idx} className="flex justify-start">
                                <div className="max-w-2xl rounded-2xl rounded-tl-sm bg-white border border-slate-200 px-3 py-2 text-xs text-slate-800 space-y-1">
                                  <span className="font-extrabold text-pink-700 block">
                                    {m.personaName || s.personaName}
                                  </span>
                                  {cleanText && (
                                    <p>
                                      <ClickableText
                                        text={cleanText}
                                        contextSentence={cleanText}
                                      />
                                    </p>
                                  )}
                                  {fixes.map((fix, fIdx) => (
                                    <p
                                      key={fIdx}
                                      className="rounded-lg bg-emerald-50 border border-emerald-200 px-2 py-1 font-bold text-emerald-900"
                                    >
                                      ✅{' '}
                                      <ClickableText
                                        text={fix}
                                        contextSentence={fix}
                                        wordClassName="hover:bg-emerald-200/80 hover:text-emerald-950"
                                      />
                                    </p>
                                  ))}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
