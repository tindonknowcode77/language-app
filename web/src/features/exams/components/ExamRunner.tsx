'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Clock,
  Headphones,
  Languages,
  Loader2,
  Mic,
  Pause,
  PenTool,
  Play,
  ScrollText,
  Send,
} from 'lucide-react';
import { ListeningSection } from '@/features/exams/components/ListeningSection';
import { ObjectiveQuestionList } from '@/features/exams/components/ObjectiveQuestionList';
import { ReadingSection } from '@/features/exams/components/ReadingSection';
import {
  SpeakingSection,
  type SpeakingResponseState,
} from '@/features/exams/components/SpeakingSection';
import { WritingSection } from '@/features/exams/components/WritingSection';
import {
  SKILL_STYLE,
  formatTimer,
  getExamLanguage,
  measureTextLength,
} from '@/features/exams/constants';
import { examsApi } from '@/lib/exams-api';
import type {
  ExamDetail,
  ExamSection,
  ExamSkill,
  ExamSubmitResponse,
  Locale,
} from '@/lib/types';
import { stopSpeech } from '@/lib/tts';

interface Props {
  locale: Locale;
  token: string;
  exam: ExamDetail;
  onExit: () => void;
  onSubmitted: (result: ExamSubmitResponse) => void;
}

const SKILL_ICON: Record<ExamSkill, React.ReactNode> = {
  vocabulary: <Languages className="h-4 w-4" />,
  grammar: <ScrollText className="h-4 w-4" />,
  listening: <Headphones className="h-4 w-4" />,
  reading: <BookOpen className="h-4 w-4" />,
  writing: <PenTool className="h-4 w-4" />,
  speaking: <Mic className="h-4 w-4" />,
};

/**
 * Interactive 4-skill Exam Runner orchestrator.
 * Manages countdown timer, section navigation, user answers, and final submission.
 */
