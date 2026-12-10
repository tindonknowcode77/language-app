import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  AuthSession,
  clearSession,
  loadSavedSession,
  loginWithEmail,
  registerAccount,
} from './features/auth';
import {
  CourseItem,
  LessonItem,
  loadCurriculum,
  loadLessonDetail,
} from './features/curriculum';
import {
  evaluateLessonAnswers,
  LessonSessionResult,
  submitLessonAttempt,
} from './features/lesson-player';
import {
  loadPreferredLocale,
  loadProfileStats,
  savePreferredLocale,
  UserProfileStats,
} from './features/profile';
import {
  Flashcard,
  getDueFlashcards,
  loadSrsDeck,
  reviewFlashcard,
} from './features/srs-review';
import { Sm2Quality } from './core/srs/sm2';
import { Button } from './shared/components/Button';
import { Locale, setLocale, t } from './shared/i18n';
import { colors, radii, spacing } from './shared/theme/colors';

type ActiveTab = 'curriculum' | 'lesson' | 'srs' | 'profile';

export default function App() {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('curriculum');
  const [locale, setLocaleState] = useState<Locale>('vi');

  // Auth form state
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  // Domain state (populated exclusively from backend API / synced cache)
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [activeLesson, setActiveLesson] = useState<LessonItem | null>(null);
  const [lessonStartedAt, setLessonStartedAt] = useState<number>(Date.now());
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [lessonResult, setLessonResult] = useState<LessonSessionResult | null>(null);

  const [deck, setDeck] = useState<Flashcard[]>([]);
  const [showSrsAnswer, setShowSrsAnswer] = useState(false);
  const [profile, setProfile] = useState<UserProfileStats | null>(null);

  const hydrate = useCallback(async (activeSession: AuthSession) => {
    const [loadedCourses, loadedDeck, loadedProfile] = await Promise.all([
      loadCurriculum(),
      loadSrsDeck(activeSession.accessToken),
      loadProfileStats(activeSession.accessToken, activeSession.user),
    ]);

    setCourses(loadedCourses);
    setDeck(loadedDeck);
    setProfile(loadedProfile);
    setLocale(loadedProfile.locale);
    setLocaleState(loadedProfile.locale);

    const firstLesson = loadedCourses[0]?.lessons[0];
    if (firstLesson) {
      const detail = await loadLessonDetail(firstLesson._id).catch(() => firstLesson);
      setActiveLesson(detail);
    }
  }, []);

  useEffect(() => {
    void (async () => {
      const [savedLocale, savedSession] = await Promise.all([
        loadPreferredLocale(),
        loadSavedSession(),
      ]);
      setLocale(savedLocale);
      setLocaleState(savedLocale);
      if (savedSession) {
        setSession(savedSession);
        await hydrate(savedSession);
      }
    })();
  }, [hydrate]);

  const dueCards = useMemo(() => getDueFlashcards(deck), [deck]);
  const currentCard = dueCards[0] ?? null;

  const handleAuthSubmit = async () => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      const nextSession =
        authMode === 'login'
          ? await loginWithEmail(email, password)
          : await registerAccount({ email, password, displayName });
      setSession(nextSession);
      await hydrate(nextSession);
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Authentication failed');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await clearSession();
    setSession(null);
    setCourses([]);
    setActiveLesson(null);
    setDeck([]);
    setProfile(null);
  };

  const handleStartLesson = async (lesson: LessonItem) => {
    const detail = await loadLessonDetail(lesson._id).catch(() => lesson);
    setActiveLesson(detail);
    setAnswers({});
    setLessonResult(null);
    setLessonStartedAt(Date.now());
    setActiveTab('lesson');
  };

  const handleFinishLesson = async () => {
    if (!activeLesson || !session) return;
    const evaluated = evaluateLessonAnswers(activeLesson, answers, lessonStartedAt);
    const result = await submitLessonAttempt(evaluated, session.accessToken);
    setLessonResult(result);
    const refreshedProfile = await loadProfileStats(
      session.accessToken,
      session.user,
    );
    setProfile(refreshedProfile);
  };

  const handleRateCard = async (quality: Sm2Quality) => {
    if (!currentCard || !session) return;
    const nextDeck = await reviewFlashcard(
      deck,
      currentCard.id,
      quality,
      session.accessToken,
    );
    setDeck(nextDeck);
    setShowSrsAnswer(false);
  };

  const handleToggleLocale = async () => {
    const nextLocale: Locale = locale === 'vi' ? 'en' : 'vi';
    setLocale(nextLocale);
    setLocaleState(nextLocale);
    await savePreferredLocale(nextLocale);
    setProfile((prev) => (prev ? { ...prev, locale: nextLocale } : prev));
  };

  if (!session) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.authCard}>
          <Text style={styles.title}>{t('app.title', undefined, locale)}</Text>
          <Text style={styles.subtitle}>{t('auth.welcome', undefined, locale)}</Text>

          {authMode === 'register' && (
            <TextInput
              value={displayName}
              onChangeText={setDisplayName}
              placeholder={t('auth.displayName', undefined, locale)}
              style={styles.input}
            />
          )}
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder={t('auth.email', undefined, locale)}
            autoCapitalize="none"
            keyboardType="email-address"
            style={styles.input}
          />
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder={t('auth.password', undefined, locale)}
            secureTextEntry
            style={styles.input}
          />

          {authError ? <Text style={styles.errorText}>{authError}</Text> : null}

          <Button
            title={
              authMode === 'login'
                ? t('auth.signIn', undefined, locale)
                : t('auth.register', undefined, locale)
            }
            loading={authLoading}
            onPress={() => void handleAuthSubmit()}
            style={styles.buttonSpacer}
          />
          <Button
            title={
              authMode === 'login'
                ? t('auth.register', undefined, locale)
                : t('auth.signIn', undefined, locale)
            }
            variant="outline"
            onPress={() =>
              setAuthMode((prev) => (prev === 'login' ? 'register' : 'login'))
            }
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t('app.title', undefined, locale)}</Text>
        <Text style={styles.headerMeta}>
          🔥 {profile?.streakCount ?? 0} · ⭐ {profile?.xp ?? 0} XP
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {activeTab === 'curriculum' && (
          <View>
            <Text style={styles.sectionTitle}>
              {t('curriculum.courses', undefined, locale)}
            </Text>
            {courses.map((course) => (
              <View key={course._id} style={styles.card}>
                <Text style={styles.cardBadge}>{course.level}</Text>
                <Text style={styles.cardTitle}>{course.title}</Text>
                <Text style={styles.cardDesc}>{course.description}</Text>

                {course.lessons.map((lesson) => (
                  <View key={lesson._id} style={styles.lessonRow}>
                    <View style={styles.lessonInfo}>
                      <Text style={styles.lessonTitle}>{lesson.title}</Text>
                      <Text style={styles.lessonMeta}>
                        {t(
                          'curriculum.minutes',
                          { count: lesson.estimatedMinutes },
                          locale,
                        )}
                      </Text>
                    </View>
                    <Button
                      title={t('curriculum.startLesson', undefined, locale)}
                      onPress={() => void handleStartLesson(lesson)}
                    />
                  </View>
                ))}
              </View>
            ))}
          </View>
        )}

        {activeTab === 'lesson' && activeLesson && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{activeLesson.title}</Text>
            <Text style={styles.cardDesc}>{activeLesson.summary}</Text>

            {(activeLesson.vocab ?? []).map((item) => (
              <View key={item._id} style={styles.vocabBox}>
                <Text style={styles.vocabTerm}>
                  {item.term} <Text style={styles.phonetic}>{item.phonetic}</Text>
                </Text>
                <Text style={styles.vocabTranslation}>{item.translation}</Text>
                <Text style={styles.vocabExample}>{item.exampleSentence}</Text>
              </View>
            ))}

            {activeLesson.exercises.map((exercise) => (
              <View key={exercise.id} style={styles.exerciseBox}>
                <Text style={styles.exercisePrompt}>{exercise.prompt}</Text>
                {exercise.options.map((option) => {
                  const selected = answers[exercise.id] === option;
                  return (
                    <TouchableOpacity
                      key={option}
                      onPress={() =>
                        setAnswers((prev) => ({ ...prev, [exercise.id]: option }))
                      }
                      style={[
                        styles.optionButton,
                        selected ? styles.optionButtonSelected : null,
                      ]}
                    >
                      <Text
                        style={[
                          styles.optionText,
                          selected ? styles.optionTextSelected : null,
                        ]}
                      >
                        {option}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            ))}

            {lessonResult ? (
              <View style={styles.resultBanner}>
                <Text style={styles.resultText}>
                  {t('lesson.completed', { score: lessonResult.score }, locale)} (+
                  {lessonResult.xpEarned} XP)
                </Text>
              </View>
            ) : (
              <Button
                title={t('lesson.finish', undefined, locale)}
                variant="secondary"
                onPress={() => void handleFinishLesson()}
              />
            )}
          </View>
        )}

        {activeTab === 'srs' && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>
              {t('srs.dueTitle', { count: dueCards.length }, locale)}
            </Text>

            {currentCard ? (
              <View style={styles.flashcard}>
                <Text style={styles.flashcardTerm}>{currentCard.term}</Text>
                <Text style={styles.phonetic}>{currentCard.phonetic}</Text>

                {showSrsAnswer ? (
                  <View style={styles.srsAnswerBlock}>
                    <Text style={styles.vocabTranslation}>
                      {currentCard.translation}
                    </Text>
                    <Text style={styles.vocabExample}>
                      {currentCard.exampleSentence}
                    </Text>

                    <View style={styles.ratingRow}>
                      <Button
                        title={t('srs.again', undefined, locale)}
                        variant="danger"
                        onPress={() => void handleRateCard(1)}
                        style={styles.ratingBtn}
                      />
                      <Button
                        title={t('srs.hard', undefined, locale)}
                        variant="outline"
                        onPress={() => void handleRateCard(3)}
                        style={styles.ratingBtn}
                      />
                      <Button
                        title={t('srs.good', undefined, locale)}
                        variant="primary"
                        onPress={() => void handleRateCard(4)}
                        style={styles.ratingBtn}
                      />
                      <Button
                        title={t('srs.easy', undefined, locale)}
                        variant="secondary"
                        onPress={() => void handleRateCard(5)}
                        style={styles.ratingBtn}
                      />
                    </View>
                  </View>
                ) : (
                  <Button
                    title={t('srs.showAnswer', undefined, locale)}
                    onPress={() => setShowSrsAnswer(true)}
                    style={styles.buttonSpacer}
                  />
                )}
              </View>
            ) : (
              <Text style={styles.cardDesc}>
                {t('srs.empty', undefined, locale)}
              </Text>
            )}
          </View>
        )}

        {activeTab === 'profile' && profile && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{profile.displayName}</Text>
            <Text style={styles.cardDesc}>{profile.email}</Text>

            <View style={styles.statsGrid}>
              <View style={styles.statBox}>
                <Text style={styles.statValue}>{profile.streakCount}</Text>
                <Text style={styles.statLabel}>
                  {t('profile.streak', undefined, locale)}
                </Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statValue}>{profile.xp}</Text>
                <Text style={styles.statLabel}>
                  {t('profile.xp', undefined, locale)}
                </Text>
              </View>
            </View>

            <Button
              title={`${t('profile.language', undefined, locale)}: ${locale.toUpperCase()}`}
              variant="outline"
              onPress={() => void handleToggleLocale()}
              style={styles.buttonSpacer}
            />
            <Button
              title={t('auth.signOut', undefined, locale)}
              variant="danger"
              onPress={() => void handleSignOut()}
            />
          </View>
        )}
      </ScrollView>

      <View style={styles.tabBar}>
        {(
          [
            ['curriculum', 'tabs.curriculum'],
            ['lesson', 'tabs.lesson'],
            ['srs', 'tabs.srs'],
            ['profile', 'tabs.profile'],
          ] as const
        ).map(([tabKey, labelKey]) => {
          const isActive = activeTab === tabKey;
          return (
            <TouchableOpacity
              key={tabKey}
              onPress={() => setActiveTab(tabKey)}
              style={styles.tabItem}
            >
              <Text
                style={[
                  styles.tabText,
                  isActive ? styles.tabTextActive : null,
                ]}
              >
                {t(labelKey, undefined, locale)}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  headerMeta: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  content: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
  authCard: {
    margin: spacing.lg,
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: 15,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 4,
    marginBottom: spacing.md,
    backgroundColor: colors.surface,
    color: colors.textPrimary,
  },
  errorText: {
    color: colors.danger,
    marginBottom: spacing.md,
  },
  buttonSpacer: {
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  cardBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primaryLight,
    color: colors.primaryDark,
    fontWeight: '700',
    fontSize: 12,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radii.full,
    marginBottom: spacing.xs,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  cardDesc: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  lessonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.sm,
    marginTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  lessonInfo: {
    flex: 1,
    paddingRight: spacing.sm,
  },
  lessonTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  lessonMeta: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  vocabBox: {
    backgroundColor: colors.surfaceMuted,
    padding: spacing.md,
    borderRadius: radii.md,
    marginBottom: spacing.sm,
  },
  vocabTerm: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  phonetic: {
    fontSize: 13,
    color: colors.textMuted,
    fontWeight: '400',
  },
  vocabTranslation: {
    fontSize: 15,
    color: colors.primaryDark,
    marginTop: spacing.xs,
    fontWeight: '600',
  },
  vocabExample: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  exerciseBox: {
    marginTop: spacing.md,
    marginBottom: spacing.md,
  },
  exercisePrompt: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  optionButton: {
    padding: spacing.sm + 4,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.xs + 2,
  },
  optionButtonSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  optionText: {
    fontSize: 14,
    color: colors.textPrimary,
  },
  optionTextSelected: {
    color: colors.primaryDark,
    fontWeight: '600',
  },
  resultBanner: {
    backgroundColor: colors.secondaryLight,
    padding: spacing.md,
    borderRadius: radii.md,
    marginTop: spacing.sm,
  },
  resultText: {
    color: colors.textPrimary,
    fontWeight: '700',
    textAlign: 'center',
  },
  flashcard: {
    paddingVertical: spacing.lg,
    alignItems: 'center',
  },
  flashcardTerm: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  srsAnswerBlock: {
    marginTop: spacing.md,
    width: '100%',
    alignItems: 'center',
  },
  ratingRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: spacing.md,
    justifyContent: 'center',
  },
  ratingBtn: {
    minWidth: 72,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  statBox: {
    flex: 1,
    backgroundColor: colors.surfaceMuted,
    padding: spacing.md,
    borderRadius: radii.md,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.primary,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingVertical: spacing.sm,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textMuted,
  },
  tabTextActive: {
    color: colors.primary,
  },
});
