'use client';

import React, { useState } from 'react';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Clock,
  FileText,
  RotateCcw,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import { SKILL_STYLE, getExamLanguage } from '@/features/exams/constants';
import type {
  ExamAttemptRecord,
  ExamTranscriptBundle,
  Locale,
} from '@/lib/types';
import { speakText } from '@/lib/tts';

interface Props {
  locale: Locale;
  attempt: ExamAttemptRecord;
  listeningTranscripts?: ExamTranscriptBundle[];
  onBackToHub: () => void;
  onRetake: (examId: string) => void;
}

function getVerdict(attempt: ExamAttemptRecord, isVi: boolean): string {
  const cert = attempt.cert || 'ielts';
  if (cert === 'jlpt') {
    const score =
      attempt.overallScore ?? Math.round((attempt.overallBand / 9) * 180);
    if (score >= 145)
      return isVi ? 'Xuất sắc · Đạt chuẩn JLPT (合格)' : 'Excellent · Passed JLPT';
    if (score >= 90) return isVi ? 'Đạt chuẩn JLPT (合格)' : 'Passed JLPT';
    return isVi
      ? 'Chưa đạt mức đỗ (cần ≥ 90/180)'
      : 'Below pass mark (need ≥ 90/180)';
  }
  if (cert === 'hsk') {
    const score =
      attempt.overallScore ?? Math.round((attempt.overallBand / 9) * 300);
    if (score >= 240)
      return isVi ? 'Xuất sắc · Đạt chuẩn HSK (优秀)' : 'Excellent · Passed HSK';
    if (score >= 180) return isVi ? 'Đạt chuẩn HSK (通过)' : 'Passed HSK';
    return isVi
      ? 'Chưa đạt mức đỗ (cần ≥ 180/300)'
      : 'Below pass mark (need ≥ 180/300)';
  }
  const band = attempt.overallBand;
  if (band >= 8.0)
    return isVi
      ? 'Xuất sắc (Very Good / Expert User)'
      : 'Very Good / Expert User';
  if (band >= 7.0) return isVi ? 'Tốt (Good User)' : 'Good User';
  if (band >= 6.0) return isVi ? 'Khá vững (Competent User)' : 'Competent User';
  if (band >= 5.0) return isVi ? 'Trung bình khá (Modest User)' : 'Modest User';
  return isVi ? 'Đang xây nền tảng (Foundation)' : 'Building Foundation';
}

