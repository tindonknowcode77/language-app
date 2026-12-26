'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Code2,
  Eye,
  Loader2,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import { createStarterSection } from '@/features/exams/admin/section-templates';
import { CERT_TABS, SKILL_STYLE } from '@/features/exams/constants';
import type {
  AdminExamDetail,
  AdminExamSection,
  ExamCertType,
  ExamLevelId,
  ExamLevelMeta,
  ExamMode,
  ExamSkill,
  ObjectiveQuestionType,
} from '@/lib/exam-types';
import type { Locale } from '@/lib/types';

interface Props {
  locale: Locale;
  levels: ExamLevelMeta[];
  initialExam?: AdminExamDetail | null;
  saving: boolean;
  onCancel: () => void;
  onSave: (payload: {
    examId?: string;
    cert: ExamCertType;
    mode: ExamMode;
    level: ExamLevelId;
    title: string;
    titleVi: string;
    descriptionVi: string;
    descriptionEn: string;
    topic: string;
    durationMinutes: number;
    isPublished: boolean;
    sections: AdminExamSection[];
  }) => Promise<void> | void;
}

export function AdminExamEditor({
  locale,
  levels,
  initialExam,
  saving,
  onCancel,
  onSave,
}: Props) {
  const isVi = locale === 'vi';
  const isEditing = Boolean(initialExam);

  const [cert, setCert] = useState<ExamCertType>(initialExam?.cert ?? 'ielts');
  const [level, setLevel] = useState<ExamLevelId>(
    initialExam?.level ?? 'intermediate',
  );
  const [mode, setMode] = useState<ExamMode>(initialExam?.mode ?? 'mini');
  const [titleVi, setTitleVi] = useState(initialExam?.titleVi ?? '');
  const [title, setTitle] = useState(initialExam?.title ?? '');
  const [topic, setTopic] = useState(initialExam?.topic ?? '');
  const [descriptionVi, setDescriptionVi] = useState(
    initialExam?.descriptionVi ?? '',
  );
  const [descriptionEn, setDescriptionEn] = useState(
    initialExam?.descriptionEn ?? '',
  );
  const [durationMinutes, setDurationMinutes] = useState<number>(
    initialExam?.durationMinutes ?? 15,
  );
  const [isPublished, setIsPublished] = useState<boolean>(
    initialExam?.isPublished ?? true,
  );
  const [sections, setSections] = useState<AdminExamSection[]>(
    initialExam?.sections ?? [createStarterSection('reading', 'ielts')],
  );

  const [editorMode, setEditorMode] = useState<'visual' | 'json'>('visual');
  const [rawJson, setRawJson] = useState(() =>
    JSON.stringify(
      initialExam?.sections ?? [createStarterSection('reading', 'ielts')],
      null,
      2,
    ),
  );
  const [localError, setLocalError] = useState<string | null>(null);

  const levelsForCert = useMemo(
    () => levels.filter((l) => l.cert === cert),
    [levels, cert],
  );

  const skillsForCert = useMemo<ExamSkill[]>(
    () =>
      CERT_TABS.find((c) => c.id === cert)?.skills ?? [
        'listening',
        'reading',
        'writing',
        'speaking',
      ],
    [cert],
  );

  const handleCertChange = (nextCert: ExamCertType) => {
    setCert(nextCert);
    const firstLevel = levels.find((l) => l.cert === nextCert);
    if (firstLevel) setLevel(firstLevel.id);
  };

  const syncJsonFromSections = (next: AdminExamSection[]) => {
    setSections(next);
    setRawJson(JSON.stringify(next, null, 2));
  };

  const updateSection = (idx: number, patch: Partial<AdminExamSection>) => {
    const next = sections.map((sec, i) =>
      i === idx ? { ...sec, ...patch } : sec,
    );
    syncJsonFromSections(next);
  };

  const removeSection = (idx: number) => {
    syncJsonFromSections(sections.filter((_, i) => i !== idx));
  };

  const addSection = (skill: ExamSkill) => {
    syncJsonFromSections([...sections, createStarterSection(skill, cert)]);
  };

  const switchEditorMode = (target: 'visual' | 'json') => {
    setLocalError(null);
    if (target === 'json') {
      setRawJson(JSON.stringify(sections, null, 2));
      setEditorMode('json');
    } else {
      try {
        const parsed = JSON.parse(rawJson) as AdminExamSection[];
        if (!Array.isArray(parsed)) {
          throw new Error('JSON phải là một mảng sections [...].');
        }
        setSections(parsed);
        setEditorMode('visual');
      } catch (err) {
        setLocalError(
          err instanceof Error ? err.message : 'JSON không hợp lệ.',
        );
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    let finalSections = sections;
    if (editorMode === 'json') {
      try {
        const parsed = JSON.parse(rawJson) as AdminExamSection[];
        if (!Array.isArray(parsed) || parsed.length === 0) {
          setLocalError('Mảng sections JSON phải có ít nhất 1 phần thi.');
          return;
        }
        finalSections = parsed;
      } catch {
        setLocalError('JSON phần thi không hợp lệ — hãy kiểm tra lại cú pháp.');
        return;
      }
    }

    if (finalSections.length === 0) {
      setLocalError('Đề thi cần có ít nhất 1 phần thi (Listening/Reading/Writing/Speaking).');
      return;
    }

    void onSave({
      examId: initialExam?.examId,
      cert,
      mode,
      level,
      title: title.trim() || titleVi.trim(),
      titleVi: titleVi.trim() || title.trim(),
      descriptionVi: descriptionVi.trim(),
      descriptionEn: descriptionEn.trim() || descriptionVi.trim(),
      topic: topic.trim(),
      durationMinutes: Number(durationMinutes) || 15,
      isPublished,
      sections: finalSections,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {isVi ? 'Quay lại danh sách đề' : 'Back to list'}
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              switchEditorMode(editorMode === 'visual' ? 'json' : 'visual')
            }
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            {editorMode === 'visual' ? (
              <>
                <Code2 className="h-3.5 w-3.5" />
                {isVi ? 'Chỉnh sửa JSON' : 'JSON Mode'}
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" />
                {isVi ? 'Chế độ trực quan' : 'Visual Mode'}
              </>
            )}
          </button>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            {isEditing
              ? isVi
                ? 'Lưu thay đổi vào MongoDB'
                : 'Save Changes'
              : isVi
                ? 'Tạo đề mới vào MongoDB'
                : 'Create Exam'}
          </button>
        </div>
      </div>

      {localError && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {localError}
        </div>
      )}

      {/* Basic Metadata Card */}
      <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs space-y-4">
        <h3 className="text-sm font-extrabold text-slate-900">
          {isEditing
            ? `${isVi ? 'Chỉnh sửa đề thi' : 'Edit Exam'}: ${initialExam?.examId}`
            : isVi
              ? 'Thông tin đề thi mới'
              : 'New Certification Exam'}
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Chứng chỉ
            </label>
            <select
              value={cert}
              onChange={(e) => handleCertChange(e.target.value as ExamCertType)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
            >
              <option value="ielts">🇬🇧 IELTS (Tiếng Anh)</option>
              <option value="jlpt">🇯🇵 JLPT (Tiếng Nhật)</option>
              <option value="hsk">🇨🇳 HSK (Tiếng Trung)</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Trình độ / Cấp độ
            </label>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value as ExamLevelId)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
            >
              {levelsForCert.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.labelVi}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Dạng đề
            </label>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as ExamMode)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
            >
              <option value="mini">Mini Test (1 kỹ năng)</option>
              <option value="full">Full Test (Nhiều kỹ năng)</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Thời lượng (phút)
            </label>
            <input
              type="number"
              min={1}
              max={300}
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Tiêu đề tiếng Việt *
            </label>
            <input
              type="text"
              required
              value={titleVi}
              onChange={(e) => setTitleVi(e.target.value)}
              placeholder="VD: Mini Test Reading IELTS — Năng lượng tái tạo"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Tiêu đề tiếng Anh *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., IELTS Reading Mini Test — Renewable Energy"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Chủ đề
            </label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="VD: Environment, Workplace..."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Mô tả ngắn (Tiếng Việt)
            </label>
            <input
              type="text"
              value={descriptionVi}
              onChange={(e) => setDescriptionVi(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 pt-4 cursor-pointer">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="rounded border-slate-300"
            />
            {isVi ? 'Công khai cho học viên làm bài' : 'Published to learners'}
          </label>
        </div>
      </div>

      {/* Sections Editor */}
      {editorMode === 'json' ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs space-y-2">
          <div className="text-xs font-bold text-slate-700">
            Mảng JSON các phần thi (`sections`):
          </div>
          <textarea
            value={rawJson}
            onChange={(e) => setRawJson(e.target.value)}
            rows={20}
            className="w-full rounded-xl border border-slate-300 p-3 font-mono text-xs bg-slate-50"
          />
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-extrabold text-slate-900">
              Nội dung các phần thi ({sections.length})
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {skillsForCert.map((sk) => (
                <button
                  key={sk}
                  type="button"
                  onClick={() => addSection(sk)}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>
                    {isVi ? SKILL_STYLE[sk].labelVi : SKILL_STYLE[sk].labelEn}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {sections.map((sec, sIdx) => (
            <div
              key={`${sec.id}-${sIdx}`}
              className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-slate-900 text-white px-2.5 py-0.5 text-[11px] font-bold uppercase">
                    #{sIdx + 1} · {sec.skill}
                  </span>
                  <input
                    type="text"
                    value={sec.title}
                    onChange={(e) =>
                      updateSection(sIdx, { title: e.target.value })
                    }
                    className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-bold text-slate-900 min-w-[260px]"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeSection(sIdx)}
                  className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700 hover:bg-rose-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Xóa phần
                </button>
              </div>

              {/* Listening Script Editor */}
              {sec.skill === 'listening' && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-sky-800">
                      Kịch bản Audio Listening ({sec.listeningScript?.length ?? 0} câu thoại)
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateSection(sIdx, {
                          listeningScript: [
                            ...(sec.listeningScript ?? []),
                            { speaker: 'Speaker', voiceRole: 'female', text: '' },
                          ],
                        })
                      }
                      className="text-xs font-bold text-sky-700 hover:underline"
                    >
                      + Thêm câu thoại
                    </button>
                  </div>
                  {(sec.listeningScript ?? []).map((line, lIdx) => (
                    <div key={lIdx} className="grid grid-cols-12 gap-2">
                      <input
                        type="text"
                        value={line.speaker}
                        onChange={(e) => {
                          const lines = [...(sec.listeningScript ?? [])];
                          lines[lIdx] = { ...line, speaker: e.target.value };
                          updateSection(sIdx, { listeningScript: lines });
                        }}
                        placeholder="Người nói"
                        className="col-span-3 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        value={line.text}
                        onChange={(e) => {
                          const lines = [...(sec.listeningScript ?? [])];
                          lines[lIdx] = { ...line, text: e.target.value };
                          updateSection(sIdx, { listeningScript: lines });
                        }}
                        placeholder="Nội dung đọc..."
                        className="col-span-8 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateSection(sIdx, {
                            listeningScript: (sec.listeningScript ?? []).filter(
                              (_, i) => i !== lIdx,
                            ),
                          })
                        }
                        className="col-span-1 text-rose-500 hover:text-rose-700 flex items-center justify-center"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Reading Passage Editor */}
              {sec.skill === 'reading' && sec.readingPassage && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-800">
                      Bài đọc (Reading Passage)
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const paras = sec.readingPassage?.paragraphs ?? [];
                        const nextLabel = String.fromCharCode(65 + paras.length);
                        updateSection(sIdx, {
                          readingPassage: {
                            ...sec.readingPassage!,
                            paragraphs: [...paras, { label: nextLabel, text: '' }],
                          },
                        });
                      }}
                      className="text-xs font-bold text-emerald-700 hover:underline"
                    >
                      + Thêm đoạn văn
                    </button>
                  </div>
                  <input
                    type="text"
                    value={sec.readingPassage.title}
                    onChange={(e) =>
                      updateSection(sIdx, {
                        readingPassage: {
                          ...sec.readingPassage!,
                          title: e.target.value,
                        },
                      })
                    }
                    placeholder="Tiêu đề bài đọc"
                    className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold"
                  />
                  {sec.readingPassage.paragraphs.map((p, pIdx) => (
                    <div key={pIdx} className="flex gap-2 items-start">
                      <span className="h-7 w-7 rounded-lg bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center justify-center shrink-0">
                        {p.label}
                      </span>
                      <textarea
                        rows={3}
                        value={p.text}
                        onChange={(e) => {
                          const paras = [...sec.readingPassage!.paragraphs];
                          paras[pIdx] = { ...p, text: e.target.value };
                          updateSection(sIdx, {
                            readingPassage: {
                              ...sec.readingPassage!,
                              paragraphs: paras,
                            },
                          });
                        }}
                        className="flex-1 rounded-lg border border-slate-200 p-2 text-xs"
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* Objective Questions Editor (Vocabulary, Grammar, Listening & Reading) */}
              {(sec.skill === 'vocabulary' ||
                sec.skill === 'grammar' ||
                sec.skill === 'listening' ||
                sec.skill === 'reading') && (
                <div className="space-y-2.5 pt-2 border-t border-slate-100">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">
                      Danh sách câu hỏi ({sec.questions?.length ?? 0})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const prev = sec.questions ?? [];
                        updateSection(sIdx, {
                          questions: [
                            ...prev,
                            {
                              id: `${sec.id}-q-${Date.now().toString(36)}`,
                              number: prev.length + 1,
                              type: 'multiple_choice',
                              prompt: '',
                              options: ['Option A', 'Option B', 'Option C', 'Option D'],
                              correctAnswer: 'Option A',
                              explanationVi: '',
                              explanationEn: '',
                            },
                          ],
                        });
                      }}
                      className="text-xs font-bold text-indigo-600 hover:underline"
                    >
                      + Thêm câu hỏi
                    </button>
                  </div>

                  {(sec.questions ?? []).map((q, qIdx) => (
                    <div
                      key={q.id}
                      className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-slate-700">
                          Câu {q.number}
                        </span>
                        <div className="flex items-center gap-2">
                          <select
                            value={q.type}
                            onChange={(e) => {
                              const nextType = e.target.value as ObjectiveQuestionType;
                              const nextQs = [...(sec.questions ?? [])];
                              nextQs[qIdx] = {
                                ...q,
                                type: nextType,
                                options:
                                  nextType === 'true_false_ng'
                                    ? ['TRUE', 'FALSE', 'NOT GIVEN']
                                    : nextType === 'fill_blank'
                                      ? undefined
                                      : q.options ?? ['A', 'B', 'C', 'D'],
                              };
                              updateSection(sIdx, { questions: nextQs });
                            }}
                            className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold"
                          >
                            <option value="multiple_choice">Trắc nghiệm</option>
                            <option value="true_false_ng">TRUE / FALSE / NG</option>
                            <option value="fill_blank">Điền từ</option>
                            <option value="matching">Matching</option>
                          </select>
                          <button
                            type="button"
                            onClick={() =>
                              updateSection(sIdx, {
                                questions: (sec.questions ?? [])
                                  .filter((_, i) => i !== qIdx)
                                  .map((item, i) => ({ ...item, number: i + 1 })),
                              })
                            }
                            className="text-rose-500 hover:text-rose-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <input
                        type="text"
                        value={q.prompt}
                        onChange={(e) => {
                          const nextQs = [...(sec.questions ?? [])];
                          nextQs[qIdx] = { ...q, prompt: e.target.value };
                          updateSection(sIdx, { questions: nextQs });
                        }}
                        placeholder="Nội dung câu hỏi..."
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                      />

                      {q.type !== 'fill_blank' && (
                        <input
                          type="text"
                          value={(q.options ?? []).join(' | ')}
                          onChange={(e) => {
                            const opts = e.target.value
                              .split('|')
                              .map((s) => s.trim())
                              .filter(Boolean);
                            const nextQs = [...(sec.questions ?? [])];
                            nextQs[qIdx] = { ...q, options: opts };
                            updateSection(sIdx, { questions: nextQs });
                          }}
                          placeholder="Các lựa chọn ngăn cách bởi dấu | (VD: A | B | C | D)"
                          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                        />
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={q.correctAnswer}
                          onChange={(e) => {
                            const nextQs = [...(sec.questions ?? [])];
                            nextQs[qIdx] = { ...q, correctAnswer: e.target.value };
                            updateSection(sIdx, { questions: nextQs });
                          }}
                          placeholder="Đáp án đúng (khớp chính xác 1 lựa chọn hoặc từ cần điền)"
                          className="rounded-lg border border-emerald-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-emerald-800"
                        />
                        <input
                          type="text"
                          value={q.explanationVi}
                          onChange={(e) => {
                            const nextQs = [...(sec.questions ?? [])];
                            nextQs[qIdx] = {
                              ...q,
                              explanationVi: e.target.value,
                              explanationEn: q.explanationEn || e.target.value,
                            };
                            updateSection(sIdx, { questions: nextQs });
                          }}
                          placeholder="Giải thích đáp án (tiếng Việt)"
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Writing Task Editor */}
              {sec.skill === 'writing' && (
                <div className="space-y-3">
                  {(sec.writingTasks ?? []).map((task, tIdx) => (
                    <div
                      key={task.id}
                      className="rounded-xl bg-violet-50/40 border border-violet-200 p-3.5 space-y-2"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                        <input
                          type="text"
                          value={task.title}
                          onChange={(e) => {
                            const tasks = [...(sec.writingTasks ?? [])];
                            tasks[tIdx] = { ...task, title: e.target.value };
                            updateSection(sIdx, { writingTasks: tasks });
                          }}
                          placeholder="Tiêu đề bài viết"
                          className="md:col-span-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold"
                        />
                        <input
                          type="number"
                          min={50}
                          value={task.minWords}
                          onChange={(e) => {
                            const tasks = [...(sec.writingTasks ?? [])];
                            tasks[tIdx] = {
                              ...task,
                              minWords: Number(e.target.value) || 150,
                            };
                            updateSection(sIdx, { writingTasks: tasks });
                          }}
                          placeholder="Số từ/ký tự tối thiểu"
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                        />
                      </div>
                      <textarea
                        rows={3}
                        value={task.prompt}
                        onChange={(e) => {
                          const tasks = [...(sec.writingTasks ?? [])];
                          tasks[tIdx] = { ...task, prompt: e.target.value };
                          updateSection(sIdx, { writingTasks: tasks });
                        }}
                        placeholder="Đề bài Writing..."
                        className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs"
                      />
                      <textarea
                        rows={4}
                        value={task.modelAnswer}
                        onChange={(e) => {
                          const tasks = [...(sec.writingTasks ?? [])];
                          tasks[tIdx] = { ...task, modelAnswer: e.target.value };
                          updateSection(sIdx, { writingTasks: tasks });
                        }}
                        placeholder="Bài mẫu tham khảo (Model Answer)..."
                        className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs"
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* Speaking Prompt Editor */}
              {sec.skill === 'speaking' && (
                <div className="space-y-3">
                  {(sec.speakingPrompts ?? []).map((sp, spIdx) => (
                    <div
                      key={sp.id}
                      className="rounded-xl bg-rose-50/40 border border-rose-200 p-3.5 space-y-2"
                    >
                      <input
                        type="text"
                        value={sp.question}
                        onChange={(e) => {
                          const prompts = [...(sec.speakingPrompts ?? [])];
                          prompts[spIdx] = { ...sp, question: e.target.value };
                          updateSection(sIdx, { speakingPrompts: prompts });
                        }}
                        placeholder="Câu hỏi Speaking..."
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold"
                      />
                      <textarea
                        rows={3}
                        value={sp.modelAnswer}
                        onChange={(e) => {
                          const prompts = [...(sec.speakingPrompts ?? [])];
                          prompts[spIdx] = { ...sp, modelAnswer: e.target.value };
                          updateSection(sIdx, { speakingPrompts: prompts });
                        }}
                        placeholder="Câu trả lời mẫu (Model Answer)..."
                        className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </form>
  );
}
