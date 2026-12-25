'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Database,
  Edit3,
  Eye,
  EyeOff,
  GraduationCap,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import { AdminExamEditor } from '@/features/exams/admin/AdminExamEditor';
import { examsApi } from '@/lib/exams-api';
import type {
  AdminExamDetail,
  AdminExamListResponse,
  AdminExamSection,
  AdminExamSummary,
  ExamCertType,
  ExamLevelId,
  ExamMode,
} from '@/lib/exam-types';
import type { Locale } from '@/lib/types';

interface Props {
  locale: Locale;
  token: string;
}

/**
 * Admin CRUD management panel for MongoDB `exams` collection (IELTS, JLPT, HSK).
 */
export function AdminExamsPanel({ locale, token }: Props) {
  const isVi = locale === 'vi';
  const [data, setData] = useState<AdminExamListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [certFilter, setCertFilter] = useState<ExamCertType | 'all'>('all');
  const [modeFilter, setModeFilter] = useState<ExamMode | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingExam, setEditingExam] = useState<AdminExamDetail | null>(null);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadExams = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await examsApi.listAdminExams(token, {
        cert: certFilter === 'all' ? undefined : certFilter,
        mode: modeFilter === 'all' ? undefined : modeFilter,
        q: searchQuery.trim() || undefined,
      });
      setData(res);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Không thể tải danh sách đề thi từ MongoDB.',
      );
    } finally {
      setLoading(false);
    }
  }, [token, certFilter, modeFilter, searchQuery]);

  useEffect(() => {
    void loadExams();
  }, [loadExams]);

  const handleOpenEdit = async (examId: string) => {
    setBusyId(examId);
    setError(null);
    try {
      const detail = await examsApi.getAdminExamDetail(token, examId);
      setEditingExam(detail);
      setEditorOpen(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể mở chi tiết đề.');
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveExam = async (payload: {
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
  }) => {
    setSaving(true);
    setError(null);
    try {
      if (editingExam) {
        await examsApi.updateAdminExam(token, editingExam.examId, payload);
        setNotice(`Đã cập nhật đề "${payload.titleVi}" trong MongoDB.`);
      } else {
        await examsApi.createAdminExam(token, payload);
        setNotice(`Đã tạo đề mới "${payload.titleVi}" vào MongoDB.`);
      }
      setEditorOpen(false);
      setEditingExam(null);
      await loadExams();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể lưu đề thi.');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (exam: AdminExamSummary) => {
    setBusyId(exam.examId);
    setError(null);
    try {
      await examsApi.updateAdminExam(token, exam.examId, {
        isPublished: !exam.isPublished,
      });
      setNotice(
        exam.isPublished
          ? `Đã chuyển "${exam.titleVi}" sang bản nháp (ẩn với học viên).`
          : `Đã xuất bản "${exam.titleVi}".`,
      );
      await loadExams();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể đổi trạng thái.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (exam: AdminExamSummary) => {
    if (
      typeof window !== 'undefined' &&
      !window.confirm(`Xóa vĩnh viễn đề "${exam.titleVi}" khỏi MongoDB?`)
    ) {
      return;
    }
    setBusyId(exam.examId);
    setError(null);
    try {
      await examsApi.deleteAdminExam(token, exam.examId);
      setNotice(`Đã xóa đề "${exam.titleVi}" khỏi MongoDB.`);
      await loadExams();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể xóa đề thi.');
    } finally {
      setBusyId(null);
    }
  };

  const handleSeedMissing = async () => {
    setBusyId('__seed__');
    setError(null);
    try {
      const res = await examsApi.seedDefaultExams(token);
      setNotice(
        `Đã đồng bộ đề mẫu vào MongoDB: thêm ${res.insertedCount} đề còn thiếu (tổng ${res.totalInDb} đề trong DB).`,
      );
      await loadExams();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể seed đề mẫu.');
    } finally {
      setBusyId(null);
    }
  };

  if (editorOpen) {
    return (
      <AdminExamEditor
        locale={locale}
        levels={data?.levels ?? []}
        initialExam={editingExam}
        saving={saving}
        onCancel={() => {
          setEditorOpen(false);
          setEditingExam(null);
        }}
        onSave={handleSaveExam}
      />
    );
  }

  const stats = data?.stats;
  const items = data?.items ?? [];

  return (
    <div className="space-y-4">
      {/* Header + Actions */}
      <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-violet-600" />
              {isVi
                ? 'Quản lý Đề thi Chứng chỉ (MongoDB · exams)'
                : 'Certification Exam Manager (MongoDB)'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {isVi
                ? 'Thêm, sửa nội dung câu hỏi/đáp án, ẩn/hiện hoặc xóa trực tiếp các đề IELTS · JLPT · HSK trong MongoDB.'
                : 'Create, edit, publish/hide, or delete IELTS, JLPT, and HSK exams directly in MongoDB.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={busyId === '__seed__'}
              onClick={() => void handleSeedMissing()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
            >
              {busyId === '__seed__' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Database className="h-3.5 w-3.5 text-indigo-600" />
              )}
              {isVi ? 'Seed đề mẫu còn thiếu' : 'Seed Missing Defaults'}
            </button>

            <button
              type="button"
              onClick={() => {
                setEditingExam(null);
                setEditorOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 shadow-xs"
            >
              <Plus className="h-4 w-4" />
              {isVi ? 'Tạo đề thi mới' : 'Create Exam'}
            </button>
          </div>
        </div>

        {/* Stats Strip */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
              <div className="text-[11px] text-slate-500 font-semibold">
                Tổng đề trong DB
              </div>
              <div className="text-xl font-black text-slate-900">
                {stats.total}
              </div>
            </div>
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3">
              <div className="text-[11px] text-emerald-700 font-semibold">
                Đang xuất bản
              </div>
              <div className="text-xl font-black text-emerald-800">
                {stats.published}
              </div>
            </div>
            <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-3">
              <div className="text-[11px] text-indigo-700 font-semibold">
                🇬🇧 IELTS
              </div>
              <div className="text-xl font-black text-indigo-900">
                {stats.byCert.ielts}
              </div>
            </div>
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-3">
              <div className="text-[11px] text-rose-700 font-semibold">
                🇯🇵 JLPT
              </div>
              <div className="text-xl font-black text-rose-900">
                {stats.byCert.jlpt}
              </div>
            </div>
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3">
              <div className="text-[11px] text-amber-800 font-semibold">
                🇨🇳 HSK
              </div>
              <div className="text-xl font-black text-amber-900">
                {stats.byCert.hsk}
              </div>
            </div>
          </div>
        )}

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['all', 'ielts', 'jlpt', 'hsk'] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCertFilter(c)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold uppercase ${
                  certFilter === c
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {c === 'all' ? 'Tất cả' : c}
              </button>
            ))}

            {(['all', 'full', 'mini'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setModeFilter(m)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                  modeFilter === m
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {m === 'all' ? 'Mọi dạng' : m === 'full' ? 'Full Test' : 'Mini Test'}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm mã đề, tiêu đề..."
                className="rounded-xl border border-slate-200 pl-8 pr-3 py-1.5 text-xs w-52"
              />
            </div>
            <button
              type="button"
              onClick={() => void loadExams()}
              className="rounded-xl border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100"
              title="Làm mới"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {notice && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-semibold text-emerald-800">
          {notice}
        </div>
      )}
      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs font-semibold text-red-700">
          {error}
        </div>
      )}

      {/* Exam Rows */}
      <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs">
        {loading ? (
          <div className="p-8 text-center text-xs text-slate-500">
            Đang tải danh sách đề thi từ MongoDB...
          </div>
        ) : items.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">
            Không có đề thi nào khớp bộ lọc.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {items.map((exam) => (
              <div
                key={exam.examId}
                className="p-4 flex flex-wrap items-center justify-between gap-3 hover:bg-slate-50/70 transition"
              >
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-slate-900 text-white px-2 py-0.5 text-[10px] font-extrabold uppercase">
                      {exam.cert}
                    </span>
                    <span className="rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 px-2 py-0.5 text-[10px] font-bold">
                      {exam.bandRange} · {exam.mode === 'full' ? 'FULL' : 'MINI'}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        exam.isPublished
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {exam.isPublished ? 'Đang mở' : 'Bản nháp'}
                    </span>
                    <span className="text-[11px] text-slate-400 font-mono">
                      {exam.examId}
                    </span>
                  </div>
                  <div className="text-sm font-bold text-slate-900 truncate">
                    {exam.titleVi}
                  </div>
                  <div className="text-xs text-slate-500">
                    {exam.skills.join(' · ')} · {exam.durationMinutes} phút ·{' '}
                    {exam.questionCount} câu/phần
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={busyId === exam.examId}
                    onClick={() => void handleTogglePublish(exam)}
                    title={exam.isPublished ? 'Ẩn đề thi' : 'Xuất bản đề thi'}
                    className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
                  >
                    {exam.isPublished ? (
                      <Eye className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5 text-amber-600" />
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={busyId === exam.examId}
                    onClick={() => void handleOpenEdit(exam.examId)}
                    className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Sửa
                  </button>
                  <button
                    type="button"
                    disabled={busyId === exam.examId}
                    onClick={() => void handleDelete(exam)}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Xóa
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
