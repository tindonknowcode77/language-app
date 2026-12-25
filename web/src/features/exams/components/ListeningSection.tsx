'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Headphones, Play, RotateCcw, Square, Volume2 } from 'lucide-react';
import { ObjectiveQuestionList } from '@/features/exams/components/ObjectiveQuestionList';
import type { ExamLanguage, ExamSection } from '@/lib/exam-types';
import { playDialogueScript } from '@/lib/tts';

interface Props {
  section: ExamSection;
  certLabel: string;
  language: ExamLanguage;
  answers: Record<string, string>;
  flagged: Set<string>;
  onAnswer: (questionId: string, value: string) => void;
  onToggleFlag: (questionId: string) => void;
  isVi: boolean;
}

export function ListeningSection({
  section,
  certLabel,
  language,
  answers,
  flagged,
  onAnswer,
  onToggleFlag,
  isVi,
}: Props) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentLineIdx, setCurrentLineIdx] = useState(-1);
  const [playbackRate, setPlaybackRate] = useState(1.0);
  const cancelPlaybackRef = useRef<(() => void) | null>(null);

  const stopAudio = () => {
    cancelPlaybackRef.current?.();
    cancelPlaybackRef.current = null;
    setIsPlaying(false);
    setCurrentLineIdx(-1);
  };

  useEffect(() => {
    return () => {
      cancelPlaybackRef.current?.();
    };
  }, [section.id]);

  const startAudio = () => {
    const lines = section.listeningScript ?? [];
    if (lines.length === 0) return;

    cancelPlaybackRef.current?.();
    setIsPlaying(true);
    cancelPlaybackRef.current = playDialogueScript({
      lines,
      lang: language,
      rate: playbackRate,
      onLineChange: setCurrentLineIdx,
      onFinish: () => {
        setIsPlaying(false);
        setCurrentLineIdx(-1);
      },
    });
  };

  const scriptLines = section.listeningScript ?? [];
  const progressPercent =
    isPlaying && currentLineIdx >= 0 && scriptLines.length > 0
      ? Math.round(((currentLineIdx + 1) / scriptLines.length) * 100)
      : 0;

  return (
    <div className="space-y-4">
      {scriptLines.length > 0 && (
        <div className="rounded-2xl bg-gradient-to-br from-sky-900 to-indigo-950 text-white p-5 shadow-md space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-2xl bg-sky-500/25 border border-sky-400/40 flex items-center justify-center">
                <Headphones className="h-6 w-6 text-sky-200" />
              </div>
              <div>
                <div className="text-sm font-bold">
                  {isVi
                    ? `Trình phát Audio ${certLabel} Listening`
                    : `${certLabel} Listening Audio Player`}
                </div>
                <div className="text-xs text-sky-200">
                  {section.listeningContextVi ||
                    (isVi
                      ? 'Transcript sẽ tự mở khóa sau khi nộp bài'
                      : 'Transcript unlocks after submission')}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {[0.85, 1.0, 1.15].map((rate) => (
                <button
                  key={rate}
                  type="button"
                  onClick={() => setPlaybackRate(rate)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                    playbackRate === rate
                      ? 'bg-sky-400 text-slate-950'
                      : 'bg-white/10 text-sky-100 hover:bg-white/20'
                  }`}
                >
                  {rate}x
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {isPlaying ? (
              <button
                type="button"
                onClick={stopAudio}
                className="inline-flex items-center gap-2 rounded-xl bg-rose-500 px-4 py-2 text-xs font-bold text-white hover:bg-rose-600 transition"
              >
                <Square className="h-3.5 w-3.5 fill-current" />
                {isVi ? 'Dừng phát' : 'Stop Audio'}
              </button>
            ) : (
              <button
                type="button"
                onClick={startAudio}
                className="inline-flex items-center gap-2 rounded-xl bg-sky-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-sky-300 transition"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                {isVi ? 'Nghe đoạn hội thoại' : 'Play Listening Audio'}
              </button>
            )}

            <button
              type="button"
              onClick={startAudio}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/20 transition"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {isVi ? 'Nghe lại từ đầu' : 'Replay'}
            </button>

            {isPlaying && currentLineIdx >= 0 && (
              <div className="text-xs text-sky-200 font-medium flex items-center gap-2">
                <Volume2 className="h-4 w-4 animate-pulse text-sky-300" />
                <span>
                  {scriptLines[currentLineIdx]?.speaker} · {currentLineIdx + 1}/
                  {scriptLines.length}
                </span>
              </div>
            )}
          </div>

          <div className="h-2 w-full rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full bg-sky-400 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      )}

      <ObjectiveQuestionList
        questions={section.questions ?? []}
        answers={answers}
        flagged={flagged}
        onAnswer={onAnswer}
        onToggleFlag={onToggleFlag}
        isVi={isVi}
      />
    </div>
  );
}

