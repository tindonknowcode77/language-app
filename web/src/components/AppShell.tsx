'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookA,
  BookOpen,
  Flame,
  GraduationCap,
  Layers,
  LogOut,
  MessagesSquare,
  RefreshCw,
  ShieldCheck,
  Star,
  User,
} from 'lucide-react';
import { AdminDashboardView } from '@/components/AdminDashboardView';
import { AuthView } from '@/components/AuthView';
import { CurriculumView } from '@/components/CurriculumView';
import { DictionaryView } from '@/components/DictionaryView';
import { LessonPlayerView } from '@/components/LessonPlayerView';
import { OnboardingView } from '@/components/OnboardingView';
import { ProfileView } from '@/components/ProfileView';
import { RoleplayStudioView } from '@/components/RoleplayStudioView';
import { SrsReviewView } from '@/components/SrsReviewView';
import { api } from '@/lib/api';
import { tr } from '@/lib/i18n';
import type {
  AuthSession,
  CefrLevel,
  Course,
  Lesson,
  LessonAttemptResponse,
  LessonDetail,
  Locale,
  ProgressSummary,
  SpeechEvaluation,
  SrsDueCard,
} from '@/lib/types';

type TabKey =
  | 'admin'
  | 'curriculum'
  | 'lesson'
  | 'srs'
  | 'dictionary'
  | 'roleplay'
  | 'profile';

const SESSION_STORAGE_KEY = 'language_app_web_session';

