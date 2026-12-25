'use client';

import React, { useState } from 'react';
import { CheckCircle2, Lightbulb } from 'lucide-react';
import { measureTextLength } from '@/features/exams/constants';
import type { ExamWritingTask } from '@/lib/exam-types';

interface Props {
  tasks: ExamWritingTask[];
  certLabel: string;
  defaultUnit: 'words' | 'chars';
  answers: Record<string, string>;
  onChange: (taskId: string, text: string) => void;
  isVi: boolean;
}

export function WritingSection({
  tasks,
  certLabel,
  defaultUnit,
  answers,
  onChange,
  isVi,
}: Props) {
  const [openHints, setOpenHints] = useState<Record<string, boolean>>({});

  return (
    <div className="space-y-6">
      {tasks.map((task) => {
        const essay = answers[task.id] ?? '';
        const unit = task.lengthUnit ?? defaultUnit;
        const count = measureTextLength(essay, unit);
        const meetsMin = count >= task.minWords;
        const showHints = Boolean(openHints[task.id]);
        const unitLabel =
          unit === 'chars'
            ? isVi
              ? 'ký tự tối thiểu'
              : 'min chars'
            : isVi
              ? 'từ tối thiểu'
              : 'min words';

        return (
          <div
            key={task.id}
            className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-violet-100 text-violet-800 px-3 py-0.5 text-xs font-bold">
                  Writing Task {task.taskNumber}
                </span>
                <h4 className="font-bold text-slate-900">{task.title}</h4>
              </div>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                  meetsMin
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {meetsMin && <CheckCircle2 className="h-3.5 w-3.5" />}
                {count} / {task.minWords} {unitLabel}
              </span>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-3">
              <p className="text-sm font-medium text-slate-900 leading-relaxed">
                {task.prompt}
              </p>
              <p className="text-xs text-slate-600">{task.instructionVi}</p>

              {task.dataTable && (
                <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200 bg-white">
                  <div className="px-3 py-2 text-xs font-bold text-slate-700 bg-slate-100 border-b border-slate-200">
                    {task.dataTable.caption}
                  </div>
                  <table className="w-full text-xs text-left">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200">
                        {task.dataTable.headers.map((h) => (
                          <th
                            key={h}
                            className="px-3 py-2 font-bold text-slate-700"
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {task.dataTable.rows.map((row, rIdx) => (
                        <tr
                          key={rIdx}
                          className="border-b last:border-b-0 border-slate-100"
                        >
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className={`px-3 py-2 ${
                                cIdx === 0
                                  ? 'font-semibold text-slate-800'
                                  : 'text-slate-600'
                              }`}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div>
              <button
                type="button"
                onClick={() =>
                  setOpenHints((prev) => ({
                    ...prev,
                    [task.id]: !prev[task.id],
                  }))
                }
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-700 hover:text-violet-900"
              >
                <Lightbulb className="h-3.5 w-3.5" />
                {showHints
                  ? isVi
                    ? 'Ẩn dàn ý & từ vựng gợi ý'
                    : 'Hide outline & vocabulary hints'
                  : isVi
                    ? 'Xem dàn ý & cụm từ ghi điểm gợi ý'
                    : 'Show outline & vocabulary hints'}
              </button>

              {showHints && (
                <div className="mt-2 rounded-xl bg-violet-50/70 border border-violet-200 p-3.5 space-y-2">
                  <ul className="list-disc pl-5 text-xs text-violet-950 space-y-1">
                    {task.outlineHintsVi.map((hint, idx) => (
                      <li key={idx}>{hint}</li>
                    ))}
                  </ul>
                  {task.keyVocabulary.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {task.keyVocabulary.map((vocab) => (
                        <span
                          key={vocab}
                          className="rounded-full bg-white border border-violet-200 px-2.5 py-0.5 text-[11px] font-semibold text-violet-800"
                        >
                          {vocab}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <textarea
              value={essay}
              onChange={(e) => onChange(task.id, e.target.value)}
              rows={11}
              placeholder={
                isVi
                  ? `Nhập bài viết ${certLabel} của bạn tại đây (tối thiểu ${task.minWords} ${unit === 'chars' ? 'ký tự' : 'từ'})...`
                  : `Write your ${certLabel} response here (minimum ${task.minWords} ${unit})...`
              }
              className="w-full rounded-xl border border-slate-300 p-4 text-sm leading-relaxed text-slate-900 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-200"
            />
          </div>
        );
      })}
    </div>
  );
}

