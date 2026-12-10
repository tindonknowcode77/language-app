'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Gauge,
  HelpCircle,
  Layers,
  Mic,
  PlusCircle,
  RotateCcw,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import { tr } from '@/lib/i18n';
import type { LessonAttemptResponse, LessonDetail, Locale } from '@/lib/types';

interface LessonPlayerViewProps {
  locale: Locale;
  targetLanguage: string;
  lesson: LessonDetail | null;
  nextLessonId?: string | null;
  onEnrollVocab: (vocabId: string) => Promise<void>;
  onCompleteLesson: (payload: {
    lessonId: string;
    totalQuestions: number;
    correctAnswers: number;
    durationSeconds: number;
  }) => Promise<LessonAttemptResponse>;
  onPracticeSpeech: (phrase: string) => void;
  onGoToLesson: (lessonId: string) => void;
  onGoToCurriculum: () => void;
  onGoToSrs: () => void;
}

type LessonStep = 'vocab' | 'quiz' | 'result';

export function LessonPlayerView({
  locale,
  targetLanguage,
  lesson,
  nextLessonId,
  onEnrollVocab,
  onCompleteLesson,
  onPracticeSpeech,
  onGoToLesson,
  onGoToCurriculum,
  onGoToSrs,
}: LessonPlayerViewProps) {
  const [step, setStep] = useState<LessonStep>('vocab');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checkedQuestions, setCheckedQuestions] = useState<Record<string, boolean>>({});
  const [startedAt, setStartedAt] = useState<number>(() => Date.now());
  const [submitting, setSubmitting] = useState(false);
  const [enrollingAll, setEnrollingAll] = useState(false);
  const [enrolledIds, setEnrolledIds] = useState<Record<string, boolean>>({});
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<LessonAttemptResponse | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const resetLesson = () => {
    setStep('vocab');
    setQuestionIndex(0);
    setAnswers({});
    setCheckedQuestions({});
    setResult(null);
    setError(null);
    setStartedAt(Date.now());
  };

  useEffect(() => {
    resetLesson();
  }, [lesson?._id]);

  if (!lesson) {
    return (
      <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center space-y-3">
        <p className="text-sm text-slate-500">
          {locale === 'vi'
            ? 'Chọn một bài học từ mục Lộ trình học để bắt đầu.'
            : 'Select a lesson from the Curriculum tab to start.'}
        </p>
        <button
          type="button"
          onClick={onGoToCurriculum}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <BookOpen className="h-4 w-4" />
          {locale === 'vi' ? 'Xem lộ trình học' : 'Browse Curriculum'}
        </button>
      </div>
    );
  }

  const speakWithTts = (text: string, rate = 0.95) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = targetLanguage;
    utterance.rate = rate;
    window.speechSynthesis.speak(utterance);
  };

  const playPronunciation = (text: string, audioUrl?: string, slow = false) => {
    if (typeof window === 'undefined') return;
    if (audioUrl && !slow) {
      if (audioRef.current) audioRef.current.pause();
      const audio = new Audio(audioUrl);
      audioRef.current = audio;
      void audio.play().catch(() => speakWithTts(text, 0.95));
      return;
    }
    speakWithTts(text, slow ? 0.68 : 0.95);
  };

  const handleEnroll = async (vocabId: string) => {
    setError(null);
    try {
      await onEnrollVocab(vocabId);
      setEnrolledIds((prev) => ({ ...prev, [vocabId]: true }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to enroll card');
    }
  };

  const handleEnrollAll = async () => {
    setError(null);
    setEnrollingAll(true);
    try {
      for (const item of lesson.vocab) {
        if (!enrolledIds[item._id]) {
          await onEnrollVocab(item._id);
          setEnrolledIds((prev) => ({ ...prev, [item._id]: true }));
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to enroll cards');
    } finally {
      setEnrollingAll(false);
    }
  };

  const handleSubmit = async () => {
    setError(null);
    setSubmitting(true);
    try {
      const totalQuestions = Math.max(1, lesson.exercises.length);
      const correctAnswers =
        lesson.exercises.length === 0
          ? 1
          : lesson.exercises.reduce(
              (acc, ex) => (answers[ex.id] === ex.correctAnswer ? acc + 1 : acc),
              0,
            );
      const durationSeconds = Math.max(
        1,
        Math.round((Date.now() - startedAt) / 1000),
      );
      const res = await onCompleteLesson({
        lessonId: lesson._id,
        totalQuestions,
        correctAnswers,
        durationSeconds,
      });
      setResult(res);
      setStep('result');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit attempt');
    } finally {
      setSubmitting(false);
    }
  };

  const currentExercise = lesson.exercises[questionIndex] ?? null;
  const isCurrentChecked = currentExercise
    ? Boolean(checkedQuestions[currentExercise.id])
    : false;
  const currentAnswer = currentExercise ? answers[currentExercise.id] : undefined;
  const isCurrentCorrect =
    currentExercise && currentAnswer === currentExercise.correctAnswer;

  return (
    <div className="space-y-5">
      {/* Header + Stepper */}
      <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <button
              type="button"
              onClick={onGoToCurriculum}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-blue-600 mb-1"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {locale === 'vi' ? 'Quay lại lộ trình' : 'Back to Curriculum'}
            </button>
            <h2 className="text-xl font-bold text-slate-900">{lesson.title}</h2>
            <p className="text-sm text-slate-500">{lesson.summary}</p>
          </div>
        </div>

        {/* Interactive Step Tabs */}
        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100">
          {(
            [
              ['vocab', locale === 'vi' ? '1. Học từ vựng' : '1. Vocabulary'],
              ['quiz', locale === 'vi' ? '2. Làm bài tập' : '2. Practice Quiz'],
              ['result', locale === 'vi' ? '3. Kết quả' : '3. Results'],
            ] as const
          ).map(([key, label]) => {
            const disabled = key === 'result' && !result;
            const active = step === key;
            return (
              <button
                key={key}
                type="button"
                disabled={disabled}
                onClick={() => setStep(key)}
                className={`rounded-xl py-2 px-3 text-xs font-bold transition ${
                  active
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 disabled:opacity-45'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 p-3.5 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* STEP 1: VOCABULARY */}
      {step === 'vocab' && (
        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-lg font-bold text-slate-900">
              {tr(locale, 'vocabHeading')} ({lesson.vocab.length})
            </h3>
            {lesson.vocab.length > 0 && (
              <button
                type="button"
                disabled={enrollingAll}
                onClick={() => void handleEnrollAll()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
              >
                <PlusCircle className="h-3.5 w-3.5" />
                {enrollingAll
                  ? '...'
                  : locale === 'vi'
                    ? 'Thêm tất cả vào SRS'
                    : 'Add All to SRS'}
              </button>
            )}
          </div>

          {lesson.vocab.length === 0 ? (
            <p className="text-sm text-slate-500">
              {locale === 'vi'
                ? 'Bài học này chưa có từ vựng — bạn có thể chuyển thẳng sang bước Làm bài tập.'
                : 'No vocabulary in this lesson yet — proceed directly to the quiz.'}
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {lesson.vocab.map((item) => (
                <div
                  key={item._id}
                  className="rounded-xl bg-slate-50 border border-slate-200 p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-bold text-slate-900 text-base">
                          {item.term}
                        </p>
                        <p className="text-xs text-slate-400">
                          {item.phonetic}{' '}
                          {item.partOfSpeech ? `· ${item.partOfSpeech}` : ''}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={Boolean(enrolledIds[item._id])}
                        onClick={() => void handleEnroll(item._id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-60"
                      >
                        <PlusCircle className="h-3.5 w-3.5" />
                        {enrolledIds[item._id]
                          ? tr(locale, 'addedToSrs')
                          : 'SRS'}
                      </button>
                    </div>
                    <p className="mt-2 text-sm font-semibold text-blue-700">
                      {item.translation}
                    </p>
                  </div>

                  {item.exampleSentence && (
                    <div className="pt-2 border-t border-slate-200 text-xs text-slate-600">
                      <p className="italic">&ldquo;{item.exampleSentence}&rdquo;</p>
                      {item.exampleTranslation && (
                        <p className="text-slate-400 mt-0.5">
                          {item.exampleTranslation}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Quick Interactive Audio & Speaking Buttons */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        playPronunciation(item.term, item.audioUrl, false)
                      }
                      className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      {item.audioUrl ? 'Nghe MP3' : tr(locale, 'listen')}
                    </button>
                    <button
                      type="button"
                      onClick={() => playPronunciation(item.term, undefined, true)}
                      className="inline-flex items-center gap-1 rounded-lg bg-white border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      <Gauge className="h-3.5 w-3.5 text-amber-600" />
                      0.7x
                    </button>
                    {item.exampleSentence && (
                      <button
                        type="button"
                        onClick={() => speakWithTts(item.exampleSentence, 0.92)}
                        className="inline-flex items-center gap-1 rounded-lg bg-white border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        <Volume2 className="h-3.5 w-3.5 text-emerald-600" />
                        {locale === 'vi' ? 'Nghe ví dụ' : 'Example'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        onPracticeSpeech(item.exampleSentence || item.term)
                      }
                      className="inline-flex items-center gap-1 rounded-lg bg-violet-50 px-2.5 py-1.5 text-xs font-semibold text-violet-700 hover:bg-violet-100"
                    >
                      <Mic className="h-3.5 w-3.5" />
                      {locale === 'vi' ? 'Luyện nói' : 'Speak'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="flex justify-end pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setStep('quiz')}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition"
            >
              {locale === 'vi'
                ? 'Tiếp tục sang Bài tập'
                : 'Continue to Practice Quiz'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: INTERACTIVE QUIZ PLAYER */}
      {step === 'quiz' && (
        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-5">
          {lesson.exercises.length === 0 ? (
            <div className="text-center py-6 space-y-4">
              <p className="text-sm text-slate-600">
                {locale === 'vi'
                  ? 'Bài học này không có câu hỏi trắc nghiệm — nhấn hoàn thành để ghi nhận tiến độ và tự động lưu từ vựng vào SRS.'
                  : 'No quiz questions in this lesson — complete to save progress and auto-enroll vocab to SRS.'}
              </p>
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleSubmit()}
                className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
              >
                {submitting ? '...' : tr(locale, 'submitLesson')}
              </button>
            </div>
          ) : (
            currentExercise && (
              <>
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <HelpCircle className="h-4 w-4 text-blue-600" />
                    {locale === 'vi'
                      ? `Câu ${questionIndex + 1} / ${lesson.exercises.length}`
                      : `Question ${questionIndex + 1} of ${lesson.exercises.length}`}
                  </span>
                  <span>
                    {Object.keys(answers).length}/{lesson.exercises.length}{' '}
                    {locale === 'vi' ? 'đã chọn' : 'answered'}
                  </span>
                </div>

                {/* Progress bar */}
                <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-blue-600 transition-all"
                    style={{
                      width: `${Math.round(
                        ((questionIndex + 1) / lesson.exercises.length) * 100,
                      )}%`,
                    }}
                  />
                </div>

                <h3 className="text-lg font-bold text-slate-900">
                  {currentExercise.prompt}
                </h3>

                <div className="grid gap-2.5 sm:grid-cols-2">
                  {(currentExercise.options ?? []).map((opt) => {
                    const selected = currentAnswer === opt;
                    const isRightOpt =
                      isCurrentChecked && opt === currentExercise.correctAnswer;
                    const isWrongOpt =
                      isCurrentChecked &&
                      selected &&
                      opt !== currentExercise.correctAnswer;

                    let style =
                      'border-slate-200 bg-white text-slate-700 hover:border-blue-400';
                    if (isRightOpt) {
                      style =
                        'border-emerald-500 bg-emerald-50 text-emerald-800 font-semibold';
                    } else if (isWrongOpt) {
                      style = 'border-red-400 bg-red-50 text-red-700 font-semibold';
                    } else if (selected) {
                      style =
                        'border-blue-600 bg-blue-50 text-blue-800 font-semibold';
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={isCurrentChecked}
                        onClick={() =>
                          setAnswers((prev) => ({
                            ...prev,
                            [currentExercise.id]: opt,
                          }))
                        }
                        className={`rounded-xl border px-4 py-3.5 text-left text-sm transition ${style}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {/* Instant Feedback Banner */}
                {isCurrentChecked && (
                  <div
                    className={`rounded-xl border p-3.5 flex items-center gap-2.5 text-sm font-semibold ${
                      isCurrentCorrect
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-red-50 border-red-200 text-red-700'
                    }`}
                  >
                    {isCurrentCorrect ? (
                      <>
                        <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                        <span>
                          {locale === 'vi' ? 'Chính xác!' : 'Correct!'}
                        </span>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-5 w-5 text-red-500 shrink-0" />
                        <span>
                          {locale === 'vi'
                            ? `Chưa đúng. Đáp án đúng là: "${currentExercise.correctAnswer}"`
                            : `Not quite. Correct answer: "${currentExercise.correctAnswer}"`}
                        </span>
                      </>
                    )}
                  </div>
                )}

                {/* Navigation & Check Buttons */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() =>
                      questionIndex === 0
                        ? setStep('vocab')
                        : setQuestionIndex((i) => i - 1)
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    {questionIndex === 0
                      ? locale === 'vi'
                        ? 'Xem lại từ vựng'
                        : 'Back to Vocab'
                      : locale === 'vi'
                        ? 'Câu trước'
                        : 'Previous'}
                  </button>

                  <div className="flex items-center gap-2">
                    {!isCurrentChecked ? (
                      <button
                        type="button"
                        disabled={!currentAnswer}
                        onClick={() =>
                          setCheckedQuestions((prev) => ({
                            ...prev,
                            [currentExercise.id]: true,
                          }))
                        }
                        className="rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                      >
                        {locale === 'vi' ? 'Kiểm tra đáp án' : 'Check Answer'}
                      </button>
                    ) : questionIndex < lesson.exercises.length - 1 ? (
                      <button
                        type="button"
                        onClick={() => setQuestionIndex((i) => i + 1)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                      >
                        {locale === 'vi' ? 'Câu tiếp theo' : 'Next Question'}
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => void handleSubmit()}
                        className="rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                      >
                        {submitting ? '...' : tr(locale, 'submitLesson')}
                      </button>
                    )}
                  </div>
                </div>
              </>
            )
          )}
        </div>
      )}

      {/* STEP 3: DETAILED RESULT & NEXT ACTIONS */}
      {step === 'result' && result && (
        <div className="rounded-2xl bg-white border border-slate-200 p-8 shadow-sm text-center space-y-5">
          <div
            className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${
              result.passed
                ? 'bg-emerald-100 text-emerald-600'
                : 'bg-amber-100 text-amber-600'
            }`}
          >
            <CheckCircle2 className="h-9 w-9" />
          </div>

          <div>
            <h3 className="text-2xl font-bold text-slate-900">
              {tr(locale, 'scoreLabel')}: {result.attempt.score}%
            </h3>
            <p className="text-sm font-semibold text-blue-600 mt-1">
              +{result.attempt.xpEarned} XP
            </p>
            <p className="text-sm text-slate-600 mt-2">
              {result.passed
                ? locale === 'vi'
                  ? `Xuất sắc! Bạn đạt ≥ ${result.passThreshold}% và đã mở khóa bài tiếp theo.`
                  : `Great job! You scored ≥ ${result.passThreshold}% and unlocked the next lesson.`
                : locale === 'vi'
                  ? `Cần đạt tối thiểu ${result.passThreshold}% để mở khóa bài tiếp theo — thử làm lại nhé!`
                  : `Score at least ${result.passThreshold}% to unlock the next lesson.`}
            </p>
          </div>

          {result.enrolledVocabCount > 0 && (
            <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-4 py-1.5 text-xs font-semibold text-blue-700">
              <Sparkles className="h-3.5 w-3.5" />
              {locale === 'vi'
                ? `Đã tự động thêm ${result.enrolledVocabCount} từ vựng vào Ôn tập SRS`
                : `Auto-enrolled ${result.enrolledVocabCount} cards into SRS`}
            </div>
          )}

          <div className="flex flex-wrap justify-center gap-2.5 pt-2">
            {result.passed && nextLessonId && (
              <button
                type="button"
                onClick={() => onGoToLesson(nextLessonId)}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                {locale === 'vi' ? 'Học bài tiếp theo' : 'Next Lesson'}
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={resetLesson}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" />
              {locale === 'vi' ? 'Làm lại bài này' : 'Retry Lesson'}
            </button>
            <button
              type="button"
              onClick={onGoToSrs}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <Layers className="h-4 w-4" />
              {locale === 'vi' ? 'Ôn thẻ SRS ngay' : 'Review SRS Now'}
            </button>
            <button
              type="button"
              onClick={onGoToCurriculum}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              {locale === 'vi' ? 'Về Lộ trình học' : 'Back to Curriculum'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
