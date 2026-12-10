'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Edit3,
  Gauge,
  Headphones,
  Mic,
  MicOff,
  RotateCcw,
  Shuffle,
  Sparkles,
  Volume2,
  Wand2,
} from 'lucide-react';
import { PigCoachMascot, type PigMood } from '@/components/PigCoachMascot';
import { tr } from '@/lib/i18n';
import type { Locale, SpeechEvaluation } from '@/lib/types';

type SpeechLangCode = 'en' | 'zh' | 'ja';

interface AiSpeechViewProps {
  locale: Locale;
  targetLanguage: string;
  suggestedPhrases: string[];
  initialPhrase?: string;
  onEvaluateText: (
    targetText: string,
    spokenText: string,
    language?: string,
  ) => Promise<SpeechEvaluation>;
  onAnalyzeAudio: (
    targetText: string,
    audioBase64: string,
    mimeType: string,
    language?: string,
  ) => Promise<SpeechEvaluation>;
}

const DEFAULT_PHRASES: Record<SpeechLangCode, string[]> = {
  en: [
    'Nice to meet you, how is your day going?',
    'Could you recommend a good local restaurant nearby?',
    'I am practicing my pronunciation with Piggy AI Coach.',
    'Thank you very much for your help today.',
    'What time does the next train arrive at the station?',
  ],
  zh: [
    '你好，很高兴认识你！',
    '请问去地铁站怎么走？',
    '我正在练习中文发音。',
    '这个菜很好吃，谢谢你！',
    '今天天气真不错。',
  ],
  ja: [
    'はじめまして、よろしくお願いします。',
    'すみません、駅はどこですか。',
    '日本語の発音を練習しています。',
    '今日はとてもいい天気ですね。',
    'ありがとうございます、とても助かりました。',
  ],
};

function detectPhraseLanguage(
  phrase: string | undefined,
  fallback: string,
): SpeechLangCode {
  if (phrase) {
    if (/[\u3040-\u30ff]/.test(phrase)) return 'ja';
    if (/[\u4e00-\u9fff]/.test(phrase)) return 'zh';
  }
  const f = fallback.toLowerCase();
  if (f.startsWith('ja')) return 'ja';
  if (f.startsWith('zh')) return 'zh';
  return 'en';
}

function ttsLangTag(code: SpeechLangCode): string {
  if (code === 'zh') return 'zh-CN';
  if (code === 'ja') return 'ja-JP';
  return 'en-US';
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        const idx = reader.result.indexOf(',');
        resolve(idx >= 0 ? reader.result.slice(idx + 1) : reader.result);
      } else {
        reject(new Error('Failed to read recorded audio'));
      }
    };
    reader.onerror = () => reject(new Error('Audio read error'));
    reader.readAsDataURL(blob);
  });
}

function formatTimer(seconds: number): string {
  const m = String(Math.floor(seconds / 60)).padStart(2, '0');
  const s = String(seconds % 60).padStart(2, '0');
  return `${m}:${s}`;
}

