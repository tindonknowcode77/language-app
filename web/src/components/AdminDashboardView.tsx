'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  BookPlus,
  Database,
  Download,
  Edit3,
  Eye,
  EyeOff,
  GraduationCap,
  HelpCircle,
  Layers,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  Users,
  Volume2,
} from 'lucide-react';
import { AdminDictionaryPanel } from '@/components/AdminDictionaryPanel';
import { AdminExamsPanel } from '@/features/exams/admin/AdminExamsPanel';
import { api } from '@/lib/api';
import type {
  Course,
  Lesson,
  LessonDetail,
  Locale,
  ManagedUser,
  UserRole,
} from '@/lib/types';

interface AdminDashboardViewProps {
  locale: Locale;
  token: string;
  courses: Course[];
  lessonsByCourse: Record<string, Lesson[]>;
  initialSubTab?: AdminSubTab;
  onRefreshCurriculum: () => Promise<void>;
  onPreviewLesson: (lessonId: string) => void;
}

type AdminSubTab =
  | 'courses'
  | 'lessons'
  | 'vocab'
  | 'dictionary'
  | 'users'
  | 'exams';

function parseBulkVocabInput(raw: string): Array<{
  term: string;
  translation: string;
  phonetic?: string;
  exampleSentence?: string;
  exampleTranslation?: string;
}> {
  const trimmed = raw.trim();
  if (!trimmed) return [];

  if (trimmed.startsWith('[')) {
    const parsed = JSON.parse(trimmed) as Array<{
      term?: string;
      translation?: string;
      phonetic?: string;
      exampleSentence?: string;
      exampleTranslation?: string;
    }>;
    return parsed
      .filter((row) => row.term && row.translation)
      .map((row) => ({
        term: String(row.term),
        translation: String(row.translation),
        phonetic: row.phonetic ? String(row.phonetic) : undefined,
        exampleSentence: row.exampleSentence
          ? String(row.exampleSentence)
          : undefined,
        exampleTranslation: row.exampleTranslation
          ? String(row.exampleTranslation)
          : undefined,
      }));
  }

  const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);
  const startIdx =
    lines[0] && lines[0].toLowerCase().startsWith('term,') ? 1 : 0;

  return lines.slice(startIdx).flatMap((line) => {
    const cols = line.split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
    if (!cols[0] || !cols[1]) return [];
    return [
      {
        term: cols[0],
        translation: cols[1],
        phonetic: cols[2] || undefined,
        exampleSentence: cols[3] || undefined,
        exampleTranslation: cols[4] || undefined,
      },
    ];
  });
}

