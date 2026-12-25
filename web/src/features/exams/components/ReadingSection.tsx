'use client';

import React from 'react';
import { ObjectiveQuestionList } from '@/features/exams/components/ObjectiveQuestionList';
import type { ExamSection } from '@/lib/exam-types';

interface Props {
  section: ExamSection;
  answers: Record<string, string>;
  flagged: Set<string>;
  onAnswer: (questionId: string, value: string) => void;
  onToggleFlag: (questionId: string) => void;
  isVi: boolean;
}

/**
 * Split-pane computer-delivered Reading view:
 * Left = scrollable passage (paragraphs A–D), Right = synchronized questions.
 */
export function ReadingSection({
  section,
  answers,
  flagged,
  onAnswer,
  onToggleFlag,
  isVi,
}: Props) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      {section.readingPassage && (
        <div className="lg:col-span-6 rounded-2xl bg-white border border-slate-200 p-6 shadow-sm lg:sticky lg:top-[140px] lg:max-h-[calc(100vh-170px)] lg:overflow-y-auto space-y-4">
          <div>
            <h4 className="text-lg font-extrabold text-slate-900 leading-snug">
              {section.readingPassage.title}
            </h4>
            {section.readingPassage.subtitle && (
              <p className="text-xs italic text-slate-500 mt-1">
                {section.readingPassage.subtitle}
              </p>
            )}
          </div>

          <div className="space-y-4 text-[14.5px] leading-relaxed text-slate-700">
            {section.readingPassage.paragraphs.map((p) => (
              <div key={p.label} className="flex gap-3">
                <span className="shrink-0 h-6 w-6 rounded-lg bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center mt-0.5">
                  {p.label}
                </span>
                <p>{p.text}</p>
              </div>
            ))}
          </div>

          <p className="text-[11px] text-slate-400 pt-2 border-t border-slate-100">
            {isVi
              ? 'Mẹo: Bôi đen bất kỳ từ vựng nào trong bài đọc để tra nghĩa nhanh và lưu vào SRS.'
              : 'Tip: Highlight any word in the passage for instant lookup & SRS saving.'}
          </p>
        </div>
      )}

      <div className="lg:col-span-6">
        <ObjectiveQuestionList
          questions={section.questions ?? []}
          answers={answers}
          flagged={flagged}
          onAnswer={onAnswer}
          onToggleFlag={onToggleFlag}
          isVi={isVi}
        />
      </div>
    </div>
  );
}

