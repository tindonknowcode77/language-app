'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  GraduationCap,
  Headphones,
  History,
  Languages,
  Layers,
  Loader2,
  Mic,
  PenTool,
  PlayCircle,
  ScrollText,
  Search,
  Wand2,
} from 'lucide-react';
import { AiExamGeneratorForm } from '@/features/exams/components/AiExamGeneratorForm';
import { ExamHistoryList } from '@/features/exams/components/ExamHistoryList';
import { ExamResultView } from '@/features/exams/components/ExamResultView';
import { ExamRunner } from '@/features/exams/components/ExamRunner';
import {
  CERT_TABS,
  LEVEL_BADGE_STYLES,
  SKILL_STYLE,
  formatCertScore,
} from '@/features/exams/constants';
import { examsApi } from '@/lib/exams-api';
import type {
  ExamAttemptRecord,
  ExamCatalogResponse,
  ExamCertType,
  ExamDetail,
  ExamLevelId,
  ExamMode,
  ExamSkill,
  ExamSubmitResponse,
  ExamTranscriptBundle,
  Locale,
} from '@/lib/types';

interface Props {
  locale: Locale;
  token: string;
  onXpUpdated?: () => Promise<void> | void;
}

const SKILL_ICON: Record<ExamSkill, React.ReactNode> = {
  vocabulary: <Languages className="h-3.5 w-3.5" />,
  grammar: <ScrollText className="h-3.5 w-3.5" />,
  listening: <Headphones className="h-3.5 w-3.5" />,
  reading: <BookOpen className="h-3.5 w-3.5" />,
  writing: <PenTool className="h-3.5 w-3.5" />,
  speaking: <Mic className="h-3.5 w-3.5" />,
};

/**
 * Main Certification Practice Hub supporting IELTS (EN), JLPT (JA), and HSK (ZH).
 */
