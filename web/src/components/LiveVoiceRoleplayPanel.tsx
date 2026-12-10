'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Loader2,
  Mic,
  MicOff,
  PhoneCall,
  PhoneOff,
  Radio,
  Send,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { PigCoachMascot, type PigMood } from '@/components/PigCoachMascot';
import type { Locale } from '@/lib/types';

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
    name: 'Porky Vui Tính',
    emoji: '🐷',
    tagline: 'Hài hước, đùa vui thân thiện',
    voiceName: 'Puck',
    activeClass: 'bg-pink-600 text-white border-pink-600',
  },
  {
    id: 'teasing',
    name: 'Porky Cợt Nhả',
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
  scenarioContext?: string;
  scenarioTitle?: string;
}

function getWsProxyUrl(): string {
  return process.env.NEXT_PUBLIC_WS_PROXY_URL || 'ws://localhost:8080';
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
  scenarioContext,
  scenarioTitle,
}: LiveVoiceRoleplayPanelProps) {
  const [status, setStatus] = useState<
    'disconnected' | 'connecting' | 'switching' | 'live'
  >('disconnected');
  const [activePersona, setActivePersona] = useState<LivePersonaId>('chill');
  const [activeVoiceName, setActiveVoiceName] = useState<string>('Puck');
  const [activeModel, setActiveModel] = useState<string>('');
  const [isMicMuted, setIsMicMuted] = useState(false);
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const [transcripts, setTranscripts] = useState<LiveTranscriptItem[]>([]);
  const [liveUserDraft, setLiveUserDraft] = useState('');
  const [liveAiDraft, setLiveAiDraft] = useState('');
  const [textInput, setTextInput] = useState('');

  const wsRef = useRef<WebSocket | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const micCtxRef = useRef<AudioContext | null>(null);
  const micProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const micMutedRef = useRef(false);

  const playbackCtxRef = useRef<AudioContext | null>(null);
  const nextPlayTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<AudioBufferSourceNode[]>([]);
  const aiSpeakingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcripts.length, liveUserDraft, liveAiDraft]);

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
      const startAt = Math.max(now + 0.02, nextPlayTimeRef.current);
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
    // 4096 samples ~85ms at 48kHz — low latency & smooth streaming
    const processor = ctx.createScriptProcessor(4096, 1, 1);
    micProcessorRef.current = processor;

    processor.onaudioprocess = (event) => {
      if (micMutedRef.current) {
        setAudioLevel(0);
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
      setAudioLevel(Math.min(1, rms * 6));

      const pcm16 = downsampleToInt16(input, ctx.sampleRate, 16000);
      const b64 = int16ToBase64(pcm16);

      ws.send(
        JSON.stringify({
          realtimeInput: {
            mediaChunks: [
              {
                mimeType: 'audio/pcm;rate=16000',
                data: b64,
              },
            ],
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
    setStatus('connecting');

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

    const ws = new WebSocket(getWsProxyUrl());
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

  return (
    <div className="rounded-3xl bg-white border border-indigo-200/90 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 p-4 sm:p-5 text-white flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold">
            <Radio
              className={`h-3.5 w-3.5 ${
                status === 'live' ? 'text-emerald-300 animate-pulse' : 'text-amber-200'
              }`}
            />
            Gemini Live Native Audio · Đổi giọng nóng (Hot Switch)
          </div>
          <h3 className="text-lg font-extrabold">
            {scenarioTitle
              ? `📞 Gọi thoại Live: ${scenarioTitle}`
              : locale === 'vi'
                ? '📞 Gọi thoại trực tiếp 2 chiều với AI (Giọng thật cảm xúc)'
                : '📞 Real-Time 2-Way Live Voice Call'}
          </h3>
          <p className="text-xs text-indigo-100">
            {locale === 'vi'
              ? 'Nói tự do không cần bấm dừng — đổi giọng ngay giữa cuộc gọi mà AI vẫn nhớ mạch hội thoại, phát âm sai sẽ phản hồi trực tiếp bằng tiếng Việt!'
              : 'Hands-free streaming voice — hot-switch AI personas mid-call with memory preserved!'}
          </p>
        </div>

        {/* Call Start / End Controls */}
        <div className="flex items-center gap-2">
          {status === 'disconnected' ? (
            <button
              type="button"
              onClick={() => void startLiveCall()}
              className="inline-flex items-center gap-2 rounded-2xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 px-5 py-3 text-sm font-extrabold shadow-lg transition"
            >
              <PhoneCall className="h-4 w-4" />
              {locale === 'vi' ? 'Bắt đầu gọi thoại AI' : 'Start Live Call'}
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setIsMicMuted((m) => !m)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-bold transition ${
                  isMicMuted
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-white/20 text-white hover:bg-white/30'
                }`}
              >
                {isMicMuted ? (
                  <>
                    <MicOff className="h-4 w-4" />
                    {locale === 'vi' ? 'Đã tắt mic' : 'Muted'}
                  </>
                ) : (
                  <>
                    <Mic className="h-4 w-4" />
                    {locale === 'vi' ? 'Mic đang bật' : 'Mic Live'}
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={disconnectCall}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white px-4 py-2.5 text-xs font-extrabold shadow transition"
              >
                <PhoneOff className="h-4 w-4" />
                {locale === 'vi' ? 'Kết thúc' : 'Hang Up'}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Hot-Switch Persona Bar (5 Real Gemini Live Voices) */}
      <div className="p-4 bg-slate-50 border-b border-slate-200 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-extrabold text-slate-700 flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
            {locale === 'vi'
              ? 'Chọn hoặc đổi giọng nóng ngay khi đang gọi:'
              : 'Pick or hot-switch AI voice mid-call:'}
          </span>
          {activeModel && status === 'live' && (
            <span className="rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-0.5 text-[11px] font-bold">
              ● Live · {activeVoiceName}
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
          {LIVE_PERSONAS.map((p) => {
            const active = activePersona === p.id;
            return (
              <button
                key={p.id}
                type="button"
                disabled={status === 'connecting' || status === 'switching'}
                onClick={() => handleSelectPersona(p.id)}
                className={`rounded-2xl border p-2.5 text-left transition ${
                  active
                    ? `${p.activeClass} shadow-md`
                    : 'bg-white border-slate-200 text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/40'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-lg">{p.emoji}</span>
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {p.voiceName}
                  </span>
                </div>
                <p className="text-xs font-extrabold mt-1 leading-tight">
                  {p.name}
                </p>
                <p
                  className={`text-[10px] mt-0.5 leading-snug ${
                    active ? 'text-white/85' : 'text-slate-500'
                  }`}
                >
                  {p.tagline}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mascot + Live Audio Status */}
      <div className="p-4 bg-gradient-to-r from-pink-50/70 via-white to-indigo-50/70 border-b border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
        <PigCoachMascot
          mood={pigMood}
          locale={locale}
          audioLevel={isAiSpeaking ? 0.65 : audioLevel}
          message={pigMessage}
        />

        {status === 'live' && (
          <div className="flex flex-col items-center gap-2 shrink-0">
            <div className="flex items-end gap-1 h-10 px-4 py-2 rounded-2xl bg-slate-900/90">
              {Array.from({ length: 12 }).map((_, i) => {
                const level = isAiSpeaking ? 0.7 : isMicMuted ? 0.08 : audioLevel;
                const factor = 0.35 + ((i * 7) % 10) / 14;
                const h = Math.max(15, Math.min(100, Math.round(level * factor * 110)));
                return (
                  <span
                    key={i}
                    className={`w-1.5 rounded-full transition-all duration-75 ${
                      isAiSpeaking
                        ? 'bg-pink-400'
                        : isMicMuted
                          ? 'bg-slate-600'
                          : 'bg-emerald-400'
                    }`}
                    style={{ height: `${h}%` }}
                  />
                );
              })}
            </div>
            <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
              {isAiSpeaking ? (
                <>
                  <Volume2 className="h-3.5 w-3.5 text-pink-500 animate-pulse" />
                  {currentPersonaMeta.name} đang trả lời...
                </>
              ) : isMicMuted ? (
                'Micro đang tắt'
              ) : (
                'Cứ nói tự nhiên — ngắt lời AI bất cứ lúc nào!'
              )}
            </span>
          </div>
        )}
      </div>

      {error && (
        <div className="px-4 py-2.5 bg-rose-50 border-b border-rose-200 text-xs font-semibold text-rose-700">
          {error}
        </div>
      )}

      {/* Live Subtitles & [FIX: ...] Cards */}
      <div className="p-4 max-h-[340px] min-h-[160px] overflow-y-auto space-y-3 bg-slate-50/50">
        {transcripts.length === 0 && !liveUserDraft && !liveAiDraft && (
          <div className="text-center py-6 space-y-2">
            <p className="text-xs font-semibold text-slate-500">
              {locale === 'vi'
                ? 'Phụ đề trực tiếp và thẻ sửa lỗi [FIX: ...] sẽ hiện ngay tại đây trong lúc nói chuyện.'
                : 'Live subtitles and [FIX: ...] correction cards will appear here during your call.'}
            </p>
            {status === 'live' && (
              <div className="flex flex-wrap justify-center gap-1.5 pt-1">
                {[
                  'Hello! Let us practice ordering coffee in English.',
                  'Chào Porky, hôm nay luyện phỏng vấn xin việc tiếng Anh nhé!',
                  '你好！我想练习中文对话。',
                  'こんにちは！日本語で会話の練習をしましょう。',
                ].map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => handleSendText(sample)}
                    className="rounded-full bg-white border border-indigo-200 px-3 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-50"
                  >
                    💬 {sample}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {transcripts.map((item) => {
          if (item.role === 'system') {
            return (
              <div key={item.id} className="text-center">
                <span className="inline-block rounded-full bg-indigo-50 border border-indigo-100 px-3 py-1 text-[11px] font-bold text-indigo-700">
                  {item.text}
                </span>
              </div>
            );
          }

          if (item.role === 'user') {
            return (
              <div key={item.id} className="flex justify-end">
                <div className="max-w-xl rounded-2xl rounded-tr-sm bg-indigo-600 text-white px-3.5 py-2.5 text-sm font-medium shadow-sm">
                  {item.text}
                </div>
              </div>
            );
          }

          const { cleanText, fixes } = extractFixTags(item.text);
          return (
            <div key={item.id} className="flex flex-col items-start space-y-1.5">
              <div className="max-w-2xl rounded-2xl rounded-tl-sm bg-white border border-slate-200 px-3.5 py-2.5 shadow-sm space-y-1.5">
                {item.personaName && (
                  <span className="text-[11px] font-extrabold text-indigo-700">
                    {item.personaName} ({item.voiceName})
                  </span>
                )}
                {cleanText && (
                  <p className="text-sm text-slate-800 leading-relaxed">
                    {cleanText}
                  </p>
                )}
                {fixes.length > 0 && (
                  <div className="space-y-1 pt-1">
                    {fixes.map((fix, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs font-bold text-emerald-900"
                      >
                        ✅ Sửa câu chuẩn: {fix}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {liveUserDraft && (
          <div className="flex justify-end">
            <div className="max-w-xl rounded-2xl bg-indigo-500/80 text-white px-3.5 py-2 text-xs italic">
              🎙️ {liveUserDraft}...
            </div>
          </div>
        )}

        {liveAiDraft && (
          <div className="flex justify-start">
            <div className="max-w-2xl rounded-2xl bg-white border border-pink-200 px-3.5 py-2 text-xs text-slate-700 italic">
              🔊 {liveAiDraft}...
            </div>
          </div>
        )}

        {(status === 'connecting' || status === 'switching') && (
          <div className="flex items-center justify-center gap-2 text-xs font-bold text-indigo-600 py-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            {status === 'connecting'
              ? 'Đang mở kết nối Gemini Live...'
              : 'Đang chuyển đổi giọng nói nóng...'}
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Optional text send bar while call is live */}
      {status === 'live' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendText(textInput);
          }}
          className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
        >
          <input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder={
              locale === 'vi'
                ? 'Nói trực tiếp qua micro, hoặc gõ thêm tin nhắn để AI trả lời bằng giọng thật...'
                : 'Speak freely via mic, or type a prompt to hear live AI voice...'
            }
            className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!textInput.trim()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-40"
          >
            <Send className="h-3.5 w-3.5" />
            {locale === 'vi' ? 'Gửi' : 'Send'}
          </button>
        </form>
      )}
    </div>
  );
}