export function AiSpeechView({
  locale,
  targetLanguage,
  suggestedPhrases,
  initialPhrase,
  onEvaluateText,
  onAnalyzeAudio,
}: AiSpeechViewProps) {
  const [speechLang, setSpeechLang] = useState<SpeechLangCode>(() =>
    detectPhraseLanguage(initialPhrase, targetLanguage),
  );
  const [targetText, setTargetText] = useState(
    initialPhrase || suggestedPhrases[0] || DEFAULT_PHRASES.en[0],
  );
  const [spokenText, setSpokenText] = useState('');
  const [recording, setRecording] = useState(false);
  const [isSpeakingSample, setIsSpeakingSample] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const [analyzingAudio, setAnalyzingAudio] = useState(false);
  const [reEvaluating, setReEvaluating] = useState(false);
  const [evaluation, setEvaluation] = useState<SpeechEvaluation | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [audioLevel, setAudioLevel] = useState(0);
  const [waveBars, setWaveBars] = useState<number[]>(() => Array(12).fill(0.18));

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const targetTextRef = useRef(targetText);
  const speechLangRef = useRef(speechLang);

  useEffect(() => {
    targetTextRef.current = targetText;
  }, [targetText]);

  useEffect(() => {
    speechLangRef.current = speechLang;
  }, [speechLang]);

  useEffect(() => {
    if (initialPhrase) {
      const detected = detectPhraseLanguage(initialPhrase, targetLanguage);
      setSpeechLang(detected);
      setTargetText(initialPhrase);
      setSpokenText('');
      setEvaluation(null);
      setError(null);
    }
  }, [initialPhrase, targetLanguage]);

  const activePhrases = useMemo(() => {
    if (speechLang === 'en' && suggestedPhrases.length > 0) {
      const merged = Array.from(
        new Set([...suggestedPhrases.slice(0, 6), ...DEFAULT_PHRASES.en]),
      );
      return merged.slice(0, 8);
    }
    return DEFAULT_PHRASES[speechLang];
  }, [speechLang, suggestedPhrases]);

  useEffect(() => {
    return () => {
      if (recordedAudioUrl) URL.revokeObjectURL(recordedAudioUrl);
    };
  }, [recordedAudioUrl]);

  const stopAudioMeter = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => undefined);
      audioCtxRef.current = null;
    }
    setAudioLevel(0);
    setWaveBars(Array(12).fill(0.18));
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      stopAudioMeter();
      streamRef.current?.getTracks().forEach((track) => track.stop());
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleSwitchSpeechLang = (nextLang: SpeechLangCode) => {
    setSpeechLang(nextLang);
    const nextList =
      nextLang === 'en' && suggestedPhrases.length > 0
        ? suggestedPhrases
        : DEFAULT_PHRASES[nextLang];
    setTargetText(nextList[0] ?? '');
    setSpokenText('');
    setEvaluation(null);
    setError(null);
  };

  const speakText = (text: string, slow = false) => {
    if (
      !text.trim() ||
      typeof window === 'undefined' ||
      !('speechSynthesis' in window)
    ) {
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = ttsLangTag(speechLang);
    u.rate = slow ? 0.68 : 0.95;
    u.onstart = () => setIsSpeakingSample(true);
    u.onend = () => setIsSpeakingSample(false);
    u.onerror = () => setIsSpeakingSample(false);
    setIsSpeakingSample(true);
    window.speechSynthesis.speak(u);
  };

  const handleNextPhrase = () => {
    if (activePhrases.length === 0) return;
    const currentIdx = activePhrases.indexOf(targetText);
    const next = activePhrases[(currentIdx + 1) % activePhrases.length];
    setTargetText(next);
    setSpokenText('');
    setEvaluation(null);
    setError(null);
  };

  const startAudioMeter = (stream: MediaStream) => {
    try {
      const AudioContextCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioContextCtor) return;
      const ctx = new AudioContextCtor();
      audioCtxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);

      const data = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        analyser.getByteFrequencyData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) sum += data[i];
        const avg = sum / Math.max(1, data.length) / 255;
        setAudioLevel(Math.min(1, avg * 2.1));

        const nextBars: number[] = [];
        for (let b = 0; b < 12; b++) {
          const idx = Math.min(data.length - 1, Math.floor((b * data.length) / 14));
          const val = Math.max(0.16, Math.min(1, (data[idx] / 255) * 1.45));
          nextBars.push(val);
        }
        setWaveBars(nextBars);
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    } catch {
      // Fallback if Web Audio API unavailable
    }
  };

  const startRecording = async () => {
    setError(null);
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setError(
        locale === 'vi'
          ? 'Trình duyệt không hỗ trợ ghi âm micro (MediaRecorder). Bạn vẫn có thể gõ nội dung vào ô bên dưới để AI chấm điểm.'
          : 'Your browser does not support microphone recording (MediaRecorder).',
      );
      return;
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeakingSample(false);
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const preferredMime = MediaRecorder.isTypeSupported(
        'audio/webm;codecs=opus',
      )
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : MediaRecorder.isTypeSupported('audio/mp4')
            ? 'audio/mp4'
            : '';

      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        stopAudioMeter();
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }

        const mimeType = recorder.mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: mimeType });
        if (blob.size < 200) {
          setError(
            locale === 'vi'
              ? 'Bản ghi âm quá ngắn. Hãy nhấn ghi âm và đọc rõ ràng trong ít nhất 1 giây.'
              : 'Recording was too short. Please try speaking for at least 1 second.',
          );
          return;
        }

        const playbackUrl = URL.createObjectURL(blob);
        setRecordedAudioUrl(playbackUrl);

        setAnalyzingAudio(true);
        setError(null);
        try {
          const base64 = await blobToBase64(blob);
          const result = await onAnalyzeAudio(
            targetTextRef.current,
            base64,
            mimeType,
            speechLangRef.current,
          );
          setEvaluation(result);
          setSpokenText(result.transcript);
        } catch (err) {
          setError(
            err instanceof Error
              ? err.message
              : 'AI audio analysis failed. Please try again.',
          );
        } finally {
          setAnalyzingAudio(false);
        }
      };

      mediaRecorderRef.current = recorder;
      setRecordSeconds(0);
      setRecording(true);
      startAudioMeter(stream);
      recorder.start();

      timerRef.current = setInterval(() => {
        setRecordSeconds((s) => s + 1);
      }, 1000);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : locale === 'vi'
            ? 'Không thể truy cập micro. Hãy cấp quyền Micro cho trình duyệt.'
            : 'Microphone permission was denied.',
      );
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      setRecording(false);
      mediaRecorderRef.current.stop();
    }
  };

  const handleReEvaluateEdited = async () => {
    if (!spokenText.trim()) return;
    setError(null);
    setReEvaluating(true);
    try {
      const res = await onEvaluateText(
        targetText.trim() || spokenText.trim(),
        spokenText.trim(),
        speechLang,
      );
      setEvaluation(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Evaluation failed');
    } finally {
      setReEvaluating(false);
    }
  };

  const handlePracticeSingleWord = (word: string) => {
    const cleaned = word.replace(/[.,!?;:"()]/g, '').trim();
    if (!cleaned) return;
    setTargetText(cleaned);
    setSpokenText('');
    setEvaluation(null);
    speakText(cleaned, true);
  };

  const wordsToFix = (evaluation?.wordAnalysis ?? []).filter(
    (item) => item.status !== 'correct',
  );

  // Derive live Pig Coach mood
  const pigMood: PigMood = recording
    ? 'listening'
    : analyzingAudio || reEvaluating
      ? 'thinking'
      : isSpeakingSample
        ? 'speaking'
        : evaluation
          ? evaluation.overallScore >= 80
            ? 'happy'
            : 'encourage'
          : 'idle';

  const pigScoreMessage = evaluation
    ? evaluation.overallScore >= 85
      ? locale === 'vi'
        ? `Đỉnh quá! Bạn đạt ${evaluation.overallScore}% — Heo Con tặng bạn 5 sao! 🌟`
        : `Amazing! ${evaluation.overallScore}% — Piggy gives you 5 stars! 🌟`
      : evaluation.overallScore >= 70
        ? locale === 'vi'
          ? `Tốt lắm (${evaluation.overallScore}%)! Sửa nhẹ vài từ màu cam nữa là hoàn hảo! 🐷`
          : `Great (${evaluation.overallScore}%)! Polish the amber words to hit 100%! 🐷`
        : locale === 'vi'
          ? `Bạn đạt ${evaluation.overallScore}%. Nghe chậm 0.7x cùng Heo Con rồi thử lại nhé! 💪`
          : `You scored ${evaluation.overallScore}%. Try 0.7x slow mode with Piggy and retry! 💪`
    : undefined;

  // Score ring stroke calculations
  const scoreRingRadius = 42;
  const scoreRingCirc = 2 * Math.PI * scoreRingRadius;
  const scoreOffset = evaluation
    ? scoreRingCirc - (Math.min(100, Math.max(0, evaluation.overallScore)) / 100) * scoreRingCirc
    : scoreRingCirc;

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Top Bar: Title + Language Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-pink-100 text-lg">
              🐷
            </span>
            {locale === 'vi'
              ? 'Luyện nói AI cùng Heo Con Coach'
              : 'AI Speaking Studio with Piggy Coach'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {locale === 'vi'
              ? 'Nghe mẫu → Ghi âm giọng nói → Gemini AI phân tích phát âm từng từ, IPA và hướng dẫn sửa lỗi trực tiếp.'
              : 'Listen → Record your voice → Gemini AI analyzes every word with IPA tips and instant correction.'}
          </p>
        </div>

        <div className="flex items-center gap-1.5 rounded-2xl bg-white border border-slate-200 p-1 shadow-sm">
          {(
            [
              ['en', '🇬🇧 EN'],
              ['zh', '🇨🇳 中文'],
              ['ja', '🇯🇵 日本語'],
            ] as const
          ).map(([code, label]) => (
            <button
              key={code}
              type="button"
              onClick={() => handleSwitchSpeechLang(code)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                speechLang === code
                  ? 'bg-pink-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* HERO STUDIO CARD: Animated Pig Mascot + Interactive Practice Stage */}
      <div className="rounded-3xl bg-gradient-to-br from-pink-50 via-white to-blue-50 border border-pink-200/80 p-5 sm:p-6 shadow-sm">
        <div className="grid gap-6 md:grid-cols-[240px_1fr] items-center">
          {/* Left: Animated Pig AI Coach */}
          <div className="flex justify-center">
            <PigCoachMascot
              mood={pigMood}
              locale={locale}
              audioLevel={audioLevel}
              message={pigScoreMessage}
            />
          </div>

          {/* Right: Target Phrase & Voice Controls */}
          <div className="space-y-4">
            <div className="rounded-2xl bg-white/90 border border-slate-200/90 p-4 space-y-3 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-pink-600">
                  {locale === 'vi'
                    ? 'Câu mẫu luyện đọc (hoặc tự nhập / để trống nói tự do)'
                    : 'Target Sentence (or edit / leave empty to speak freely)'}
                </span>
                <button
                  type="button"
                  onClick={handleNextPhrase}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200 transition"
                >
                  <Shuffle className="h-3 w-3 text-pink-600" />
                  {locale === 'vi' ? 'Đổi câu' : 'Next'}
                </button>
              </div>

              <input
                type="text"
                value={targetText}
                onChange={(e) => setTargetText(e.target.value)}
                placeholder={tr(locale, 'targetPlaceholder')}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3 text-base sm:text-lg font-bold text-slate-900 focus:border-pink-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-pink-100 transition"
              />

              {/* Listen Controls */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={!targetText.trim()}
                  onClick={() => speakText(targetText, false)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50 border border-blue-200 px-3.5 py-2 text-xs font-bold text-blue-700 hover:bg-blue-100 disabled:opacity-40 transition"
                >
                  <Volume2 className="h-4 w-4" />
                  {locale === 'vi' ? 'Heo đọc mẫu' : 'Listen'}
                </button>
                <button
                  type="button"
                  disabled={!targetText.trim()}
                  onClick={() => speakText(targetText, true)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2 text-xs font-bold text-amber-800 hover:bg-amber-100 disabled:opacity-40 transition"
                >
                  <Gauge className="h-4 w-4 text-amber-600" />
                  {locale === 'vi' ? 'Đọc chậm 0.7x' : 'Slow 0.7x'}
                </button>
              </div>
            </div>

            {/* Primary Record Deck + Live Visualizer */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              {!recording ? (
                <button
                  type="button"
                  disabled={analyzingAudio}
                  onClick={() => void startRecording()}
                  className="flex-1 inline-flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-pink-600 to-rose-500 px-6 py-3.5 text-sm font-extrabold text-white shadow-md shadow-pink-200 hover:from-pink-700 hover:to-rose-600 disabled:opacity-50 transition"
                >
                  <Mic className="h-5 w-5" />
                  {locale === 'vi'
                    ? 'Nhấn để nói (Heo AI nghe & chấm)'
                    : 'Tap to Speak (AI Listening)'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopRecording}
                  className="flex-1 inline-flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-red-600 to-rose-600 px-6 py-3.5 text-sm font-extrabold text-white shadow-md shadow-red-200 hover:from-red-700 hover:to-rose-700 transition"
                >
                  <MicOff className="h-5 w-5 animate-pulse" />
                  {locale === 'vi'
                    ? `Dừng & Chấm điểm (${formatTimer(recordSeconds)})`
                    : `Stop & Analyze (${formatTimer(recordSeconds)})`}
                </button>
              )}

              {(spokenText || evaluation || recordedAudioUrl) && !recording && (
                <button
                  type="button"
                  onClick={() => {
                    setSpokenText('');
                    setEvaluation(null);
                    setError(null);
                    setRecordedAudioUrl(null);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs font-bold text-slate-600 hover:bg-slate-50 transition"
                >
                  <RotateCcw className="h-4 w-4" />
                  {locale === 'vi' ? 'Ghi lại' : 'Reset'}
                </button>
              )}
            </div>

            {/* Live Audio Waveform while Recording */}
            {recording && (
              <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-xs font-bold text-rose-700">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-600 animate-ping" />
                  {locale === 'vi' ? 'Đang thu âm...' : 'Recording...'}
                </div>
                <div className="flex items-center gap-1 h-7">
                  {waveBars.map((val, idx) => (
                    <span
                      key={idx}
                      className="w-1.5 rounded-full bg-gradient-to-t from-pink-500 to-rose-400 transition-all duration-75"
                      style={{ height: `${Math.round(val * 28)}px` }}
                    />
                  ))}
                </div>
                <span className="font-mono text-xs font-bold text-rose-700">
                  {formatTimer(recordSeconds)}
                </span>
              </div>
            )}

            {/* Analyzing Banner */}
            {analyzingAudio && (
              <div className="rounded-2xl bg-violet-50 border border-violet-200 px-4 py-3 flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-violet-700">
                <Sparkles className="h-4 w-4 animate-spin shrink-0" />
                {locale === 'vi'
                  ? 'Heo AI & Gemini đang nghe lại bản ghi âm, phân tích từng âm tiết...'
                  : 'Piggy AI & Gemini are analyzing your recording...'}
              </div>
            )}
          </div>
        </div>

        {/* Suggested Phrase Pills */}
        {activePhrases.length > 0 && (
          <div className="mt-5 pt-4 border-t border-pink-100 flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wide text-slate-400 mr-1">
              {locale === 'vi' ? 'Câu gợi ý:' : 'Quick phrases:'}
            </span>
            {activePhrases.map((phrase) => (
              <button
                key={phrase}
                type="button"
                onClick={() => {
                  setTargetText(phrase);
                  setSpokenText('');
                  setEvaluation(null);
                  setError(null);
                }}
                className={`rounded-full px-3 py-1 text-xs font-medium border transition ${
                  targetText === phrase
                    ? 'bg-pink-600 border-pink-600 text-white shadow-sm'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-pink-300 hover:text-pink-700'
                }`}
              >
                {phrase}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Playback & Editable Transcript Card */}
      <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-4">
        {recordedAudioUrl && (
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-xs font-bold text-slate-600">
              <Headphones className="h-4 w-4 text-pink-600" />
              {locale === 'vi'
                ? 'Nghe lại giọng bạn vừa ghi âm:'
                : 'Play back your recording:'}
            </span>
            <audio controls src={recordedAudioUrl} className="h-9 max-w-full" />
          </div>
        )}

        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-500">
              <Edit3 className="h-3.5 w-3.5 text-pink-600" />
              {locale === 'vi'
                ? 'Nội dung AI nghe thấy bạn nói (có thể chỉnh sửa & chấm lại)'
                : 'AI Recognized Transcript (editable)'}
            </label>
            {evaluation?.correctedSentence &&
              evaluation.correctedSentence !== spokenText && (
                <button
                  type="button"
                  onClick={() => setSpokenText(evaluation.correctedSentence)}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                >
                  <Wand2 className="h-3 w-3" />
                  {locale === 'vi'
                    ? 'Điền câu đã chỉnh chuẩn'
                    : 'Apply Corrected Sentence'}
                </button>
              )}
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <textarea
              rows={2}
              value={spokenText}
              onChange={(e) => setSpokenText(e.target.value)}
              placeholder={
                locale === 'vi'
                  ? 'Sau khi dừng ghi âm, AI sẽ tự điền câu bạn vừa đọc vào đây (hoặc bạn có thể gõ trực tiếp để chấm)...'
                  : 'AI will transcribe your speech here after recording, or you can type to evaluate...'
              }
              className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-pink-400 focus:outline-none focus:ring-2 focus:ring-pink-100"
            />
            <button
              type="button"
              disabled={reEvaluating || analyzingAudio || !spokenText.trim()}
              onClick={() => void handleReEvaluateEdited()}
              className="sm:self-end inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-40 transition shrink-0"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {reEvaluating
                ? '...'
                : locale === 'vi'
                  ? 'Chấm lại văn bản'
                  : 'Re-evaluate'}
            </button>
          </div>
        </div>

        {error && (
          <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">
            {error}
          </p>
        )}
      </div>

      {/* DETAILED EVALUATION RESULTS */}
      {evaluation && (
        <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-5">
          {/* Score Overview with Circular Gauge */}
          <div className="grid gap-4 sm:grid-cols-[150px_1fr] items-center">
            <div className="flex flex-col items-center justify-center">
              <div className="relative h-28 w-28">
                <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                  <circle
                    cx="50"
                    cy="50"
                    r={scoreRingRadius}
                    fill="none"
                    stroke="#f1f5f9"
                    strokeWidth="9"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r={scoreRingRadius}
                    fill="none"
                    stroke={
                      evaluation.overallScore >= 80
                        ? '#10b981'
                        : evaluation.overallScore >= 60
                          ? '#f59e0b'
                          : '#f43f5e'
                    }
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray={scoreRingCirc}
                    strokeDashoffset={scoreOffset}
                    className="transition-all duration-700"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-extrabold text-slate-900">
                    {evaluation.overallScore}%
                  </span>
                  <span className="text-[10px] font-bold uppercase text-slate-400">
                    {tr(locale, 'overall')}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-2xl bg-violet-50 border border-violet-100 p-4 text-center">
                <p className="text-2xl font-extrabold text-violet-700">
                  {evaluation.pronunciationScore}%
                </p>
                <p className="text-xs font-semibold text-slate-600 mt-1">
                  {locale === 'vi' ? 'Phát âm' : 'Pronunciation'}
                </p>
              </div>
              <div className="rounded-2xl bg-emerald-50 border border-emerald-100 p-4 text-center">
                <p className="text-2xl font-extrabold text-emerald-700">
                  {evaluation.accuracyScore}%
                </p>
                <p className="text-xs font-semibold text-slate-600 mt-1">
                  {tr(locale, 'accuracy')}
                </p>
              </div>
              <div className="rounded-2xl bg-amber-50 border border-amber-100 p-4 text-center">
                <p className="text-2xl font-extrabold text-amber-700">
                  {evaluation.fluencyScore}%
                </p>
                <p className="text-xs font-semibold text-slate-600 mt-1">
                  {tr(locale, 'fluency')}
                </p>
              </div>
            </div>
          </div>

          {/* Color-coded Word Analysis Chips */}
          {evaluation.wordAnalysis.length > 0 && (
            <div className="rounded-2xl bg-slate-50 border border-slate-100 p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span className="font-bold text-slate-700">
                  {locale === 'vi'
                    ? 'Chi tiết từng từ (bấm vào từ để Heo Con đọc chậm):'
                    : 'Word-by-word analysis (click any word for slow playback):'}
                </span>
                <div className="flex items-center gap-3 text-[11px]">
                  <span className="text-emerald-700 font-semibold">
                    ● {locale === 'vi' ? 'Chuẩn' : 'Correct'}
                  </span>
                  <span className="text-amber-700 font-semibold">
                    ● {locale === 'vi' ? 'Chưa chuẩn' : 'Mispronounced'}
                  </span>
                  <span className="text-red-600 font-semibold">
                    ● {locale === 'vi' ? 'Đọc thiếu' : 'Missing'}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {evaluation.wordAnalysis.map((item, idx) => {
                  const chipStyle =
                    item.status === 'correct'
                      ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                      : item.status === 'mispronounced'
                        ? 'bg-amber-100 text-amber-900 border border-amber-300 hover:bg-amber-200'
                        : 'bg-red-100 text-red-700 border border-red-300 line-through hover:bg-red-200';
                  return (
                    <button
                      key={`${item.word}-${idx}`}
                      type="button"
                      onClick={() => speakText(item.word, true)}
                      className={`rounded-xl px-3 py-1.5 text-sm font-bold transition ${chipStyle}`}
                    >
                      {item.word}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Actionable Fix Cards */}
          {wordsToFix.length > 0 ? (
            <div className="space-y-2.5">
              <h3 className="text-sm font-bold text-slate-900">
                {locale === 'vi'
                  ? `Các từ cần luyện sửa phát âm (${wordsToFix.length}):`
                  : `Words to polish (${wordsToFix.length}):`}
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {wordsToFix.map((item, idx) => (
                  <div
                    key={`${item.word}-fix-${idx}`}
                    className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="font-extrabold text-slate-900 text-base">
                          {item.word}
                        </span>{' '}
                        {item.ipa && (
                          <span className="text-xs font-mono text-slate-500">
                            {item.ipa}
                          </span>
                        )}
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                          item.status === 'mispronounced'
                            ? 'bg-amber-200 text-amber-900'
                            : 'bg-red-200 text-red-800'
                        }`}
                      >
                        {item.status === 'mispronounced'
                          ? locale === 'vi'
                            ? 'Lệch âm'
                            : 'Mispronounced'
                          : locale === 'vi'
                            ? 'Thiếu từ'
                            : 'Missing'}
                      </span>
                    </div>

                    {item.spokenAs && (
                      <p className="text-xs text-slate-600">
                        {locale === 'vi' ? 'AI nghe thành:' : 'Heard as:'}{' '}
                        <strong className="text-red-700">
                          &ldquo;{item.spokenAs}&rdquo;
                        </strong>
                      </p>
                    )}

                    {item.tip && (
                      <p className="text-xs text-slate-700 leading-relaxed">
                        {item.tip}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => speakText(item.word, false)}
                        className="inline-flex items-center gap-1 rounded-xl bg-white border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-blue-700 hover:bg-blue-50"
                      >
                        <Volume2 className="h-3.5 w-3.5" />{' '}
                        {locale === 'vi' ? 'Nghe chuẩn' : 'Listen'}
                      </button>
                      <button
                        type="button"
                        onClick={() => speakText(item.word, true)}
                        className="inline-flex items-center gap-1 rounded-xl bg-white border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                      >
                        <Gauge className="h-3.5 w-3.5 text-amber-600" /> 0.7x
                      </button>
                      <button
                        type="button"
                        onClick={() => handlePracticeSingleWord(item.word)}
                        className="inline-flex items-center gap-1 rounded-xl bg-pink-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-pink-700"
                      >
                        <Mic className="h-3.5 w-3.5" />
                        {locale === 'vi' ? 'Luyện sửa từ này' : 'Fix Word'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex items-center gap-2.5 text-sm font-bold text-emerald-800">
              <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
              {locale === 'vi'
                ? 'Tuyệt vời! Toàn bộ các từ trong câu đều được phát âm chuẩn!'
                : 'Awesome! Every word in your sentence was pronounced accurately!'}
            </div>
          )}

          {/* Coach Feedback & Standard Sentence */}
          <div className="rounded-2xl bg-gradient-to-r from-pink-50/70 to-blue-50/70 border border-pink-100 p-4 space-y-2.5">
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-pink-700">
              <Award className="h-4 w-4" />
              {locale === 'vi' ? 'Nhận xét từ Heo AI Coach' : 'Piggy AI Coach Feedback'} (
              {evaluation.provider})
            </p>
            <p className="text-sm text-slate-700 leading-relaxed">
              {evaluation.feedback}
            </p>
            {evaluation.correctedSentence && (
              <div className="pt-2.5 border-t border-pink-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-slate-600">
                  {locale === 'vi' ? 'Câu mẫu chuẩn:' : 'Standard sentence:'}{' '}
                  <strong className="text-slate-900">
                    {evaluation.correctedSentence}
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={() => speakText(evaluation.correctedSentence, false)}
                  className="inline-flex items-center gap-1 font-bold text-blue-700 hover:underline"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  {locale === 'vi' ? 'Nghe cả câu chuẩn' : 'Listen'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