export function CertExamHubView({ locale, token, onXpUpdated }: Props) {
  const isVi = locale === 'vi';
  const [selectedCert, setSelectedCert] = useState<ExamCertType>('ielts');
  const [subView, setSubView] = useState<'catalog' | 'history'>('catalog');
  const [catalog, setCatalog] = useState<ExamCatalogResponse | null>(null);
  const [attempts, setAttempts] = useState<ExamAttemptRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedLevel, setSelectedLevel] = useState<ExamLevelId | 'all'>('all');
  const [selectedMode, setSelectedMode] = useState<ExamMode | 'all'>('all');
  const [selectedSkill, setSelectedSkill] = useState<ExamSkill | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [activeExam, setActiveExam] = useState<ExamDetail | null>(null);
  const [startingId, setStartingId] = useState<string | null>(null);
  const [activeResult, setActiveResult] = useState<{
    attempt: ExamAttemptRecord;
    transcripts: ExamTranscriptBundle[];
  } | null>(null);

  const [generatorOpen, setGeneratorOpen] = useState(false);
  const [generating, setGenerating] = useState(false);

  const activeCertTab =
    CERT_TABS.find((c) => c.id === selectedCert) ?? CERT_TABS[0];

  const handleSwitchCert = (cert: ExamCertType) => {
    setSelectedCert(cert);
    setSelectedLevel('all');
    setSelectedMode('all');
    setSelectedSkill('all');
    setSearchQuery('');
  };

  const loadHubData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [catRes, attRes] = await Promise.all([
        examsApi.listExams(token, {
          cert: selectedCert,
          level: selectedLevel === 'all' ? undefined : selectedLevel,
          mode: selectedMode === 'all' ? undefined : selectedMode,
          skill: selectedSkill === 'all' ? undefined : selectedSkill,
          q: searchQuery.trim() || undefined,
        }),
        examsApi.listMyExamAttempts(token, selectedCert),
      ]);
      setCatalog(catRes);
      setAttempts(attRes.attempts);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isVi
            ? 'Không thể tải danh sách đề thi chứng chỉ.'
            : 'Unable to load certification exam catalog.',
      );
    } finally {
      setLoading(false);
    }
  }, [
    token,
    selectedCert,
    selectedLevel,
    selectedMode,
    selectedSkill,
    searchQuery,
    isVi,
  ]);

  useEffect(() => {
    void loadHubData();
  }, [loadHubData]);

  const handleStartExam = async (examId: string) => {
    setStartingId(examId);
    setError(null);
    try {
      const detail = await examsApi.getExamDetail(token, examId);
      setActiveResult(null);
      setActiveExam(detail);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start exam.');
    } finally {
      setStartingId(null);
    }
  };

  const handleOpenAttempt = async (attemptId: string) => {
    setStartingId(attemptId);
    setError(null);
    try {
      const detail = await examsApi.getExamAttemptDetail(token, attemptId);
      setActiveExam(null);
      setActiveResult({
        attempt: detail.attempt,
        transcripts: detail.listeningTranscripts,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load attempt.');
    } finally {
      setStartingId(null);
    }
  };

  const handleSubmitted = async (res: ExamSubmitResponse) => {
    setActiveExam(null);
    setActiveResult({
      attempt: res.attempt,
      transcripts: res.listeningTranscripts,
    });
    if (onXpUpdated) await onXpUpdated();
    void loadHubData();
  };

  const handleGenerateCustom = async (payload: {
    cert: ExamCertType;
    level: ExamLevelId;
    skill: ExamSkill;
    topic: string;
  }) => {
    setGenerating(true);
    setError(null);
    try {
      const created = await examsApi.generateCustomExam(token, payload);
      setGeneratorOpen(false);
      const playable = await examsApi.getExamDetail(token, created.id);
      setActiveExam(playable);
      void loadHubData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to generate custom exam.',
      );
    } finally {
      setGenerating(false);
    }
  };

  if (activeExam) {
    return (
      <ExamRunner
        locale={locale}
        token={token}
        exam={activeExam}
        onExit={() => setActiveExam(null)}
        onSubmitted={(res) => void handleSubmitted(res)}
      />
    );
  }

  if (activeResult) {
    return (
      <ExamResultView
        locale={locale}
        attempt={activeResult.attempt}
        listeningTranscripts={activeResult.transcripts}
        onBackToHub={() => setActiveResult(null)}
        onRetake={(examId) => void handleStartExam(examId)}
      />
    );
  }

  const stats = catalog?.stats;
  const levels = catalog?.levels ?? [];
  const exams = catalog?.exams ?? [];
  const certMaxScore = stats?.maxScore ?? activeCertTab.maxScore;

  return (
    <div className="space-y-5">
      {/* 3-Certificate Switcher */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {CERT_TABS.map((c) => {
          const active = c.id === selectedCert;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => handleSwitchCert(c.id)}
              className={`rounded-2xl border p-4 text-left transition flex items-center gap-3.5 ${
                active
                  ? c.tabActive
                  : 'bg-white border-slate-200 text-slate-800 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <span className="text-3xl leading-none select-none">{c.flag}</span>
              <div className="min-w-0">
                <div className="text-sm font-black truncate">
                  {isVi ? c.titleVi : c.titleEn}
                </div>
                <div
                  className={`text-xs mt-0.5 truncate ${
                    active ? 'text-white/85' : 'text-slate-500'
                  }`}
                >
                  {isVi ? c.subVi : c.subEn}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Hero Readiness Banner */}
      <div
        className={`rounded-3xl bg-gradient-to-br ${activeCertTab.heroGrad} text-white p-6 md:p-7 shadow-lg space-y-5`}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-[11px] font-bold text-white/90">
              <GraduationCap className="h-3.5 w-3.5" />
              {activeCertTab.titleEn}
            </div>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight">
              {selectedCert === 'ielts'
                ? isVi
                  ? 'Phòng Luyện Thi IELTS 4 Kỹ Năng'
                  : 'IELTS 4-Skill Practice Center'
                : selectedCert === 'jlpt'
                  ? isVi
                    ? 'Phòng Luyện Thi Tiếng Nhật JLPT (N5 – N1)'
                    : 'Japanese JLPT (N5 – N1) Practice Center'
                  : isVi
                    ? 'Phòng Luyện Thi Tiếng Trung HSK 1–6 & HSKK'
                    : 'Chinese HSK 1–6 & HSKK Practice Center'}
            </h1>
            <p className="text-sm text-white/80 max-w-2xl">
              {isVi
                ? 'Thi thử Full Test 4 kỹ năng có đồng hồ đếm ngược như thi thật hoặc luyện nhanh Mini Test từng kỹ năng theo cấp độ bạn chọn.'
                : 'Take timed 4-skill Full Mock Tests or focused Skill Mini Tests at every level.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setGeneratorOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-amber-300 shadow-sm transition"
            >
              <Wand2 className="h-4 w-4" />
              {isVi
                ? `AI Tạo Đề ${selectedCert.toUpperCase()}`
                : `AI Custom ${selectedCert.toUpperCase()}`}
            </button>
            <button
              type="button"
              onClick={() =>
                setSubView((v) => (v === 'catalog' ? 'history' : 'catalog'))
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 border border-white/15 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/20 transition"
            >
              <History className="h-4 w-4" />
              {subView === 'catalog'
                ? isVi
                  ? `Lịch sử (${attempts.length})`
                  : `History (${attempts.length})`
                : isVi
                  ? 'Quay lại Kho Đề'
                  : 'Back to Exams'}
            </button>
          </div>
        </div>

        {/* 4-Skill Score Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2 border-t border-white/10">
          <div className="col-span-2 sm:col-span-1 rounded-2xl bg-white/10 border border-white/15 p-3.5 flex flex-col justify-between">
            <span className="text-[11px] font-bold text-white/80">
              {selectedCert === 'ielts'
                ? isVi
                  ? 'Band ước tính'
                  : 'Est. Band'
                : isVi
                  ? `Điểm ${selectedCert.toUpperCase()} TB`
                  : `Avg ${selectedCert.toUpperCase()}`}
            </span>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className="text-3xl font-black text-white">
                {formatCertScore(
                  selectedCert,
                  stats?.overallEstimatedBand,
                  stats?.overallEstimatedScore,
                )}
              </span>
              <span className="text-xs text-white/75">
                / {selectedCert === 'ielts' ? '9.0' : certMaxScore}
              </span>
            </div>
            <span className="text-[11px] text-white/70 mt-1">
              {stats?.completedAttempts ?? 0} {isVi ? 'lượt đã nộp' : 'attempts'}
            </span>
          </div>

          {activeCertTab.skills.map((sk) => {
            const band = stats?.skillBands?.[sk] ?? null;
            return (
              <div
                key={sk}
                className="rounded-2xl bg-white/10 border border-white/10 p-3.5 flex flex-col justify-between"
              >
                <div className="flex items-center justify-between gap-2 text-xs font-bold text-white/90">
                  <span className="truncate">
                    {isVi ? SKILL_STYLE[sk].labelVi : SKILL_STYLE[sk].labelEn}
                  </span>
                  <span>{formatCertScore(selectedCert, band)}</span>
                </div>
                <div className="h-1.5 rounded-full bg-white/15 overflow-hidden mt-3">
                  <div
                    className="h-full bg-white/80 rounded-full transition-all"
                    style={{
                      width: band ? `${Math.round((band / 9) * 100)}%` : '0%',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {generatorOpen && (
        <AiExamGeneratorForm
          cert={selectedCert}
          levels={levels}
          skills={activeCertTab.skills}
          defaultLevel={activeCertTab.defaultLevel}
          generating={generating}
          isVi={isVi}
          onClose={() => setGeneratorOpen(false)}
          onGenerate={handleGenerateCustom}
        />
      )}

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {subView === 'history' ? (
        <ExamHistoryList
          cert={selectedCert}
          maxScore={certMaxScore}
          attempts={attempts}
          loadingAttemptId={startingId}
          isVi={isVi}
          onBrowseExams={() => setSubView('catalog')}
          onReviewAttempt={(id) => void handleOpenAttempt(id)}
        />
      ) : (
        <div className="space-y-5">
          {/* Level Selector */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold uppercase tracking-wide text-slate-500">
                {isVi
                  ? `1. Chọn trình độ ${selectedCert.toUpperCase()}`
                  : `1. Choose ${selectedCert.toUpperCase()} Level`}
              </h2>
              {selectedLevel !== 'all' && (
                <button
                  type="button"
                  onClick={() => setSelectedLevel('all')}
                  className="text-xs font-bold text-indigo-600 hover:underline"
                >
                  {isVi ? 'Xem tất cả level' : 'Show all levels'}
                </button>
              )}
            </div>

            <div
              className={`grid grid-cols-1 sm:grid-cols-2 ${
                levels.length >= 5 ? 'lg:grid-cols-5' : 'lg:grid-cols-4'
              } gap-3`}
            >
              {levels.map((lvl) => {
                const isSelected = selectedLevel === lvl.id;
                const style =
                  LEVEL_BADGE_STYLES[lvl.badgeColor] ??
                  LEVEL_BADGE_STYLES.indigo;
                return (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() =>
                      setSelectedLevel((prev) =>
                        prev === lvl.id ? 'all' : lvl.id,
                      )
                    }
                    className={`text-left rounded-2xl border p-4 transition ${
                      isSelected
                        ? style.active
                        : `bg-white border-slate-200 ${style.border}`
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-extrabold ${
                          isSelected
                            ? 'bg-white/20 text-white border-white/30'
                            : style.pill
                        }`}
                      >
                        CEFR {lvl.cefr}
                      </span>
                      <span
                        className={`text-xs font-black ${
                          isSelected ? 'text-white' : 'text-slate-900'
                        }`}
                      >
                        {lvl.cert === 'ielts'
                          ? `Band ${lvl.bandRange}`
                          : lvl.bandRange}
                      </span>
                    </div>
                    <div
                      className={`text-sm font-extrabold mt-2 ${
                        isSelected ? 'text-white' : 'text-slate-900'
                      }`}
                    >
                      {isVi ? lvl.labelVi : lvl.labelEn}
                    </div>
                    <p
                      className={`text-xs mt-1 leading-relaxed line-clamp-2 ${
                        isSelected ? 'text-white/90' : 'text-slate-500'
                      }`}
                    >
                      {isVi ? lvl.descriptionVi : lvl.descriptionEn}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Filter Bar */}
          <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { key: 'all', label: isVi ? 'Tất cả dạng đề' : 'All Modes' },
                  {
                    key: 'full',
                    label: isVi ? 'Full Test (4 kỹ năng)' : 'Full Mock Test',
                  },
                  {
                    key: 'mini',
                    label: isVi ? 'Mini Test (1 kỹ năng)' : 'Skill Mini Test',
                  },
                ] as const
              ).map((m) => (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => setSelectedMode(m.key)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                    selectedMode === m.key
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {m.label}
                </button>
              ))}

              <span className="hidden sm:inline-block h-5 w-px bg-slate-200 mx-1" />

              {(
                [
                  { key: 'all' as const, label: isVi ? 'Mọi kỹ năng' : 'All Skills' },
                  ...activeCertTab.skills.map((sk) => ({
                    key: sk,
                    label: isVi ? SKILL_STYLE[sk].labelVi : SKILL_STYLE[sk].labelEn,
                  })),
                ]
              ).map((sk) => (
                <button
                  key={sk.key}
                  type="button"
                  onClick={() => setSelectedSkill(sk.key)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                    selectedSkill === sk.key
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {sk.label}
                </button>
              ))}
            </div>

            <div className="relative min-w-[210px]">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isVi ? 'Tìm theo chủ đề, cấp độ...' : 'Search topic, level...'
                }
                className="w-full rounded-xl border border-slate-200 pl-8 pr-3 py-1.5 text-xs text-slate-800 focus:border-indigo-400 focus:outline-none"
              />
            </div>
          </div>

          {/* Exam Cards */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-48 rounded-2xl bg-white border border-slate-200 p-5 animate-pulse space-y-3"
                >
                  <div className="h-4 w-32 bg-slate-200 rounded-full" />
                  <div className="h-5 w-3/4 bg-slate-200 rounded-full" />
                  <div className="h-12 w-full bg-slate-100 rounded-xl" />
                </div>
              ))}
            </div>
          ) : exams.length === 0 ? (
            <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center space-y-2">
              <p className="text-sm font-semibold text-slate-700">
                {isVi
                  ? 'Không tìm thấy đề thi phù hợp với bộ lọc hiện tại.'
                  : 'No exams match the current filters.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedLevel('all');
                  setSelectedMode('all');
                  setSelectedSkill('all');
                  setSearchQuery('');
                }}
                className="text-xs font-bold text-indigo-600 hover:underline"
              >
                {isVi ? 'Đặt lại bộ lọc' : 'Reset filters'}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {exams.map((exam) => {
                const lvlMeta = levels.find((l) => l.id === exam.level);
                const lvlStyle =
                  LEVEL_BADGE_STYLES[lvlMeta?.badgeColor || 'indigo'] ??
                  LEVEL_BADGE_STYLES.indigo;
                const isFull = exam.mode === 'full';
                const isStarting = startingId === exam.id;

                return (
                  <div
                    key={exam.id}
                    className={`rounded-2xl bg-white border p-5 shadow-xs flex flex-col justify-between gap-4 transition hover:shadow-md ${
                      isFull
                        ? 'border-indigo-200 ring-1 ring-indigo-100'
                        : 'border-slate-200'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                              isFull
                                ? 'bg-indigo-600 text-white'
                                : 'bg-slate-900 text-white'
                            }`}
                          >
                            {isFull ? (
                              <>
                                <Layers className="h-3 w-3" />
                                FULL TEST
                              </>
                            ) : (
                              'MINI TEST'
                            )}
                          </span>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${lvlStyle.pill}`}
                          >
                            {exam.cert === 'ielts'
                              ? `Band ${exam.bandRange}`
                              : exam.bandRange}{' '}
                            · {exam.cefr}
                          </span>
                        </div>

                        {exam.userBestBand !== null &&
                          exam.userBestBand !== undefined && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-700">
                              <CheckCircle2 className="h-3 w-3" />
                              Best:{' '}
                              {formatCertScore(
                                exam.cert,
                                exam.userBestBand,
                                exam.userBestScore,
                              )}
                              {exam.cert !== 'ielts' ? `/${certMaxScore}` : ''}
                            </span>
                          )}
                      </div>

                      <div>
                        <h3 className="text-base font-extrabold text-slate-900 leading-snug">
                          {isVi ? exam.titleVi : exam.title}
                        </h3>
                        <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                          {isVi ? exam.descriptionVi : exam.descriptionEn}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {exam.skills.map((sk) => (
                          <span
                            key={sk}
                            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-bold ${SKILL_STYLE[sk].pillCls}`}
                          >
                            {SKILL_ICON[sk]}
                            {isVi
                              ? SKILL_STYLE[sk].labelVi
                              : SKILL_STYLE[sk].labelEn}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100">
                      <div className="flex items-center gap-3 text-xs font-semibold text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {exam.durationMinutes} {isVi ? 'phút' : 'min'}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Award className="h-3.5 w-3.5" />
                          {exam.questionCount} {isVi ? 'câu / phần' : 'items'}
                        </span>
                      </div>

                      <button
                        type="button"
                        disabled={isStarting}
                        onClick={() => void handleStartExam(exam.id)}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold text-white shadow-xs transition disabled:opacity-60 ${
                          isFull
                            ? 'bg-indigo-600 hover:bg-indigo-700'
                            : 'bg-slate-900 hover:bg-slate-800'
                        }`}
                      >
                        {isStarting ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <PlayCircle className="h-4 w-4" />
                        )}
                        {exam.userAttemptCount
                          ? isVi
                            ? 'Luyện lại'
                            : 'Practice Again'
                          : isVi
                            ? 'Bắt đầu thi'
                            : 'Start Test'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

