'use client';

import React from 'react';
import { Trophy } from 'lucide-react';
import { SKILL_STYLE } from '@/features/exams/constants';
import type { ExamAttemptRecord, ExamCertType } from '@/lib/exam-types';

interface Props {
  cert: ExamCertType;
  maxScore: number;
  attempts: ExamAttemptRecord[];
  loadingAttemptId: string | null;
  isVi: boolean;
  onBrowseExams: () => void;
  onReviewAttempt: (attemptId: string) => void;
}

export function ExamHistoryList({
  cert,
  maxScore,
  attempts,
  loadingAttemptId,
  isVi,
  onBrowseExams,
  onReviewAttempt,
}: Props) {
  return (
    <div className="space-y-3">
      <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
        <Trophy className="h-5 w-5 text-amber-500" />
        {isVi
          ? `Lịch sử các bài thi ${cert.toUpperCase()} đã nộp`
          : `Your ${cert.toUpperCase()} Attempt History`}
      </h2>

      {attempts.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center space-y-2">
          <p className="text-sm font-semibold text-slate-700">
            {isVi
              ? `Bạn chưa hoàn thành bài thi ${cert.toUpperCase()} nào.`
              : `You have not completed any ${cert.toUpperCase()} exam yet.`}
          </p>
          <button
            type="button"
            onClick={onBrowseExams}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700"
          >
            {isVi ? 'Chọn đề thi đầu tiên' : 'Browse Exams'}
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {attempts.map((att) => (
            <div
              key={att._id}
              className="rounded-2xl bg-white border border-slate-200 p-4 shadow-xs flex flex-wrap items-center justify-between gap-4 hover:border-indigo-300 transition"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 px-2.5 py-0.5 text-[11px] font-bold">
                    {att.cert.toUpperCase()}{' '}
                    {att.mode === 'full' ? 'FULL TEST' : 'MINI TEST'} ·{' '}
                    {att.bandRange}
                  </span>
                  <span className="text-xs text-slate-400">
                    {new Date(att.completedAt).toLocaleString(
                      isVi ? 'vi-VN' : 'en-US',
                    )}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900">
                  {isVi ? att.examTitleVi : att.examTitle}
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {att.skillScores.map((s) => (
                    <span
                      key={s.skill}
                      className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700"
                    >
                      {isVi
                        ? SKILL_STYLE[s.skill].labelVi
                        : SKILL_STYLE[s.skill].labelEn}
                      :{' '}
                      {att.cert === 'ielts'
                        ? s.band.toFixed(1)
                        : (s.scaledScore ??
                          Math.round(
                            (s.band / 9) * (att.maxScore || maxScore),
                          ))}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="text-[10px] uppercase font-bold text-slate-400">
                    {att.cert === 'ielts' ? 'Band' : 'Score'}
                  </div>
                  <div className="text-2xl font-black text-indigo-700">
                    {att.cert === 'ielts'
                      ? att.overallBand.toFixed(1)
                      : `${att.overallScore ?? Math.round((att.overallBand / 9) * maxScore)}/${att.maxScore ?? maxScore}`}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={loadingAttemptId === att._id}
                  onClick={() => onReviewAttempt(att._id)}
                  className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800"
                >
                  {loadingAttemptId === att._id
                    ? '...'
                    : isVi
                      ? 'Xem chi tiết'
                      : 'Review'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

