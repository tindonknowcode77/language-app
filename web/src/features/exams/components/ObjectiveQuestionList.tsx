'use client';

import React from 'react';
import { Flag } from 'lucide-react';
import type { ExamObjectiveQuestion } from '@/lib/exam-types';

interface Props {
  questions: ExamObjectiveQuestion[];
  answers: Record<string, string>;
  flagged: Set<string>;
  onAnswer: (questionId: string, value: string) => void;
  onToggleFlag: (questionId: string) => void;
  isVi: boolean;
}

/**
 * Renders Listening / Reading objective questions:
 * Multiple Choice, True/False/Not Given, Matching, and Fill-in-the-blank.
 */
export function ObjectiveQuestionList({
  questions,
  answers,
  flagged,
  onAnswer,
  onToggleFlag,
  isVi,
}: Props) {
  return (
    <div className="space-y-3">
      {questions.map((q) => {
        const currentVal = answers[q.id] ?? '';
        const isFlagged = flagged.has(q.id);

        return (
          <div
            key={q.id}
            className={`rounded-2xl bg-white border p-4 shadow-xs transition ${
              isFlagged
                ? 'border-amber-300 ring-1 ring-amber-200'
                : 'border-slate-200'
            }`}
          >
            <div className="flex items-start justify-between gap-2 mb-3">
              <div className="flex items-start gap-2.5">
                <span className="shrink-0 h-6 w-6 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center">
                  {q.number}
                </span>
                <p className="text-sm font-semibold text-slate-900 leading-snug">
                  {q.prompt}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onToggleFlag(q.id)}
                title={isVi ? 'Đánh dấu xem lại' : 'Flag for review'}
                className={`shrink-0 p-1.5 rounded-lg transition ${
                  isFlagged
                    ? 'bg-amber-100 text-amber-700'
                    : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                }`}
              >
                <Flag className="h-3.5 w-3.5" />
              </button>
            </div>

            {q.type === 'fill_blank' ? (
              <input
                type="text"
                value={currentVal}
                onChange={(e) => onAnswer(q.id, e.target.value)}
                placeholder={
                  isVi ? 'Nhập đáp án của bạn...' : 'Type your answer...'
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              />
            ) : q.type === 'true_false_ng' ? (
              <div className="grid grid-cols-3 gap-2">
                {(q.options ?? ['TRUE', 'FALSE', 'NOT GIVEN']).map((opt) => {
                  const selected = currentVal === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => onAnswer(q.id, opt)}
                      className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                        selected
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-2">
                {(q.options ?? []).map((opt, idx) => {
                  const letter = String.fromCharCode(65 + idx);
                  const selected = currentVal === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => onAnswer(q.id, opt)}
                      className={`w-full text-left flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm transition ${
                        selected
                          ? 'bg-indigo-50 border-indigo-500 text-indigo-950 font-semibold'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span
                        className={`shrink-0 h-6 w-6 rounded-full text-xs font-bold flex items-center justify-center ${
                          selected
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {letter}
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