export function AdminDashboardView({
  locale,
  token,
  courses,
  lessonsByCourse,
  initialSubTab,
  onRefreshCurriculum,
  onPreviewLesson,
}: AdminDashboardViewProps) {
  const [subTab, setSubTab] = useState<AdminSubTab>(initialSubTab ?? 'courses');

  useEffect(() => {
    if (initialSubTab) {
      setSubTab(initialSubTab);
    }
  }, [initialSubTab]);
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Course form + inline edit
  const [courseTitle, setCourseTitle] = useState('');
  const [courseDesc, setCourseDesc] = useState('');
  const [courseLevel, setCourseLevel] = useState('A1');
  const [sourceLanguage, setSourceLanguage] = useState('vi');
  const [targetLanguage, setTargetLanguage] = useState('en');
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  const [editCourseTitle, setEditCourseTitle] = useState('');
  const [editCourseDesc, setEditCourseDesc] = useState('');

  // Lesson form
  const [selectedCourseId, setSelectedCourseId] = useState(courses[0]?._id ?? '');
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonSummary, setLessonSummary] = useState('');
  const [estimatedMinutes, setEstimatedMinutes] = useState(5);

  // AI Lesson Generator form
  const [aiCourseId, setAiCourseId] = useState(courses[0]?._id ?? '');
  const [aiTopic, setAiTopic] = useState('');
  const [aiLevel, setAiLevel] = useState('A1');
  const [aiVocabCount, setAiVocabCount] = useState(6);
  const [aiExerciseCount, setAiExerciseCount] = useState(4);
  const [aiBusy, setAiBusy] = useState(false);

  // Lessons flat list
  const allLessons = useMemo(
    () => Object.values(lessonsByCourse).flat(),
    [lessonsByCourse],
  );
  const totalExercises = useMemo(
    () => allLessons.reduce((sum, l) => sum + (l.exercises?.length ?? 0), 0),
    [allLessons],
  );

  // Vocab + Free Dictionary lookup + active lesson vocab viewer
  const [selectedLessonId, setSelectedLessonId] = useState(
    allLessons[0]?._id ?? '',
  );
  const [lessonDetail, setLessonDetail] = useState<LessonDetail | null>(null);
  const [term, setTerm] = useState('');
  const [phonetic, setPhonetic] = useState('');
  const [partOfSpeech, setPartOfSpeech] = useState('noun');
  const [audioUrl, setAudioUrl] = useState('');
  const [translation, setTranslation] = useState('');
  const [exampleSentence, setExampleSentence] = useState('');
  const [exampleTranslation, setExampleTranslation] = useState('');
  const [dictBusy, setDictBusy] = useState(false);

  // Bulk import form
  const [bulkRaw, setBulkRaw] = useState('');
  const [bulkAutoEnrich, setBulkAutoEnrich] = useState(true);
  const [bulkBusy, setBulkBusy] = useState(false);

  // Exercise builder form
  const [exLessonId, setExLessonId] = useState(allLessons[0]?._id ?? '');
  const [exPrompt, setExPrompt] = useState('');
  const [exOptA, setExOptA] = useState('');
  const [exOptB, setExOptB] = useState('');
  const [exOptC, setExOptC] = useState('');
  const [exOptD, setExOptD] = useState('');
  const [exCorrectIndex, setExCorrectIndex] = useState(0);

  // Users search/filter
  const [userSearch, setUserSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');

  useEffect(() => {
    if (!selectedCourseId && courses[0]?._id) setSelectedCourseId(courses[0]._id);
    if (!aiCourseId && courses[0]?._id) setAiCourseId(courses[0]._id);
  }, [courses, selectedCourseId, aiCourseId]);

  useEffect(() => {
    if (!selectedLessonId && allLessons[0]?._id) setSelectedLessonId(allLessons[0]._id);
    if (!exLessonId && allLessons[0]?._id) setExLessonId(allLessons[0]._id);
  }, [allLessons, selectedLessonId, exLessonId]);

  const loadSelectedLessonDetail = useCallback(async (lessonId: string) => {
    if (!lessonId) {
      setLessonDetail(null);
      return;
    }
    try {
      const detail = await api.getLessonDetail(lessonId);
      setLessonDetail(detail);
    } catch {
      setLessonDetail(null);
    }
  }, []);

  useEffect(() => {
    if (selectedLessonId) {
      void loadSelectedLessonDetail(selectedLessonId);
    }
  }, [selectedLessonId, loadSelectedLessonDetail]);

  const loadUsers = useCallback(async () => {
    try {
      const list = await api.listUsers(token);
      setUsers(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load users');
    }
  }, [token]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const notify = (msg: string) => {
    setError(null);
    setStatusMessage(msg);
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await api.createCourse(token, {
        title: courseTitle.trim(),
        description: courseDesc.trim(),
        level: courseLevel,
        sourceLanguage: sourceLanguage.trim(),
        targetLanguage: targetLanguage.trim(),
        isPublished: true,
      });
      setCourseTitle('');
      setCourseDesc('');
      await onRefreshCurriculum();
      notify(locale === 'vi' ? 'Đã tạo khóa học mới.' : 'Course created.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create course');
    }
  };

  const handleSaveCourseEdit = async (courseId: string) => {
    setError(null);
    try {
      await api.updateCourse(token, courseId, {
        title: editCourseTitle.trim(),
        description: editCourseDesc.trim(),
      });
      setEditingCourseId(null);
      await onRefreshCurriculum();
      notify(locale === 'vi' ? 'Đã cập nhật khóa học.' : 'Course updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update course');
    }
  };

  const handleTogglePublishCourse = async (course: Course) => {
    setError(null);
    try {
      await api.updateCourse(token, course._id, {
        isPublished: course.isPublished === false,
      });
      await onRefreshCurriculum();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update course');
    }
  };

  const handleDeleteCourse = async (course: Course) => {
    if (
      typeof window !== 'undefined' &&
      !window.confirm(
        locale === 'vi'
          ? `Xóa khóa học "${course.title}" cùng toàn bộ bài học bên trong?`
          : `Delete course "${course.title}" and all its lessons?`,
      )
    ) {
      return;
    }
    setError(null);
    try {
      await api.deleteCourse(token, course._id);
      await onRefreshCurriculum();
      notify(locale === 'vi' ? 'Đã xóa khóa học.' : 'Course deleted.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete course');
    }
  };

  const handleCreateLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourseId) return;
    setError(null);
    try {
      await api.createLesson(token, selectedCourseId, {
        title: lessonTitle.trim(),
        summary: lessonSummary.trim(),
        estimatedMinutes: Number(estimatedMinutes) || 5,
      });
      setLessonTitle('');
      setLessonSummary('');
      await onRefreshCurriculum();
      notify(locale === 'vi' ? 'Đã tạo bài học mới.' : 'Lesson created.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create lesson');
    }
  };

  const handleDeleteLesson = async (lesson: Lesson) => {
    if (
      typeof window !== 'undefined' &&
      !window.confirm(
        locale === 'vi'
          ? `Xóa bài học "${lesson.title}"?`
          : `Delete lesson "${lesson.title}"?`,
      )
    ) {
      return;
    }
    setError(null);
    try {
      await api.deleteLesson(token, lesson._id);
      await onRefreshCurriculum();
      notify(locale === 'vi' ? 'Đã xóa bài học.' : 'Lesson deleted.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete lesson');
    }
  };

  const handleGenerateAiLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiCourseId || !aiTopic.trim()) return;
    setError(null);
    setAiBusy(true);
    try {
      const res = await api.generateLessonWithAi(token, aiCourseId, {
        topic: aiTopic.trim(),
        level: aiLevel,
        vocabCount: aiVocabCount,
        exerciseCount: aiExerciseCount,
      });
      setAiTopic('');
      await onRefreshCurriculum();
      setSelectedLessonId(res.lesson._id);
      notify(
        locale === 'vi'
          ? `AI đã tạo bài "${res.lesson.title}" (${res.vocabCount} từ vựng + ${res.exerciseCount} bài tập) lên MongoDB!`
          : `AI generated "${res.lesson.title}" (${res.vocabCount} vocab + ${res.exerciseCount} exercises)!`,
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'AI lesson generation failed',
      );
    } finally {
      setAiBusy(false);
    }
  };

  const handleDictionaryLookup = async () => {
    if (!term.trim()) return;
    setError(null);
    setDictBusy(true);
    try {
      const data = await api.dictionaryLookup(token, term.trim());
      if (data.phonetic) setPhonetic(data.phonetic);
      if (data.audioUrl) setAudioUrl(data.audioUrl);
      if (data.partOfSpeech) setPartOfSpeech(data.partOfSpeech);
      if (data.exampleSentence && !exampleSentence) {
        setExampleSentence(data.exampleSentence);
      }
      notify(
        locale === 'vi'
          ? `Đã tự động điền IPA${data.audioUrl ? ' + Audio MP3' : ''} từ Free Dictionary API!`
          : `Auto-filled IPA${data.audioUrl ? ' + MP3 Audio' : ''} from Free Dictionary API!`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Dictionary lookup failed');
    } finally {
      setDictBusy(false);
    }
  };

  const handleCreateVocab = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLessonId) return;
    setError(null);
    try {
      await api.createVocab(token, selectedLessonId, {
        term: term.trim(),
        phonetic: phonetic.trim(),
        partOfSpeech: partOfSpeech.trim(),
        audioUrl: audioUrl.trim(),
        translation: translation.trim(),
        exampleSentence: exampleSentence.trim(),
        exampleTranslation: exampleTranslation.trim(),
      });
      setTerm('');
      setPhonetic('');
      setAudioUrl('');
      setTranslation('');
      setExampleSentence('');
      setExampleTranslation('');
      await loadSelectedLessonDetail(selectedLessonId);
      notify(locale === 'vi' ? 'Đã thêm từ vựng vào bài học.' : 'Vocabulary added.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add vocabulary');
    }
  };

  const handleDeleteVocab = async (vocabId: string) => {
    setError(null);
    try {
      await api.deleteVocab(token, vocabId);
      await loadSelectedLessonDetail(selectedLessonId);
      notify(locale === 'vi' ? 'Đã xóa từ vựng.' : 'Vocabulary deleted.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete vocab');
    }
  };

  const handleBulkImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLessonId || !bulkRaw.trim()) return;
    setError(null);
    setBulkBusy(true);
    try {
      const items = parseBulkVocabInput(bulkRaw);
      if (items.length === 0) {
        throw new Error(
          locale === 'vi'
            ? 'Không tìm thấy dòng hợp lệ (cần term,translation hoặc mảng JSON).'
            : 'No valid rows parsed.',
        );
      }
      const res = await api.bulkImportVocab(token, selectedLessonId, {
        items,
        autoEnrichAudio: bulkAutoEnrich,
      });
      setBulkRaw('');
      await loadSelectedLessonDetail(selectedLessonId);
      notify(
        locale === 'vi'
          ? `Đã import thành công ${res.importedCount} từ vựng!`
          : `Imported ${res.importedCount} vocabulary items!`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bulk import failed');
    } finally {
      setBulkBusy(false);
    }
  };

  const handleDownloadCsvTemplate = () => {
    const csv =
      'term,translation,phonetic,exampleSentence,exampleTranslation\n';
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'vocab-template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setBulkRaw(reader.result);
      }
    };
    reader.readAsText(file);
  };

  const handleAddExercise = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!exLessonId || !exPrompt.trim()) return;
    const options = [exOptA, exOptB, exOptC, exOptD]
      .map((o) => o.trim())
      .filter(Boolean);
    if (options.length < 2) {
      setError(
        locale === 'vi'
          ? 'Cần ít nhất 2 phương án trả lời.'
          : 'Provide at least 2 answer options.',
      );
      return;
    }
    const correctAnswer = options[exCorrectIndex] ?? options[0];
    setError(null);
    try {
      await api.addExercise(token, exLessonId, {
        type: 'multiple_choice',
        prompt: exPrompt.trim(),
        options,
        correctAnswer,
      });
      setExPrompt('');
      setExOptA('');
      setExOptB('');
      setExOptC('');
      setExOptD('');
      setExCorrectIndex(0);
      await onRefreshCurriculum();
      notify(
        locale === 'vi'
          ? 'Đã thêm câu hỏi bài tập vào bài học.'
          : 'Exercise added to lesson.',
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add exercise');
    }
  };

  const handleDeleteExercise = async (lessonId: string, exerciseId: string) => {
    setError(null);
    try {
      await api.deleteExercise(token, lessonId, exerciseId);
      await onRefreshCurriculum();
      notify(locale === 'vi' ? 'Đã xóa câu hỏi.' : 'Exercise deleted.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete exercise');
    }
  };

  const handleToggleRole = async (user: ManagedUser) => {
    setError(null);
    const nextRole: UserRole = user.role === 'admin' ? 'user' : 'admin';
    try {
      await api.updateUserRole(token, user._id, nextRole);
      await loadUsers();
      notify(
        locale === 'vi'
          ? `Đã đổi quyền ${user.email} thành ${nextRole.toUpperCase()}.`
          : `Updated ${user.email} role to ${nextRole.toUpperCase()}.`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update role');
    }
  };

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      if (!q) return true;
      return (
        u.email.toLowerCase().includes(q) ||
        u.displayName.toLowerCase().includes(q)
      );
    });
  }, [users, userSearch, roleFilter]);

  const activeExLesson = allLessons.find((l) => l._id === exLessonId);

  return (
    <div className="space-y-6">
      {/* Header & KPI Overview */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              {locale === 'vi' ? 'Quản trị hệ thống (Admin CMS)' : 'Admin CMS'}
            </h2>
            <p className="text-xs text-slate-500">
              {locale === 'vi'
                ? 'Tạo khóa học, sinh bài bằng Gemini AI, tra từ điển IPA+MP3, import CSV/JSON & quản lý người dùng.'
                : 'Manage courses, AI lesson generation, dictionary auto-fill, bulk import, and users.'}
            </p>
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl bg-white border border-slate-200 p-4 shadow-sm">
          <p className="text-xs text-slate-500">
            {locale === 'vi' ? 'Khóa học' : 'Courses'}
          </p>
          <p className="text-2xl font-bold text-indigo-600 mt-0.5">
            {courses.length}
          </p>
        </div>
        <div className="rounded-xl bg-white border border-slate-200 p-4 shadow-sm">
          <p className="text-xs text-slate-500">
            {locale === 'vi' ? 'Bài học' : 'Lessons'}
          </p>
          <p className="text-2xl font-bold text-blue-600 mt-0.5">
            {allLessons.length}
          </p>
        </div>
        <div className="rounded-xl bg-white border border-slate-200 p-4 shadow-sm">
          <p className="text-xs text-slate-500">
            {locale === 'vi' ? 'Câu hỏi bài tập' : 'Exercises'}
          </p>
          <p className="text-2xl font-bold text-emerald-600 mt-0.5">
            {totalExercises}
          </p>
        </div>
        <div className="rounded-xl bg-white border border-slate-200 p-4 shadow-sm">
          <p className="text-xs text-slate-500">
            {locale === 'vi' ? 'Tài khoản' : 'Users'}
          </p>
          <p className="text-2xl font-bold text-slate-900 mt-0.5">
            {users.length}
          </p>
        </div>
      </div>

      {/* 4 Organized Workspace Sub-Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {(
          [
            ['courses', BookPlus, locale === 'vi' ? '1. Khóa học' : '1. Courses'],
            [
              'lessons',
              Sparkles,
              locale === 'vi' ? '2. Bài học, Quiz & AI' : '2. Lessons & AI',
            ],
            [
              'vocab',
              Upload,
              locale === 'vi' ? '3. Từ vựng & Import' : '3. Vocab & Import',
            ],
            [
              'dictionary',
              Database,
              locale === 'vi' ? '4. Kho Từ điển JSON' : '4. JSON Dictionary',
            ],
            ['users', Users, locale === 'vi' ? '5. Tài khoản' : '5. Users'],
            [
              'exams',
              GraduationCap,
              locale === 'vi' ? '6. Đề thi IELTS/JLPT/HSK' : '6. Cert Exams',
            ],
          ] as const
        ).map(([key, Icon, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setSubTab(key)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
              subTab === key
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </button>
        ))}
      </div>

      {statusMessage && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800">
          {statusMessage}
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* TAB 1: COURSES */}
      {subTab === 'courses' && (
        <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
          <form
            onSubmit={handleCreateCourse}
            className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-3 h-fit"
          >
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <BookPlus className="h-4 w-4 text-indigo-600" />
              {locale === 'vi' ? 'Tạo khóa học mới' : 'Create Course'}
            </h3>
            <input
              type="text"
              required
              placeholder={locale === 'vi' ? 'Tên khóa học' : 'Course title'}
              value={courseTitle}
              onChange={(e) => setCourseTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
            <textarea
              rows={2}
              placeholder={locale === 'vi' ? 'Mô tả khóa học' : 'Description'}
              value={courseDesc}
              onChange={(e) => setCourseDesc(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
            <div className="grid grid-cols-3 gap-2">
              <select
                value={courseLevel}
                onChange={(e) => setCourseLevel(e.target.value)}
                className="rounded-xl border border-slate-300 px-2.5 py-2 text-sm"
              >
                {['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={sourceLanguage}
                onChange={(e) => setSourceLanguage(e.target.value)}
                placeholder="vi"
                className="rounded-xl border border-slate-300 px-2.5 py-2 text-sm"
              />
              <input
                type="text"
                value={targetLanguage}
                onChange={(e) => setTargetLanguage(e.target.value)}
                placeholder="en"
                className="rounded-xl border border-slate-300 px-2.5 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              {locale === 'vi' ? 'Lưu khóa học' : 'Save Course'}
            </button>
          </form>

          <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-3">
            <h3 className="text-base font-bold text-slate-900">
              {locale === 'vi'
                ? `Danh sách khóa học (${courses.length})`
                : `Courses (${courses.length})`}
            </h3>
            {courses.length === 0 ? (
              <p className="text-sm text-slate-500">
                {locale === 'vi'
                  ? 'Chưa có khóa học nào — hãy tạo khóa đầu tiên bên trái.'
                  : 'No courses yet.'}
              </p>
            ) : (
              courses.map((course) => {
                const courseLessons = lessonsByCourse[course._id] ?? [];
                const isEditing = editingCourseId === course._id;

                return (
                  <div
                    key={course._id}
                    className="rounded-xl border border-slate-200 p-4 space-y-2.5"
                  >
                    {isEditing ? (
                      <div className="space-y-2">
                        <input
                          type="text"
                          value={editCourseTitle}
                          onChange={(e) => setEditCourseTitle(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold"
                        />
                        <input
                          type="text"
                          value={editCourseDesc}
                          onChange={(e) => setEditCourseDesc(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                        />
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => void handleSaveCourseEdit(course._id)}
                            className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white"
                          >
                            {locale === 'vi' ? 'Lưu' : 'Save'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingCourseId(null)}
                            className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600"
                          >
                            {locale === 'vi' ? 'Hủy' : 'Cancel'}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900">
                              {course.title}
                            </span>
                            <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-bold text-indigo-700">
                              {course.level}
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                                course.isPublished === false
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-emerald-100 text-emerald-700'
                              }`}
                            >
                              {course.isPublished === false ? 'Draft' : 'Published'}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {course.description}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCourseId(course._id);
                              setEditCourseTitle(course.title);
                              setEditCourseDesc(course.description);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            <Edit3 className="h-3 w-3" />
                            {locale === 'vi' ? 'Sửa' : 'Edit'}
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleTogglePublishCourse(course)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            {course.isPublished === false ? (
                              <>
                                <Eye className="h-3 w-3" /> Publish
                              </>
                            ) : (
                              <>
                                <EyeOff className="h-3 w-3" /> Ẩn
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteCourse(course)}
                            className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-3 w-3" /> Xóa
                          </button>
                        </div>
                      </div>
                    )}

                    {courseLessons.length > 0 && (
                      <div className="pl-3 border-l-2 border-indigo-100 space-y-1 pt-1">
                        {courseLessons.map((lesson) => (
                          <div
                            key={lesson._id}
                            className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 py-0.5"
                          >
                            <span>
                              {lesson.title} ({lesson.exercises?.length ?? 0} câu hỏi)
                            </span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => onPreviewLesson(lesson._id)}
                                className="inline-flex items-center gap-1 text-blue-600 hover:underline font-semibold"
                              >
                                <BookOpen className="h-3 w-3" />
                                {locale === 'vi' ? 'Xem thử' : 'Preview'}
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleDeleteLesson(lesson)}
                                className="text-red-500 hover:underline font-semibold"
                              >
                                Xóa
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TAB 2: LESSONS, AI GENERATOR & QUIZ BUILDER */}
      {subTab === 'lessons' && (
        <div className="space-y-6">
          <form
            onSubmit={handleGenerateAiLesson}
            className="rounded-2xl bg-gradient-to-r from-indigo-50 via-white to-blue-50 border border-indigo-200 p-6 shadow-sm space-y-4"
          >
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-indigo-600" />
              <h3 className="text-base font-bold text-slate-900">
                {locale === 'vi'
                  ? 'Sinh trọn bộ Bài học + Từ vựng + Quiz bằng Gemini AI'
                  : 'Generate Full Lesson with Gemini AI'}
              </h3>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <select
                required
                value={aiCourseId}
                onChange={(e) => setAiCourseId(e.target.value)}
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">-- Chọn khóa học --</option>
                {courses.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.title} ({c.level})
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                placeholder={
                  locale === 'vi'
                    ? 'Nhập chủ đề bài học...'
                    : 'Enter lesson topic...'
                }
                value={aiTopic}
                onChange={(e) => setAiTopic(e.target.value)}
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm lg:col-span-2"
              />
              <select
                value={aiLevel}
                onChange={(e) => setAiLevel(e.target.value)}
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                {['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map((lvl) => (
                  <option key={lvl} value={lvl}>
                    CEFR {lvl}
                  </option>
                ))}
              </select>
              <div className="flex gap-2">
                <input
                  type="number"
                  min={3}
                  max={12}
                  value={aiVocabCount}
                  onChange={(e) => setAiVocabCount(Number(e.target.value))}
                  title="Số từ vựng"
                  className="w-1/2 rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-sm"
                />
                <input
                  type="number"
                  min={2}
                  max={8}
                  value={aiExerciseCount}
                  onChange={(e) => setAiExerciseCount(Number(e.target.value))}
                  title="Số câu hỏi"
                  className="w-1/2 rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-sm"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={aiBusy || !aiCourseId}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4" />
              {aiBusy
                ? locale === 'vi'
                  ? 'Gemini đang tạo bài & kéo MP3...'
                  : 'Generating...'
                : locale === 'vi'
                  ? 'Tạo bài học bằng AI'
                  : 'Generate AI Lesson'}
            </button>
          </form>

          <div className="grid gap-6 lg:grid-cols-2">
            <form
              onSubmit={handleCreateLesson}
              className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-3"
            >
              <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Layers className="h-4 w-4 text-indigo-600" />
                {locale === 'vi' ? 'Tạo bài học thủ công' : 'Create Lesson Manually'}
              </h3>
              <select
                required
                value={selectedCourseId}
                onChange={(e) => setSelectedCourseId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              >
                <option value="">-- Chọn khóa học --</option>
                {courses.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.title} ({c.level})
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                placeholder={locale === 'vi' ? 'Tên bài học' : 'Lesson title'}
                value={lessonTitle}
                onChange={(e) => setLessonTitle(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
              <input
                type="text"
                placeholder={locale === 'vi' ? 'Tóm tắt nội dung' : 'Summary'}
                value={lessonSummary}
                onChange={(e) => setLessonSummary(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
              <input
                type="number"
                min={1}
                value={estimatedMinutes}
                onChange={(e) => setEstimatedMinutes(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
              <button
                type="submit"
                disabled={!selectedCourseId}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {locale === 'vi' ? 'Lưu bài học' : 'Save Lesson'}
              </button>
            </form>

            <form
              onSubmit={handleAddExercise}
              className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-3"
            >
              <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <HelpCircle className="h-4 w-4 text-indigo-600" />
                {locale === 'vi' ? 'Thêm & Quản lý câu hỏi Quiz' : 'Quiz Builder'}
              </h3>
              <select
                required
                value={exLessonId}
                onChange={(e) => setExLessonId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">-- Chọn bài học --</option>
                {allLessons.map((l) => (
                  <option key={l._id} value={l._id}>
                    {l.title} ({l.exercises?.length ?? 0} câu)
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                placeholder={locale === 'vi' ? 'Nội dung câu hỏi' : 'Question prompt'}
                value={exPrompt}
                onChange={(e) => setExPrompt(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                {[
                  [exOptA, setExOptA, 'Đáp án A'],
                  [exOptB, setExOptB, 'Đáp án B'],
                  [exOptC, setExOptC, 'Đáp án C'],
                  [exOptD, setExOptD, 'Đáp án D'],
                ].map(([val, setter, ph], idx) => (
                  <div key={ph as string} className="flex items-center gap-1.5">
                    <input
                      type="radio"
                      name="correctOption"
                      checked={exCorrectIndex === idx}
                      onChange={() => setExCorrectIndex(idx)}
                      title="Chọn làm đáp án đúng"
                    />
                    <input
                      type="text"
                      required={idx < 2}
                      placeholder={ph as string}
                      value={val as string}
                      onChange={(e) =>
                        (setter as React.Dispatch<React.SetStateAction<string>>)(
                          e.target.value,
                        )
                      }
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                ))}
              </div>
              <button
                type="submit"
                disabled={!exLessonId}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {locale === 'vi' ? 'Thêm câu hỏi' : 'Add Question'}
              </button>

              {activeExLesson && activeExLesson.exercises.length > 0 && (
                <div className="pt-3 border-t border-slate-100 space-y-1.5 max-h-48 overflow-y-auto">
                  {activeExLesson.exercises.map((ex, i) => (
                    <div
                      key={ex.id}
                      className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-1.5 text-xs"
                    >
                      <span className="truncate text-slate-700">
                        {i + 1}. {ex.prompt} →{' '}
                        <strong className="text-emerald-700">
                          {ex.correctAnswer}
                        </strong>
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          void handleDeleteExercise(activeExLesson._id, ex.id)
                        }
                        className="text-red-500 hover:underline shrink-0"
                      >
                        Xóa
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </form>
          </div>
        </div>
      )}

      {/* TAB 3: VOCAB & BULK IMPORT */}
      {subTab === 'vocab' && (
        <div className="space-y-6">
          <div className="rounded-2xl bg-white border border-slate-200 p-4 flex flex-wrap items-center gap-3">
            <span className="text-xs font-bold text-slate-600">
              {locale === 'vi' ? 'Bài học đang chỉnh sửa:' : 'Target Lesson:'}
            </span>
            <select
              value={selectedLessonId}
              onChange={(e) => setSelectedLessonId(e.target.value)}
              className="rounded-xl border border-slate-300 px-3 py-1.5 text-sm font-semibold"
            >
              <option value="">-- Chọn bài học --</option>
              {allLessons.map((l) => (
                <option key={l._id} value={l._id}>
                  {l.title}
                </option>
              ))}
            </select>
            {selectedLessonId && (
              <button
                type="button"
                onClick={() => onPreviewLesson(selectedLessonId)}
                className="inline-flex items-center gap-1 rounded-xl bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700 hover:bg-blue-100"
              >
                <BookOpen className="h-3.5 w-3.5" />
                {locale === 'vi' ? 'Xem thử bài học' : 'Preview Lesson'}
              </button>
            )}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Single Vocab + Free Dictionary */}
            <form
              onSubmit={handleCreateVocab}
              className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-bold text-slate-900">
                  {locale === 'vi' ? 'Thêm từng từ vựng' : 'Add Single Vocab'}
                </h3>
                <button
                  type="button"
                  disabled={dictBusy || !term.trim()}
                  onClick={() => void handleDictionaryLookup()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700 hover:bg-blue-100 disabled:opacity-50"
                >
                  <Search className="h-3.5 w-3.5" />
                  {dictBusy ? '...' : 'Tra IPA + MP3'}
                </button>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  placeholder={locale === 'vi' ? 'Từ tiếng Anh' : 'Term'}
                  value={term}
                  onChange={(e) => setTerm(e.target.value)}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder={locale === 'vi' ? 'Nghĩa tiếng Việt' : 'Translation'}
                  value={translation}
                  onChange={(e) => setTranslation(e.target.value)}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="IPA"
                  value={phonetic}
                  onChange={(e) => setPhonetic(e.target.value)}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="Part of speech"
                  value={partOfSpeech}
                  onChange={(e) => setPartOfSpeech(e.target.value)}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Audio MP3 URL"
                  value={audioUrl}
                  onChange={(e) => setAudioUrl(e.target.value)}
                  className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
                {audioUrl && (
                  <button
                    type="button"
                    onClick={() => void new Audio(audioUrl).play()}
                    className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
                  >
                    <Volume2 className="h-3.5 w-3.5" /> Nghe thử
                  </button>
                )}
              </div>

              <input
                type="text"
                placeholder={locale === 'vi' ? 'Câu ví dụ' : 'Example sentence'}
                value={exampleSentence}
                onChange={(e) => setExampleSentence(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder={locale === 'vi' ? 'Dịch câu ví dụ' : 'Example translation'}
                value={exampleTranslation}
                onChange={(e) => setExampleTranslation(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                disabled={!selectedLessonId}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {locale === 'vi' ? 'Lưu từ vựng' : 'Save Vocab'}
              </button>
            </form>

            {/* Bulk Import */}
            <form
              onSubmit={handleBulkImport}
              className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
                  <Upload className="h-4 w-4 text-indigo-600" />
                  {locale === 'vi' ? 'Import hàng loạt CSV / JSON' : 'Bulk Import'}
                </h3>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleDownloadCsvTemplate}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    <Download className="h-3 w-3" /> Mẫu CSV
                  </button>
                  <label className="cursor-pointer rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200">
                    Upload file
                    <input
                      type="file"
                      accept=".csv,.json,.txt"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <textarea
                rows={5}
                value={bulkRaw}
                onChange={(e) => setBulkRaw(e.target.value)}
                placeholder={
                  'term,translation,phonetic,exampleSentence,exampleTranslation\nHoặc mảng JSON: [{"term":"...","translation":"..."}]'
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-xs"
              />
              <label className="flex items-center gap-2 text-xs text-slate-600">
                <input
                  type="checkbox"
                  checked={bulkAutoEnrich}
                  onChange={(e) => setBulkAutoEnrich(e.target.checked)}
                />
                {locale === 'vi'
                  ? 'Tự động gọi Free Dictionary API để bổ sung IPA & Audio MP3'
                  : 'Auto-enrich IPA & MP3 audio'}
              </label>
              <button
                type="submit"
                disabled={bulkBusy || !selectedLessonId || !bulkRaw.trim()}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {bulkBusy ? '...' : locale === 'vi' ? 'Import ngay' : 'Import Now'}
              </button>
            </form>
          </div>

          {/* Existing Vocab List for Selected Lesson */}
          {lessonDetail && (
            <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-3">
              <h3 className="text-base font-bold text-slate-900">
                {locale === 'vi'
                  ? `Từ vựng trong "${lessonDetail.title}" (${lessonDetail.vocab.length})`
                  : `Vocabulary in "${lessonDetail.title}" (${lessonDetail.vocab.length})`}
              </h3>
              {lessonDetail.vocab.length === 0 ? (
                <p className="text-sm text-slate-500">Chưa có từ vựng nào.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {lessonDetail.vocab.map((v) => (
                    <div
                      key={v._id}
                      className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm"
                    >
                      <div>
                        <span className="font-bold text-slate-900">{v.term}</span>{' '}
                        <span className="text-xs text-slate-400">{v.phonetic}</span>{' '}
                        —{' '}
                        <span className="text-blue-700 font-medium">
                          {v.translation}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {v.audioUrl && (
                          <button
                            type="button"
                            onClick={() => void new Audio(v.audioUrl).play()}
                            className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2 py-1 text-xs font-semibold text-blue-700"
                          >
                            <Volume2 className="h-3 w-3" /> MP3
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => void handleDeleteVocab(v._id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-3 w-3" /> Xóa
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: JSON DICTIONARY SYNC & IMPORT */}
      {subTab === 'dictionary' && (
        <AdminDictionaryPanel
          locale={locale}
          token={token}
          lessons={allLessons}
          onImportedToLesson={async (lessonId) => {
            await onRefreshCurriculum();
            if (lessonId === selectedLessonId) {
              await loadSelectedLessonDetail(lessonId);
            }
          }}
        />
      )}

      {/* TAB 6: CERTIFICATION EXAMS (MONGODB CRUD) */}
      {subTab === 'exams' && (
        <AdminExamsPanel locale={locale} token={token} />
      )}

      {/* TAB 5: USERS & ROLES */}
      {subTab === 'users' && (
        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder={
                  locale === 'vi'
                    ? 'Tìm theo email hoặc tên...'
                    : 'Search email or name...'
                }
                className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2 text-sm"
              />
            </div>

            <div className="flex gap-1.5">
              {(['all', 'admin', 'user'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRoleFilter(r)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold uppercase ${
                    roleFilter === r
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-2 pr-4">Email</th>
                  <th className="py-2 pr-4">Name</th>
                  <th className="py-2 pr-4">Provider</th>
                  <th className="py-2 pr-4">XP / Streak</th>
                  <th className="py-2 pr-4">Role</th>
                  <th className="py-2">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((u) => (
                  <tr key={u._id}>
                    <td className="py-2.5 pr-4 font-medium text-slate-900">
                      {u.email}
                    </td>
                    <td className="py-2.5 pr-4 text-slate-600">
                      {u.displayName}
                    </td>
                    <td className="py-2.5 pr-4">
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
                        {u.authProvider ?? 'local'}
                      </span>
                    </td>
                    <td className="py-2.5 pr-4 text-xs font-semibold text-slate-600">
                      {u.xp} XP · 🔥 {u.streakCount}
                    </td>
                    <td className="py-2.5 pr-4">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                          u.role === 'admin'
                            ? 'bg-indigo-100 text-indigo-700'
                            : 'bg-blue-100 text-blue-700'
                        }`}
                      >
                        {u.role.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-2.5">
                      <button
                        type="button"
                        onClick={() => void handleToggleRole(u)}
                        className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        {u.role === 'admin' ? 'Hạ về User' : 'Nâng lên Admin'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
