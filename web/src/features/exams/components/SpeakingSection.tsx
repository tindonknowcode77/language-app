'use client';

import React, { useEffect, useState } from 'react';
import { Clock, Loader2, Mic, MicOff, Volume2 } from 'lucide-react';
import { formatTimer, measureTextLength } from '@/features/exams/constants';
import { useAudioRecorder } from '@/hooks/useAudioRecorder';
import { examsApi } from '@/lib/exams-api';
import type { ExamLanguage, ExamSpeakingPrompt } from '@/lib/exam-types';
import { speakText, stopSpeech } from '@/lib/tts';

export interface SpeakingResponseState {
  transcript: string;
  audioBase64?: string;
  mimeType?: string;
  audioUrl?: string;
}

interface Props {
  prompts: ExamSpeakingPrompt[];
  language: ExamLanguage;
  token: string;
  responses: Record<string, SpeakingResponseState>;
  onUpdateResponse: (
    promptId: string,
    patch: Partial<SpeakingResponseState>,
  ) => void;
  onError: (message: string) => void;
  isVi: boolean;
}

export function SpeakingSection({
  prompts,
  language,
  token,
  responses,
  onUpdateResponse,
  onError,
  isVi,
}: Props) {
  const { recordingKey, isRecording, startRecording, stopRecording } =
    useAudioRecorder();
  const [transcribingId, setTranscribingId] = useState<string | null>(null);
  const [prepCountdown, setPrepCountdown] = useState<{
    promptId: string;
    seconds: number;
  } | null>(null);

  const unit: 'words' | 'chars' = language === 'en' ? 'words' : 'chars';

  useEffect(() => {
    if (!prepCountdown || prepCountdown.seconds <= 0) return;
    const id = window.setTimeout(() => {
      setPrepCountdown((prev) =>
        prev && prev.seconds > 1
          ? { ...prev, seconds: prev.seconds - 1 }
          : null,
      );
    }, 1000);
    return () => window.clearTimeout(id);
  }, [prepCountdown]);

  const handleStartMic = (sp: ExamSpeakingPrompt) => {
    stopSpeech();
    void startRecording({
      key: sp.id,
      lang: language,
      onLiveTranscript: (transcript) => {
        onUpdateResponse(sp.id, { transcript });
      },
      onRecorded: async ({ audioBase64, mimeType, audioUrl }) => {
        onUpdateResponse(sp.id, { audioBase64, mimeType, audioUrl });
        setTranscribingId(sp.id);
        try {
          const res = await examsApi.transcribeExamSpeaking(token, {
            audioBase64,
            mimeType,
            question: sp.question,
            language,
          });
          if (res.transcript) {
            onUpdateResponse(sp.id, { transcript: res.transcript });
          }
        } catch {
          // Keep live browser transcript or let user edit manually
        } finally {
          setTranscribingId(null);
        }
      },
      onError: () => {
        onError(
          isVi
            ? 'Không thể truy cập micro. Bạn vẫn có thể gõ trực tiếp câu trả lời vào ô bên dưới để AI chấm điểm!'
            : 'Microphone unavailable. You can type your speaking response directly below for AI grading!',
        );
      },
    });
  };

  const langHintVi =
    language === 'ja'
      ? 'tiếng Nhật'
      : language === 'zh'
        ? 'tiếng Trung'
        : 'tiếng Anh';

  return (
    <div className="space-y-5">
      {prompts.map((sp) => {
        const resp = responses[sp.id] ?? { transcript: '' };
        const recordingThis = recordingKey === sp.id;
        const transcribingThis = transcribingId === sp.id;
        const isPrepping = prepCountdown?.promptId === sp.id;

        return (
          <div
            key={sp.id}
            className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-rose-100 text-rose-800 px-3 py-0.5 text-xs font-bold">
                  Speaking Part {sp.part}
                </span>
                <h4 className="font-bold text-slate-900">{sp.title}</h4>
              </div>

              <button
                type="button"
                onClick={() => speakText(sp.question, { lang: language })}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200 transition"
              >
                <Volume2 className="h-3.5 w-3.5 text-rose-600" />
                {isVi ? 'Nghe giám khảo hỏi' : 'Play Examiner Prompt'}
              </button>
            </div>

            <div className="rounded-xl bg-rose-50/60 border border-rose-200 p-4 space-y-2.5">
              <p className="text-sm font-bold text-slate-900">{sp.question}</p>
              {sp.cueCardPoints && sp.cueCardPoints.length > 0 && (
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-rose-800">
                    {isVi ? 'Gợi ý cần đề cập:' : 'You should say:'}
                  </div>
                  <ul className="list-disc pl-5 text-xs text-slate-700 space-y-1">
                    {sp.cueCardPoints.map((pt, i) => (
                      <li key={i}>{pt}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 pt-1">
                {sp.prepSeconds && (
                  <button
                    type="button"
                    onClick={() =>
                      setPrepCountdown(
                        isPrepping
                          ? null
                          : { promptId: sp.id, seconds: sp.prepSeconds! },
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-rose-200 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    <Clock className="h-3.5 w-3.5" />
                    {isPrepping
                      ? `${isVi ? 'Chuẩn bị còn' : 'Prep left'}: ${formatTimer(prepCountdown.seconds)}`
                      : isVi
                        ? `Bấm giờ chuẩn bị (${sp.prepSeconds}s)`
                        : `Start ${sp.prepSeconds}s Prep Timer`}
                  </button>
                )}
                <span className="text-xs text-slate-500">
                  {isVi ? 'Mục tiêu nói' : 'Target speaking'}: ~{sp.speakSeconds}s
                </span>
              </div>
            </div>

            <div className="text-xs text-slate-600 bg-slate-50 rounded-xl px-3.5 py-2.5 border border-slate-100">
              <span className="font-bold text-slate-800">
                {isVi ? 'Gợi ý chiến thuật:' : 'Strategy tip:'}
              </span>{' '}
              {sp.tipsVi}
              {sp.usefulPhrases.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {sp.usefulPhrases.map((p) => (
                    <span
                      key={p}
                      className="rounded-full bg-white border border-slate-200 px-2.5 py-0.5 text-[11px] font-medium text-slate-700"
                    >
                      {p}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {recordingThis ? (
                <button
                  type="button"
                  onClick={stopRecording}
                  className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-rose-700 animate-pulse"
                >
                  <MicOff className="h-4 w-4" />
                  {isVi ? 'Dừng ghi âm' : 'Stop Recording'}
                </button>
              ) : (
                <button
                  type="button"
                  disabled={isRecording}
                  onClick={() => handleStartMic(sp)}
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-slate-800 disabled:opacity-50"
                >
                  <Mic className="h-4 w-4 text-rose-400" />
                  {resp.audioBase64
                    ? isVi
                      ? 'Ghi âm lại'
                      : 'Re-record Answer'
                    : isVi
                      ? 'Bắt đầu ghi âm trả lời'
                      : 'Start Voice Recording'}
                </button>
              )}

              {transcribingThis && (
                <span className="inline-flex items-center gap-1.5 text-xs text-indigo-600 font-semibold">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  {isVi
                    ? 'Đang chuyển giọng nói thành chữ...'
                    : 'Transcribing audio...'}
                </span>
              )}

              {resp.audioUrl && !recordingThis && (
                <audio controls src={resp.audioUrl} className="h-9 max-w-xs" />
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                {isVi
                  ? 'Bản ghi câu trả lời (tự động nhận diện hoặc nhập/chỉnh sửa thủ công):'
                  : 'Your response transcript (auto-transcribed or type/edit manually):'}
              </label>
              <textarea
                value={resp.transcript}
                onChange={(e) =>
                  onUpdateResponse(sp.id, { transcript: e.target.value })
                }
                rows={4}
                placeholder={
                  isVi
                    ? `Bấm ghi âm ở trên hoặc gõ câu trả lời ${langHintVi} của bạn tại đây...`
                    : 'Record your voice above or type your spoken response here...'
                }
                className="w-full rounded-xl border border-slate-300 p-3 text-sm text-slate-900 focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-200"
              />
              <div className="text-right text-[11px] text-slate-400 mt-1">
                {measureTextLength(resp.transcript, unit)}{' '}
                {unit === 'chars'
                  ? isVi
                    ? 'ký tự'
                    : 'chars'
                  : isVi
                    ? 'từ'
                    : 'words'}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