export function ExamResultView({
  locale,
  attempt,
  listeningTranscripts = [],
  onBackToHub,
  onRetake,
}: Props) {
  const isVi = locale === 'vi';
  const [showTranscript, setShowTranscript] = useState(false);

  const cert = attempt.cert || 'ielts';
  const certLabel = cert.toUpperCase();
  const examLang = getExamLanguage(cert, attempt.language);
  const maxScore =
    attempt.maxScore || (cert === 'jlpt' ? 180 : cert === 'hsk' ? 300 : 9);
  const displayMainScore =
    cert === 'ielts'
      ? attempt.overallBand.toFixed(1)
      : String(
          attempt.overallScore ??
            Math.round((attempt.overallBand / 9) * maxScore),
        );

  const heroGradient =
    cert === 'jlpt'
      ? 'from-rose-950 via-slate-900 to-pink-950'
      : cert === 'hsk'
        ? 'from-amber-950 via-slate-900 to-red-950'
        : 'from-indigo-950 via-slate-900 to-violet-950';

  const mins = Math.floor(attempt.durationSeconds / 60);
  const secs = attempt.durationSeconds % 60;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToHub}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {isVi ? 'Quay lại kho đề thi' : 'Back to Exam Hub'}
        </button>

        <button
          type="button"
          onClick={() => onRetake(attempt.examId)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 transition"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {isVi ? 'Làm lại đề này' : 'Retake Exam'}
        </button>
      </div>

      {/* Hero Score Card */}
      <div
        className={`rounded-3xl bg-gradient-to-br ${heroGradient} text-white p-6 md:p-7 shadow-lg`}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-white/15 border border-white/25 px-3 py-0.5 text-[11px] font-bold text-white">
                {certLabel} {attempt.mode === 'full' ? 'FULL MOCK' : 'MINI TEST'} ·{' '}
                {cert === 'ielts' ? `Band ${attempt.bandRange}` : attempt.bandRange}
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-amber-300 font-bold">
                <Sparkles className="h-3.5 w-3.5" />+{attempt.xpEarned} XP
              </span>
            </div>
            <h2 className="text-xl md:text-2xl font-extrabold">
              {isVi ? attempt.examTitleVi : attempt.examTitle}
            </h2>
            <p className="text-sm text-indigo-100">{getVerdict(attempt, isVi)}</p>
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300 pt-1">
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {mins}m {secs}s
              </span>
              {attempt.objectiveTotal > 0 && (
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  {attempt.objectiveCorrect}/{attempt.objectiveTotal}{' '}
                  {isVi ? 'câu đúng' : 'correct'}
                </span>
              )}
            </div>
          </div>

          <div className="h-28 w-28 rounded-3xl bg-white/10 border-2 border-white/30 flex flex-col items-center justify-center shadow-inner shrink-0">
            <span className="text-[10px] uppercase tracking-wider font-bold text-white/80">
              {cert === 'ielts' ? 'Overall Band' : `${certLabel} Score`}
            </span>
            <span className="text-4xl font-black text-white mt-0.5">
              {displayMainScore}
            </span>
            <span className="text-[10px] text-white/75">
              / {cert === 'ielts' ? '9.0' : maxScore}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-6 pt-5 border-t border-white/10">
          {attempt.skillScores.map((s) => (
            <div
              key={s.skill}
              className="rounded-2xl bg-white/10 border border-white/10 p-3.5 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-200">
                  {isVi
                    ? SKILL_STYLE[s.skill].labelVi
                    : SKILL_STYLE[s.skill].labelEn}
                </span>
                <span className="text-lg font-black text-white">
                  {cert === 'ielts'
                    ? s.band.toFixed(1)
                    : String(
                        s.scaledScore ?? Math.round((s.band / 9) * maxScore),
                      )}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-white/15 overflow-hidden">
                <div
                  className={`h-full ${SKILL_STYLE[s.skill].barCls}`}
                  style={{ width: `${Math.round((s.band / 9) * 100)}%` }}
                />
              </div>
              {typeof s.totalCount === 'number' && s.totalCount > 0 && (
                <div className="text-[11px] text-slate-300">
                  {s.correctCount}/{s.totalCount} ({s.accuracyPercent}%)
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Listening & Reading Explanations */}
      {attempt.objectiveResults.length > 0 && (
        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Award className="h-5 w-5 text-emerald-600" />
              {isVi
                ? 'Đáp án chi tiết & Giải thích từng câu'
                : 'Answer Key & Detailed Explanations'}
            </h3>
            {listeningTranscripts.length > 0 && (
              <button
                type="button"
                onClick={() => setShowTranscript((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-sky-50 border border-sky-200 px-3 py-1.5 text-xs font-bold text-sky-800 hover:bg-sky-100"
              >
                <FileText className="h-3.5 w-3.5" />
                {showTranscript
                  ? isVi
                    ? 'Ẩn Transcript Listening'
                    : 'Hide Transcript'
                  : isVi
                    ? 'Mở khóa Transcript Listening'
                    : 'Reveal Transcript'}
              </button>
            )}
          </div>

          {showTranscript && listeningTranscripts.length > 0 && (
            <div className="rounded-xl bg-sky-50/70 border border-sky-200 p-4 space-y-3">
              {listeningTranscripts.map((bundle) => (
                <div key={bundle.sectionId} className="space-y-2">
                  <div className="text-xs font-extrabold text-sky-900">
                    {bundle.title}
                  </div>
                  <div className="space-y-1.5 text-xs text-slate-700 leading-relaxed">
                    {bundle.lines.map((line, i) => (
                      <p key={i}>
                        <span className="font-bold text-slate-900">
                          {line.speaker}:
                        </span>{' '}
                        {line.text}
                      </p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-3">
            {attempt.objectiveResults.map((item) => (
              <div
                key={item.questionId}
                className={`rounded-xl border p-4 space-y-2 ${
                  item.isCorrect
                    ? 'bg-emerald-50/40 border-emerald-200'
                    : 'bg-rose-50/40 border-rose-200'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {item.isCorrect ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <span className="text-[11px] font-bold uppercase text-slate-500">
                      {isVi
                        ? SKILL_STYLE[item.skill].labelVi
                        : SKILL_STYLE[item.skill].labelEn}{' '}
                      · Q{item.number}
                    </span>
                    <p className="text-sm font-bold text-slate-900">
                      {item.prompt}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pl-7">
                  <div className="rounded-lg bg-white border border-slate-200 px-3 py-2">
                    <span className="text-slate-500">
                      {isVi ? 'Bạn chọn: ' : 'Your answer: '}
                    </span>
                    <span
                      className={`font-bold ${
                        item.isCorrect ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {item.userAnswer || (isVi ? '(Bỏ trống)' : '(Blank)')}
                    </span>
                  </div>
                  <div className="rounded-lg bg-white border border-emerald-200 px-3 py-2">
                    <span className="text-slate-500">
                      {isVi ? 'Đáp án đúng: ' : 'Correct answer: '}
                    </span>
                    <span className="font-bold text-emerald-700">
                      {item.correctAnswer}
                    </span>
                  </div>
                </div>

                <div className="pl-7 text-xs text-slate-700 space-y-1">
                  <p>{isVi ? item.explanationVi : item.explanationEn}</p>
                  {item.evidenceQuote && (
                    <p className="italic text-slate-500">
                      “{item.evidenceQuote}”
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Writing Review */}
      {attempt.writingResults.map((w) => (
        <div
          key={w.taskId}
          className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-bold uppercase text-violet-700">
                {certLabel} Writing ·{' '}
                {w.provider === 'gemini' ? 'AI Examiner' : 'Rubric Estimate'}
              </span>
              <h3 className="text-base font-extrabold text-slate-900">
                {w.title}
              </h3>
            </div>
            <div className="rounded-2xl bg-violet-600 text-white px-4 py-2 text-center">
              <div className="text-[10px] font-bold uppercase text-violet-200">
                Score
              </div>
              <div className="text-xl font-black leading-none">
                {w.bandScore.toFixed(1)}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {[
              { label: 'Task Response', val: w.criteria.taskResponse },
              {
                label: 'Coherence & Cohesion',
                val: w.criteria.coherenceCohesion,
              },
              { label: 'Lexical Resource', val: w.criteria.lexicalResource },
              { label: 'Grammar Range', val: w.criteria.grammaticalRange },
            ].map((c) => (
              <div
                key={c.label}
                className="rounded-xl bg-violet-50/70 border border-violet-100 p-3"
              >
                <div className="text-[11px] font-semibold text-slate-600">
                  {c.label}
                </div>
                <div className="text-lg font-black text-violet-900 mt-0.5">
                  {c.val.toFixed(1)}
                </div>
              </div>
            ))}
          </div>

          <p className="text-sm text-slate-700 bg-slate-50 rounded-xl p-3.5 border border-slate-100">
            {w.overallFeedbackVi}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {w.strengthsVi.length > 0 && (
              <div className="rounded-xl bg-emerald-50/60 border border-emerald-200 p-3.5 space-y-1.5">
                <div className="text-xs font-extrabold text-emerald-800">
                  {isVi ? 'Điểm mạnh' : 'Strengths'}
                </div>
                <ul className="list-disc pl-4 text-xs text-emerald-950 space-y-1">
                  {w.strengthsVi.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            )}
            {w.improvementsVi.length > 0 && (
              <div className="rounded-xl bg-amber-50/60 border border-amber-200 p-3.5 space-y-1.5">
                <div className="text-xs font-extrabold text-amber-900">
                  {isVi ? 'Gợi ý cải thiện' : 'How to Improve'}
                </div>
                <ul className="list-disc pl-4 text-xs text-amber-950 space-y-1">
                  {w.improvementsVi.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {w.correctedExcerpts.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-extrabold text-slate-800">
                {isVi ? 'Gợi ý nâng cấp câu' : 'Suggested Upgrades'}
              </div>
              {w.correctedExcerpts.map((ex, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-slate-200 p-3 text-xs space-y-1"
                >
                  <div className="text-rose-700 line-through">{ex.original}</div>
                  <div className="text-emerald-800 font-semibold">
                    → {ex.improved}
                  </div>
                  <div className="text-slate-500">{ex.reasonVi}</div>
                </div>
              ))}
            </div>
          )}

          <details className="rounded-xl border border-violet-200 bg-violet-50/40 p-3.5">
            <summary className="cursor-pointer text-xs font-extrabold text-violet-900">
              {isVi ? 'Xem bài mẫu (Model Answer)' : 'View Model Answer'}
            </summary>
            <div className="mt-3 text-sm text-slate-800 whitespace-pre-line leading-relaxed">
              {w.modelAnswer}
            </div>
          </details>
        </div>
      ))}

      {/* Speaking Review */}
      {attempt.speakingResults.map((s) => (
        <div
          key={s.promptId}
          className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-bold uppercase text-rose-700">
                {certLabel} Speaking ·{' '}
                {s.provider === 'gemini' ? 'AI Examiner' : 'Rubric Estimate'}
              </span>
              <h3 className="text-base font-extrabold text-slate-900">
                {s.title}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">{s.question}</p>
            </div>
            <div className="rounded-2xl bg-rose-600 text-white px-4 py-2 text-center">
              <div className="text-[10px] font-bold uppercase text-rose-200">
                Score
              </div>
              <div className="text-xl font-black leading-none">
                {s.bandScore.toFixed(1)}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {[
              { label: 'Fluency & Coherence', val: s.criteria.fluencyCoherence },
              { label: 'Lexical Resource', val: s.criteria.lexicalResource },
              { label: 'Grammar Range', val: s.criteria.grammaticalRange },
              { label: 'Pronunciation', val: s.criteria.pronunciation },
            ].map((c) => (
              <div
                key={c.label}
                className="rounded-xl bg-rose-50/70 border border-rose-100 p-3"
              >
                <div className="text-[11px] font-semibold text-slate-600">
                  {c.label}
                </div>
                <div className="text-lg font-black text-rose-900 mt-0.5">
                  {c.val.toFixed(1)}
                </div>
              </div>
            ))}
          </div>

          {s.transcript && (
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs space-y-1">
              <div className="font-bold text-slate-600">
                {isVi ? 'Nội dung bạn đã nói:' : 'Your Transcript:'}
              </div>
              <p className="text-slate-800 leading-relaxed">{s.transcript}</p>
            </div>
          )}

          <p className="text-sm text-slate-700">{s.overallFeedbackVi}</p>

          <details className="rounded-xl border border-rose-200 bg-rose-50/40 p-3.5">
            <summary className="cursor-pointer text-xs font-extrabold text-rose-900">
              {isVi
                ? 'Xem & nghe câu trả lời mẫu'
                : 'View & Listen to Model Answer'}
            </summary>
            <div className="mt-3 space-y-2.5">
              <button
                type="button"
                onClick={() => speakText(s.modelAnswer, { lang: examLang })}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-rose-200 px-3 py-1.5 text-xs font-bold text-rose-800 hover:bg-rose-100"
              >
                <Volume2 className="h-3.5 w-3.5" />
                {isVi ? 'Nghe đọc mẫu' : 'Listen to Model Answer'}
              </button>
              <p className="text-sm text-slate-800 leading-relaxed">
                {s.modelAnswer}
              </p>
            </div>
          </details>
        </div>
      ))}
    </div>
  );
}