export function ExamRunner({
  locale,
  token,
  exam,
  onExit,
  onSubmitted,
}: Props) {
  const isVi = locale === 'vi';
  const examLang = getExamLanguage(exam.cert, exam.language);
  const defaultUnit: 'words' | 'chars' = examLang === 'en' ? 'words' : 'chars';
  const certLabel = exam.cert.toUpperCase();

  const [sectionIdx, setSectionIdx] = useState(0);
  const totalSecondsInitial = Math.max(60, exam.durationMinutes * 60);
  const [secondsLeft, setSecondsLeft] = useState(totalSecondsInitial);
  const [timerPaused, setTimerPaused] = useState(false);

  const [objectiveAnswers, setObjectiveAnswers] = useState<
    Record<string, string>
  >({});
  const [flaggedQuestions, setFlaggedQuestions] = useState<Set<string>>(
    () => new Set(),
  );
  const [writingAnswers, setWritingAnswers] = useState<Record<string, string>>(
    {},
  );
  const [speakingResponses, setSpeakingResponses] = useState<
    Record<string, SpeakingResponseState>
  >({});

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const autoSubmittedRef = useRef(false);

  const currentSection: ExamSection =
    exam.sections[sectionIdx] ?? exam.sections[0];

  useEffect(() => {
    return () => stopSpeech();
  }, []);

  // Countdown timer
  useEffect(() => {
    if (timerPaused || submitting) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerPaused, submitting]);

  const progress = useMemo(() => {
    let total = 0;
    let answered = 0;
    for (const sec of exam.sections) {
      for (const q of sec.questions ?? []) {
        total += 1;
        if ((objectiveAnswers[q.id] ?? '').trim()) answered += 1;
      }
      for (const w of sec.writingTasks ?? []) {
        total += 1;
        const unit = w.lengthUnit ?? defaultUnit;
        if (measureTextLength(writingAnswers[w.id] ?? '', unit) >= 15) {
          answered += 1;
        }
      }
      for (const s of sec.speakingPrompts ?? []) {
        total += 1;
        const resp = speakingResponses[s.id];
        if (resp?.transcript?.trim() || resp?.audioBase64) answered += 1;
      }
    }
    return { total, answered };
  }, [
    exam.sections,
    objectiveAnswers,
    writingAnswers,
    speakingResponses,
    defaultUnit,
  ]);

  const handleSubmit = useCallback(async () => {
    if (submitting) return;
    stopSpeech();
    setConfirmOpen(false);
    setSubmitting(true);
    setErrorMsg(null);

    const speakingAnswers = Object.entries(speakingResponses)
      .filter(([, val]) => Boolean(val.transcript?.trim() || val.audioBase64))
      .map(([promptId, val]) => ({
        promptId,
        transcript: val.transcript?.trim() || undefined,
        audioBase64: val.audioBase64,
        mimeType: val.mimeType,
      }));

    try {
      const result = await examsApi.submitExam(token, exam.id, {
        objectiveAnswers,
        writingAnswers,
        speakingAnswers,
        durationSeconds: Math.max(1, totalSecondsInitial - secondsLeft),
        feedbackLanguage: locale,
      });
      onSubmitted(result);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : isVi
            ? 'Không thể nộp bài lúc này. Vui lòng thử lại.'
            : 'Unable to submit exam right now. Please try again.',
      );
      setSubmitting(false);
    }
  }, [
    submitting,
    speakingResponses,
    token,
    exam.id,
    objectiveAnswers,
    writingAnswers,
    totalSecondsInitial,
    secondsLeft,
    locale,
    onSubmitted,
    isVi,
  ]);

  // Auto-submit when timer hits zero
  useEffect(() => {
    if (secondsLeft === 0 && !autoSubmittedRef.current && !submitting) {
      autoSubmittedRef.current = true;
      void handleSubmit();
    }
  }, [secondsLeft, submitting, handleSubmit]);

  const toggleFlag = (questionId: string) => {
    setFlaggedQuestions((prev) => {
      const next = new Set(prev);
      if (next.has(questionId)) next.delete(questionId);
      else next.add(questionId);
      return next;
    });
  };

  const switchSection = (nextIndex: number) => {
    stopSpeech();
    setSectionIdx(nextIndex);
  };

  const isLowTime = secondsLeft <= 120;

  return (
    <div className="space-y-4">
      {/* Sticky Exam Header */}
      <div className="sticky top-[68px] z-10 rounded-2xl bg-white/95 backdrop-blur border border-slate-200 shadow-sm px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => {
              stopSpeech();
              onExit();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {isVi ? 'Thoát' : 'Exit'}
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 px-2 py-0.5 text-[11px] font-bold">
                {certLabel} {exam.mode === 'full' ? 'FULL TEST' : 'MINI TEST'} ·{' '}
                {exam.cert === 'ielts' ? `Band ${exam.bandRange}` : exam.bandRange}
              </span>
              <h2 className="text-sm font-bold text-slate-900 truncate">
                {isVi ? exam.titleVi : exam.title}
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {isVi ? 'Đã trả lời' : 'Answered'}:{' '}
              <span className="font-semibold text-slate-800">
                {progress.answered}/{progress.total}
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div
            className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-sm font-mono font-bold ${
              isLowTime
                ? 'bg-red-50 border-red-300 text-red-700 animate-pulse'
                : 'bg-slate-50 border-slate-200 text-slate-800'
            }`}
          >
            <Clock className="h-4 w-4" />
            <span>{formatTimer(secondsLeft)}</span>
            {exam.mode === 'mini' && (
              <button
                type="button"
                onClick={() => setTimerPaused((p) => !p)}
                title={timerPaused ? 'Resume' : 'Pause'}
                className="ml-1 text-slate-500 hover:text-slate-900"
              >
                {timerPaused ? (
                  <Play className="h-3.5 w-3.5" />
                ) : (
                  <Pause className="h-3.5 w-3.5" />
                )}
              </button>
            )}
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={() => setConfirmOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60 transition"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-3.5 w-3.5" />
            )}
            {submitting
              ? isVi
                ? 'AI đang chấm bài...'
                : 'Grading...'
              : isVi
                ? 'Nộp bài & Chấm điểm'
                : 'Submit & Grade'}
          </button>
        </div>
      </div>

      {/* Multi-section Stepper */}
      {exam.sections.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {exam.sections.map((sec, idx) => {
            const active = idx === sectionIdx;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => switchSection(idx)}
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {SKILL_ICON[sec.skill]}
                <span>
                  {idx + 1}.{' '}
                  {isVi
                    ? SKILL_STYLE[sec.skill].labelVi
                    : SKILL_STYLE[sec.skill].labelEn}
                </span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                    active
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {sec.durationMinutes}m
                </span>
              </button>
            );
          })}
        </div>
      )}

      {errorMsg && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-800 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Section Intro Banner */}
      <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${
                SKILL_STYLE[currentSection.skill].pillCls
              }`}
            >
              {SKILL_ICON[currentSection.skill]}
              {isVi
                ? SKILL_STYLE[currentSection.skill].labelVi
                : SKILL_STYLE[currentSection.skill].labelEn}
            </span>
            <span className="text-xs text-slate-500">
              {currentSection.subtitle}
            </span>
          </div>
          <span className="text-xs font-semibold text-slate-500">
            {isVi ? 'Thời lượng gợi ý' : 'Suggested time'}:{' '}
            {currentSection.durationMinutes} {isVi ? 'phút' : 'min'}
          </span>
        </div>
        <h3 className="text-lg font-bold text-slate-900 mt-2">
          {currentSection.title}
        </h3>
        <p className="text-sm text-slate-600 mt-1">
          {isVi ? currentSection.instructionsVi : currentSection.instructionsEn}
        </p>
      </div>

      {/* Active Skill View */}
      {(currentSection.skill === 'vocabulary' ||
        currentSection.skill === 'grammar') && (
        <ObjectiveQuestionList
          questions={currentSection.questions ?? []}
          answers={objectiveAnswers}
          flagged={flaggedQuestions}
          onAnswer={(qId, val) =>
            setObjectiveAnswers((prev) => ({ ...prev, [qId]: val }))
          }
          onToggleFlag={toggleFlag}
          isVi={isVi}
        />
      )}

      {currentSection.skill === 'listening' && (
        <ListeningSection
          section={currentSection}
          certLabel={certLabel}
          language={examLang}
          answers={objectiveAnswers}
          flagged={flaggedQuestions}
          onAnswer={(qId, val) =>
            setObjectiveAnswers((prev) => ({ ...prev, [qId]: val }))
          }
          onToggleFlag={toggleFlag}
          isVi={isVi}
        />
      )}

      {currentSection.skill === 'reading' && (
        <ReadingSection
          section={currentSection}
          answers={objectiveAnswers}
          flagged={flaggedQuestions}
          onAnswer={(qId, val) =>
            setObjectiveAnswers((prev) => ({ ...prev, [qId]: val }))
          }
          onToggleFlag={toggleFlag}
          isVi={isVi}
        />
      )}

      {currentSection.skill === 'writing' && (
        <WritingSection
          tasks={currentSection.writingTasks ?? []}
          certLabel={certLabel}
          defaultUnit={defaultUnit}
          answers={writingAnswers}
          onChange={(taskId, text) =>
            setWritingAnswers((prev) => ({ ...prev, [taskId]: text }))
          }
          isVi={isVi}
        />
      )}

      {currentSection.skill === 'speaking' && (
        <SpeakingSection
          prompts={currentSection.speakingPrompts ?? []}
          language={examLang}
          token={token}
          responses={speakingResponses}
          onUpdateResponse={(promptId, patch) =>
            setSpeakingResponses((prev) => ({
              ...prev,
              [promptId]: {
                ...(prev[promptId] ?? { transcript: '' }),
                ...patch,
              },
            }))
          }
          onError={setErrorMsg}
          isVi={isVi}
        />
      )}

      {/* Footer Navigation */}
      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          disabled={sectionIdx === 0}
          onClick={() => switchSection(Math.max(0, sectionIdx - 1))}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {isVi ? 'Phần trước' : 'Previous Section'}
        </button>

        {sectionIdx < exam.sections.length - 1 ? (
          <button
            type="button"
            onClick={() =>
              switchSection(Math.min(exam.sections.length - 1, sectionIdx + 1))
            }
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
          >
            {isVi ? 'Chuyển phần tiếp theo' : 'Next Section'}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        ) : (
          <button
            type="button"
            disabled={submitting}
            onClick={() => setConfirmOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-3.5 w-3.5" />
            )}
            {isVi ? 'Hoàn thành & Nộp bài' : 'Finish & Submit'}
          </button>
        )}
      </div>

      {/* Confirmation Modal */}
      {confirmOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 p-6 shadow-xl space-y-4">
            <h3 className="text-base font-extrabold text-slate-900">
              {isVi
                ? `Xác nhận nộp bài thi ${certLabel}?`
                : `Submit your ${certLabel} exam?`}
            </h3>
            <p className="text-sm text-slate-600">
              {isVi
                ? `Bạn đã hoàn thành ${progress.answered}/${progress.total} mục. Hệ thống sẽ chấm điểm tự động và tính điểm chuẩn ${certLabel} ngay lập tức.`
                : `You have answered ${progress.answered}/${progress.total} items. The system will grade all sections and calculate your ${certLabel} score now.`}
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                {isVi ? 'Kiểm tra lại' : 'Keep Reviewing'}
              </button>
              <button
                type="button"
                onClick={() => void handleSubmit()}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700"
              >
                {isVi ? 'Nộp bài ngay' : 'Submit Now'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
