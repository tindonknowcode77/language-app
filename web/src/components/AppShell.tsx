'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookA,
  Clapperboard,
  Flame,
  Layers,
  LogOut,
  MessagesSquare,
  PhoneCall,
  RefreshCw,
  ShieldCheck,
  Star,
  User,
} from 'lucide-react';
import { AdminDashboardView } from '@/components/AdminDashboardView';
import { AuthView } from '@/components/AuthView';
import { DictionaryView } from '@/components/DictionaryView';
import { LiveVoiceRoleplayPanel } from '@/components/LiveVoiceRoleplayPanel';
import { OnboardingView } from '@/components/OnboardingView';
import { ProfileView } from '@/components/ProfileView';
import { RoleplayStudioView } from '@/components/RoleplayStudioView';
import { SrsReviewView } from '@/components/SrsReviewView';
import { VideoLearnView } from '@/components/VideoLearnView';
import { WordLookupProvider } from '@/components/WordLookupProvider';
import VariableFontHoverNav from '@/components/ui/m-variable-font-hover-1';
import { api } from '@/lib/api';
import { tr } from '@/lib/i18n';
import type {
  AuthSession,
  CefrLevel,
  Course,
  Lesson,
  Locale,
  ProgressSummary,
  SpeechEvaluation,
  SrsDueCard,
} from '@/lib/types';

type TabKey =
  | 'admin'
  | 'porky'
  | 'roleplay'
  | 'video'
  | 'dictionary'
  | 'srs'
  | 'profile';

const SESSION_STORAGE_KEY = 'language_app_web_session';

export function AppShell() {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [locale, setLocale] = useState<Locale>('vi');
  const [tab, setTab] = useState<TabKey>('porky');

  const [courses, setCourses] = useState<Course[]>([]);
  const [lessonsByCourse, setLessonsByCourse] = useState<Record<string, Lesson[]>>(
    {},
  );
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
        setTab(parsed.user.role === 'admin' ? 'admin' : 'porky');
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

  const targetLanguage = useMemo(() => {
    return (
      courses[0]?.targetLanguage ||
      session?.user.targetLanguage ||
      'en'
    );
  }, [courses, session?.user.targetLanguage]);

  const handleAuthenticated = (nextSession: AuthSession) => {
    setSession(nextSession);
    setTab(nextSession.user.role === 'admin' ? 'admin' : 'porky');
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
    setDueCards([]);
    setSummary(null);
    setTab('porky');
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

  const handlePracticeSpeech = (phrase: string) => {
    setRoleplayInitialPhrase(phrase);
    setTab('roleplay');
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
      key: 'porky',
      label: tr(locale, 'navPorky'),
      icon: <PhoneCall className="h-4 w-4" />,
    },
    {
      key: 'roleplay',
      label: tr(locale, 'navRoleplay'),
      icon: <MessagesSquare className="h-4 w-4" />,
    },
    {
      key: 'video',
      label: tr(locale, 'navVideo'),
      icon: <Clapperboard className="h-4 w-4" />,
    },
    {
      key: 'dictionary',
      label: tr(locale, 'navDictionary'),
      icon: <BookA className="h-4 w-4" />,
    },
    {
      key: 'srs',
      label: tr(locale, 'navSrs'),
      icon: <Layers className="h-4 w-4" />,
      badge: dueCards.length,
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
    <WordLookupProvider
      locale={locale}
      token={session.accessToken}
      onWordSavedToSrs={handleRefreshCards}
    >
    <div
      className={`min-h-screen flex flex-col ${
        tab === 'porky' ? 'bg-slate-50/30' : 'bg-slate-50'
      }`}
    >
      <header className="sticky top-0 z-20 bg-white/85 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 min-h-16 py-2 flex items-center justify-between gap-4">
          {/* Brand */}
          <button
            type="button"
            onClick={() => setTab(isAdmin ? 'admin' : 'porky')}
            className="flex items-center gap-2.5 shrink-0 group focus:outline-none"
          >
            <div className="relative h-10 w-10 rounded-full overflow-hidden ring-2 ring-pink-200/90 shadow-sm bg-white transition-transform duration-200 group-hover:scale-105">
              <img
                src="/hungeo-logo.webp"
                alt="Hungeo"
                className="h-full w-full object-cover scale-[1.52]"
              />
            </div>
            {isAdmin && (
              <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold bg-indigo-100 text-indigo-700">
                ADMIN
              </span>
            )}
          </button>

          {/* Center VariableFontHover Animated Navbar (Desktop) */}
          <div className="hidden lg:flex flex-1 justify-center">
            <VariableFontHoverNav
              items={navItems.map((item) => ({
                ...item,
                accentClass:
                  item.key === 'porky'
                    ? 'text-pink-700 bg-pink-50/90'
                    : item.key === 'admin'
                      ? 'text-indigo-700 bg-indigo-50/90'
                      : 'text-slate-950 bg-slate-100/90',
              }))}
              activeKey={tab}
              onSelect={(k) => setTab(k as TabKey)}
            />
          </div>

          {/* Stats & Sign out */}
          <div className="flex items-center gap-3 shrink-0">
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
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{tr(locale, 'signOut')}</span>
            </button>
          </div>
        </div>

        {/* Mobile / Tablet VariableFontHover Navbar Row */}
        <div className="lg:hidden border-t border-slate-100 px-3 py-1.5">
          <VariableFontHoverNav
            className="justify-start sm:justify-center"
            items={navItems.map((item) => ({
              ...item,
              accentClass:
                item.key === 'porky'
                  ? 'text-pink-700 bg-pink-50/90'
                  : item.key === 'admin'
                    ? 'text-indigo-700 bg-indigo-50/90'
                    : 'text-slate-950 bg-slate-100/90',
            }))}
            activeKey={tab}
            onSelect={(k) => setTab(k as TabKey)}
          />
        </div>
      </header>

      <div className="max-w-5xl w-full mx-auto px-4 py-6 flex-1">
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
                  onPreviewLesson={() => setTab('roleplay')}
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
                  onGoToCurriculum={() => setTab('roleplay')}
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
              {tab === 'porky' && (
                <LiveVoiceRoleplayPanel
                  locale={locale}
                  token={session.accessToken}
                  onXpUpdated={handleRefreshSummary}
                  onWordSavedToSrs={handleRefreshCards}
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
              {tab === 'video' && (
                <VideoLearnView
                  locale={locale}
                  token={session.accessToken}
                  onWordSavedToSrs={handleRefreshCards}
                  onPracticeSpeech={handlePracticeSpeech}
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
                  onSelectLesson={() => setTab('roleplay')}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
    </WordLookupProvider>
  );
}