export function AppShell() {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [locale, setLocale] = useState<Locale>('vi');
  const [tab, setTab] = useState<TabKey>('curriculum');

  const [courses, setCourses] = useState<Course[]>([]);
  const [lessonsByCourse, setLessonsByCourse] = useState<Record<string, Lesson[]>>(
    {},
  );
  const [activeLesson, setActiveLesson] = useState<LessonDetail | null>(null);
  const [roleplayInitialPhrase, setRoleplayInitialPhrase] = useState<
    string | undefined
  >(undefined);
  const [adminInitialSubTab, setAdminInitialSubTab] = useState<
    'courses' | 'lessons' | 'vocab' | 'dictionary' | 'users' | undefined
  >(undefined);
  const [dueCards, setDueCards] = useState<SrsDueCard[]>([]);
  const [summary, setSummary] = useState<ProgressSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(SESSION_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as AuthSession;
        setSession(parsed);
        setTab(parsed.user.role === 'admin' ? 'admin' : 'curriculum');
      }
    } catch {
      // Ignore corrupted session entry
    }
  }, []);

  const hydrateData = useCallback(async (activeSession: AuthSession) => {
    setLoading(true);
    setLoadError(null);
    try {
      const me = await api.getMe(activeSession.accessToken);
      const isAdminUser = me.role === 'admin';

      const [loadedCourses, cards, prog] = await Promise.all([
        isAdminUser
          ? api.getAdminCourses(activeSession.accessToken)
          : api.getCourses(),
        api.getDueCards(activeSession.accessToken),
        api.getProgressSummary(activeSession.accessToken),
      ]);

      setCourses(loadedCourses);
      setDueCards(cards);
      setSummary(prog);
      setSession((prev) =>
        prev ? { ...prev, user: { ...prev.user, ...me } } : prev,
      );

      const lessonMap: Record<string, Lesson[]> = {};
      await Promise.all(
        loadedCourses.map(async (course) => {
          const res = await api.getCourseLessons(course._id);
          lessonMap[course._id] = res.lessons;
        }),
      );
      setLessonsByCourse(lessonMap);

      const firstCourse = loadedCourses[0];
      const firstLesson = firstCourse ? lessonMap[firstCourse._id]?.[0] : undefined;
      if (firstLesson) {
        const detail = await api.getLessonDetail(firstLesson._id);
        setActiveLesson(detail);
      } else {
        setActiveLesson(null);
      }
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : 'Failed to load data from backend',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (session?.accessToken) {
      void hydrateData(session);
    }
  }, [session?.accessToken, hydrateData]);

  const lessonsById = useMemo(() => {
    const map: Record<string, Lesson> = {};
    for (const list of Object.values(lessonsByCourse)) {
      for (const l of list) {
        map[l._id] = l;
      }
    }
    return map;
  }, [lessonsByCourse]);

  const nextLessonId = useMemo(() => {
    if (!activeLesson) return null;
    const courseLessons = lessonsByCourse[activeLesson.courseId] ?? [];
    const idx = courseLessons.findIndex((l) => l._id === activeLesson._id);
    if (idx >= 0 && idx < courseLessons.length - 1) {
      return courseLessons[idx + 1]._id;
    }
    return null;
  }, [activeLesson, lessonsByCourse]);

  const targetLanguage = useMemo(() => {
    const activeCourse = courses.find((c) => c._id === activeLesson?.courseId);
    return (
      activeCourse?.targetLanguage ||
      courses[0]?.targetLanguage ||
      session?.user.targetLanguage ||
      'en'
    );
  }, [courses, activeLesson?.courseId, session?.user.targetLanguage]);

  const handleAuthenticated = (nextSession: AuthSession) => {
    setSession(nextSession);
    setTab(nextSession.user.role === 'admin' ? 'admin' : 'curriculum');
    try {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(nextSession));
    } catch {
      // Ignore storage error
    }
  };

  const handleSignOut = () => {
    setSession(null);
    setCourses([]);
    setLessonsByCourse({});
    setActiveLesson(null);
    setDueCards([]);
    setSummary(null);
    setTab('curriculum');
    try {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // Ignore storage error
    }
  };

  const handleSaveOnboarding = async (payload: {
    targetLanguage: string;
    level: CefrLevel;
    dailyGoalMinutes: number;
  }) => {
    if (!session) return;
    const updatedUser = await api.completeOnboarding(session.accessToken, payload);
    const updatedSession: AuthSession = {
      ...session,
      user: { ...session.user, ...updatedUser, onboardingCompleted: true },
    };
    setSession(updatedSession);
    try {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(updatedSession));
    } catch {
      // Ignore storage error
    }
    const refreshed = await api.getProgressSummary(session.accessToken);
    setSummary(refreshed);
  };

  const handleSelectLesson = async (lessonId: string) => {
    setLoadError(null);
    try {
      const detail = await api.getLessonDetail(lessonId);
      setActiveLesson(detail);
      setTab('lesson');
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Failed to load lesson');
    }
  };

  const handlePracticeSpeech = (phrase: string) => {
    setRoleplayInitialPhrase(phrase);
    setTab('roleplay');
  };

  const handleEnrollVocab = async (vocabId: string) => {
    if (!session) return;
    await api.enrollSrsCard(session.accessToken, vocabId);
    const updatedCards = await api.getDueCards(session.accessToken);
    setDueCards(updatedCards);
  };

  const handleRefreshCards = async () => {
    if (!session) return;
    const updatedCards = await api.getDueCards(session.accessToken);
    setDueCards(updatedCards);
  };

  const handleRefreshSummary = async () => {
    if (!session) return;
    const refreshed = await api.getProgressSummary(session.accessToken);
    setSummary(refreshed);
  };

  const handleCompleteLesson = async (payload: {
    lessonId: string;
    totalQuestions: number;
    correctAnswers: number;
    durationSeconds: number;
  }): Promise<LessonAttemptResponse> => {
    if (!session) {
      throw new Error('Not authenticated');
    }
    const res = await api.recordAttempt(session.accessToken, payload);
    const [refreshedSummary, refreshedDue] = await Promise.all([
      api.getProgressSummary(session.accessToken),
      api.getDueCards(session.accessToken),
    ]);
    setSummary(refreshedSummary);
    setDueCards(refreshedDue);
    return res;
  };

  const handleRateCard = async (cardId: string, quality: number) => {
    if (!session) return;
    await api.reviewSrsCard(session.accessToken, cardId, quality);
    const [updatedDue, refreshedSummary] = await Promise.all([
      api.getDueCards(session.accessToken),
      api.getProgressSummary(session.accessToken),
    ]);
    setDueCards(updatedDue);
    setSummary(refreshedSummary);
  };

  const handleAnalyzeAudio = async (
    targetText: string,
    audioBase64: string,
    mimeType: string,
    languageOverride?: string,
  ): Promise<SpeechEvaluation> => {
    if (!session) {
      throw new Error('Not authenticated');
    }
    return api.analyzeRecordedAudio(session.accessToken, {
      targetText,
      audioBase64,
      mimeType,
      language: languageOverride || targetLanguage,
      feedbackLanguage: locale,
    });
  };

  if (!session) {
    return <AuthView locale={locale} onAuthenticated={handleAuthenticated} />;
  }

  const isAdmin = session.user.role === 'admin';
  const needsOnboarding =
    !isAdmin && session.user.onboardingCompleted === false;

  const navItems: Array<{
    key: TabKey;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }> = [
    ...(isAdmin
      ? [
          {
            key: 'admin' as const,
            label: locale === 'vi' ? 'Quản trị (Admin)' : 'Admin Console',
            icon: <ShieldCheck className="h-4 w-4" />,
          },
        ]
      : []),
    {
      key: 'curriculum',
      label: tr(locale, 'navCurriculum'),
      icon: <BookOpen className="h-4 w-4" />,
    },
    {
      key: 'lesson',
      label: tr(locale, 'navLesson'),
      icon: <GraduationCap className="h-4 w-4" />,
    },
    {
      key: 'srs',
      label: tr(locale, 'navSrs'),
      icon: <Layers className="h-4 w-4" />,
      badge: dueCards.length,
    },
    {
      key: 'dictionary',
      label: tr(locale, 'navDictionary'),
      icon: <BookA className="h-4 w-4" />,
    },
    {
      key: 'roleplay',
      label: tr(locale, 'navRoleplay'),
      icon: <MessagesSquare className="h-4 w-4" />,
    },
    {
      key: 'profile',
      label: tr(locale, 'navProfile'),
      icon: <User className="h-4 w-4" />,
    },
  ];

  const safeSummary: ProgressSummary = summary ?? {
    xp: 0,
    streakCount: 0,
    dailyGoalMinutes: session.user.dailyGoalMinutes ?? 15,
    todayDurationMinutes: 0,
    todayAttemptsCount: 0,
    totalAttempts: 0,
    completedLessonsCount: 0,
    passedLessonIds: [],
    averageScore: 0,
    recentAttempts: [],
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="sticky top-0 z-10 bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-xl text-white ${
                isAdmin ? 'bg-indigo-600' : 'bg-blue-600'
              }`}
            >
              {isAdmin ? (
                <ShieldCheck className="h-5 w-5" />
              ) : (
                <BookOpen className="h-5 w-5" />
              )}
            </div>
            <span className="font-bold text-slate-900">
              {tr(locale, 'brand')}
            </span>
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                isAdmin
                  ? 'bg-indigo-100 text-indigo-700'
                  : 'bg-blue-100 text-blue-700'
              }`}
            >
              {isAdmin ? 'ADMIN' : 'USER'}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-3 text-sm font-semibold">
              <span className="inline-flex items-center gap-1 text-orange-600">
                <Flame className="h-4 w-4" />
                {safeSummary.streakCount}
              </span>
              <span className="inline-flex items-center gap-1 text-blue-600">
                <Star className="h-4 w-4" />
                {safeSummary.xp} XP
              </span>
            </div>

            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition"
            >
              <LogOut className="h-3.5 w-3.5" />
              {tr(locale, 'signOut')}
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl w-full mx-auto px-4 py-6 flex-1 grid grid-cols-1 md:grid-cols-[220px_1fr] gap-6">
        <nav className="flex md:flex-col gap-1.5 overflow-x-auto pb-1 md:pb-0">
          {navItems.map((item) => {
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={`flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold whitespace-nowrap transition ${
                  active
                    ? item.key === 'admin'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-blue-600 text-white shadow-sm'
                    : 'bg-white md:bg-transparent text-slate-600 hover:bg-white hover:text-slate-900 border md:border-0 border-slate-200'
                }`}
              >
                <span className="inline-flex items-center gap-2.5">
                  {item.icon}
                  {item.label}
                </span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-blue-100 text-blue-700'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <main className="space-y-4">
          {loadError && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-4 flex items-center justify-between gap-3">
              <p className="text-sm text-red-700">{loadError}</p>
              <button
                type="button"
                onClick={() => void hydrateData(session)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                {tr(locale, 'retry')}
              </button>
            </div>
          )}

          {needsOnboarding && (
            <OnboardingView
              locale={locale}
              initialTargetLanguage={session.user.targetLanguage}
              initialLevel={session.user.level}
              initialDailyGoal={session.user.dailyGoalMinutes}
              onSave={handleSaveOnboarding}
            />
          )}

          {loading ? (
            <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center text-sm text-slate-500">
              {tr(locale, 'loading')}
            </div>
          ) : (
            <>
              {tab === 'admin' && isAdmin && (
                <AdminDashboardView
                  locale={locale}
                  token={session.accessToken}
                  courses={courses}
                  lessonsByCourse={lessonsByCourse}
                  initialSubTab={adminInitialSubTab}
                  onRefreshCurriculum={() => hydrateData(session)}
                  onPreviewLesson={(id) => void handleSelectLesson(id)}
                />
              )}
              {tab === 'curriculum' && (
                <CurriculumView
                  locale={locale}
                  isAdmin={isAdmin}
                  courses={courses}
                  lessonsByCourse={lessonsByCourse}
                  passedLessonIds={safeSummary.passedLessonIds ?? []}
                  dueSrsCount={dueCards.length}
                  onSelectLesson={(id) => void handleSelectLesson(id)}
                  onOpenSrs={() => setTab('srs')}
                  onOpenSpeech={() => setTab('roleplay')}
                />
              )}
              {tab === 'lesson' && (
                <LessonPlayerView
                  locale={locale}
                  targetLanguage={targetLanguage}
                  lesson={activeLesson}
                  nextLessonId={nextLessonId}
                  onEnrollVocab={handleEnrollVocab}
                  onCompleteLesson={handleCompleteLesson}
                  onPracticeSpeech={handlePracticeSpeech}
                  onGoToLesson={(id) => void handleSelectLesson(id)}
                  onGoToCurriculum={() => setTab('curriculum')}
                  onGoToSrs={() => setTab('srs')}
                />
              )}
              {tab === 'srs' && (
                <SrsReviewView
                  locale={locale}
                  targetLanguage={targetLanguage}
                  cards={dueCards}
                  onRateCard={handleRateCard}
                  onRefreshCards={handleRefreshCards}
                  onPracticeSpeech={handlePracticeSpeech}
                  onGoToCurriculum={() => setTab('curriculum')}
                />
              )}
              {tab === 'dictionary' && (
                <DictionaryView
                  locale={locale}
                  token={session.accessToken}
                  isAdmin={isAdmin}
                  onWordSavedToSrs={handleRefreshCards}
                  onPracticeSpeech={handlePracticeSpeech}
                  onOpenAdminDictionary={() => {
                    setAdminInitialSubTab('dictionary');
                    setTab('admin');
                  }}
                />
              )}
              {tab === 'roleplay' && (
                <RoleplayStudioView
                  locale={locale}
                  token={session.accessToken}
                  initialPracticePhrase={roleplayInitialPhrase}
                  onAnalyzeAudio={handleAnalyzeAudio}
                  onWordSavedToSrs={handleRefreshCards}
                  onXpUpdated={handleRefreshSummary}
                />
              )}
              {tab === 'profile' && (
                <ProfileView
                  locale={locale}
                  user={session.user}
                  summary={safeSummary}
                  lessonsById={lessonsById}
                  onToggleLocale={() =>
                    setLocale((prev) => (prev === 'vi' ? 'en' : 'vi'))
                  }
                  onUpdateGoals={handleSaveOnboarding}
                  onSelectLesson={(id) => void handleSelectLesson(id)}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
