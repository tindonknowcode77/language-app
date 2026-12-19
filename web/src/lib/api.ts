import type {
  AuthSession,
  AuthUser,
  CallSummaryReport,
  CefrLevel,
  CompleteDrillResponse,
  Course,
  DictionaryEntry,
  DictionaryLookupResult,
  DictionarySearchResponse,
  DictionaryStats,
  DictionarySyncStatus,
  FetchYoutubeVideoResponse,
  GoogleAuthConfig,
  Lesson,
  LessonAttemptResponse,
  LessonDetail,
  LessonExercise,
  ManagedUser,
  PatternCategory,
  PatternPracticeResult,
  ProgressSummary,
  QuickWordLookupResult,
  ReflexEvaluateResponse,
  RoleplayCategory,
  RoleplayLanguage,
  RoleplayPersonality,
  RoleplayScenario,
  RoleplayScenariosResponse,
  RoleplayTurnResponse,
  SavedLiveSession,
  SavedLiveSessionMessage,
  SentencePatternItem,
  SentencePatternsResponse,
  SpeechEvaluation,
  SrsContextQuestion,
  SrsDeckResponse,
  SrsDueCard,
  TranscribeMediaAudioResponse,
  UserRole,
  VideoLineExplanation,
  VideoTranslationStyle,
} from './types';

const DEFAULT_PROD_API_URL = 'https://language-app-qb9g.onrender.com/api';

function normalizeSingleApiUrl(raw: string): string {
  const cleaned = raw.trim().replace(/\/+$/, '');
  if (!cleaned) return '';
  return cleaned.endsWith('/api') ? cleaned : `${cleaned}/api`;
}

export function getApiBaseUrl(): string {
  const rawEnv = process.env.NEXT_PUBLIC_API_URL?.trim() || '';
  const candidates = rawEnv
    .split(',')
    .map((part) => normalizeSingleApiUrl(part))
    .filter(Boolean);

  const isLocalUrl = (u: string) =>
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(u);

  const isBrowserProd =
    typeof window !== 'undefined' &&
    window.location.hostname !== 'localhost' &&
    window.location.hostname !== '127.0.0.1';

  if (isBrowserProd) {
    const prodCandidate = candidates.find((u) => !isLocalUrl(u));
    return prodCandidate || DEFAULT_PROD_API_URL;
  }

  return candidates[0] || 'http://localhost:3000/api';
}

interface ApiEnvelope<T> {
  success?: boolean;
  data?: T;
  message?: string | string[];
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string,
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    ...options,
    headers,
  });

  const payload = (await response.json().catch(() => ({}))) as ApiEnvelope<T> & T;

  if (!response.ok) {
    const rawMsg = payload.message;
    const message = Array.isArray(rawMsg)
      ? rawMsg.join(', ')
      : rawMsg || `Request failed (${response.status})`;
    throw new Error(message);
  }

  return (payload.data !== undefined ? payload.data : payload) as T;
}

const GET_CACHE_TTL_MS = 5 * 60 * 1000;
const getCache = new Map<string, { value: unknown; expiresAt: number }>();
const inflightGets = new Map<string, Promise<unknown>>();

async function cachedGet<T>(
  path: string,
  ttlMs = GET_CACHE_TTL_MS,
): Promise<T> {
  const now = Date.now();
  const hit = getCache.get(path);
  if (hit && hit.expiresAt > now) {
    return hit.value as T;
  }

  const inflight = inflightGets.get(path);
  if (inflight) {
    return inflight as Promise<T>;
  }

  const promise = request<T>(path)
    .then((val) => {
      getCache.set(path, { value: val, expiresAt: Date.now() + ttlMs });
      return val;
    })
    .finally(() => {
      inflightGets.delete(path);
    });

  inflightGets.set(path, promise);
  return promise;
}

export const api = {
  getGoogleConfig(): Promise<GoogleAuthConfig> {
    return cachedGet<GoogleAuthConfig>('/auth/google/config', 10 * 60 * 1000);
  },

  warmUpBackend(): void {
    if (typeof window === 'undefined') return;
    fetch(`${getApiBaseUrl()}/health`, {
      method: 'GET',
      keepalive: true,
    }).catch(() => {});
  },

  login(email: string, password: string): Promise<AuthSession> {
    return request<AuthSession>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  register(payload: {
    email: string;
    password: string;
    displayName: string;
  }): Promise<AuthSession> {
    return request<AuthSession>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  loginAdmin(email: string, password: string): Promise<AuthSession> {
    return request<AuthSession>('/auth/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  registerAdmin(payload: {
    email: string;
    password: string;
    displayName: string;
    adminSetupKey: string;
  }): Promise<AuthSession> {
    return request<AuthSession>('/auth/admin/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  loginWithGoogle(idToken: string, loginAs?: UserRole): Promise<AuthSession> {
    return request<AuthSession>('/auth/google', {
      method: 'POST',
      body: JSON.stringify(loginAs ? { idToken, loginAs } : { idToken }),
    });
  },

  getMe(token: string): Promise<AuthUser> {
    return request<AuthUser>('/auth/me', {}, token);
  },

  completeOnboarding(
    token: string,
    body: {
      targetLanguage: string;
      level: CefrLevel;
      dailyGoalMinutes: number;
    },
  ): Promise<AuthUser> {
    return request<AuthUser>(
      '/users/me/onboarding',
      { method: 'PATCH', body: JSON.stringify(body) },
      token,
    );
  },

  listUsers(token: string): Promise<ManagedUser[]> {
    return request<ManagedUser[]>('/users', {}, token);
  },

  updateUserRole(
    token: string,
    userId: string,
    role: UserRole,
  ): Promise<ManagedUser> {
    return request<ManagedUser>(
      `/users/${userId}/role`,
      {
        method: 'PATCH',
        body: JSON.stringify({ role }),
      },
      token,
    );
  },

  getCourses(): Promise<Course[]> {
    return request<Course[]>('/curriculum/courses');
  },

  getAdminCourses(token: string): Promise<Course[]> {
    return request<Course[]>('/curriculum/admin/courses', {}, token);
  },

  dictionaryLookup(
    token: string,
    term: string,
  ): Promise<DictionaryLookupResult> {
    return request<DictionaryLookupResult>(
      `/curriculum/admin/dictionary-lookup?term=${encodeURIComponent(term)}`,
      {},
      token,
    );
  },

  createCourse(
    token: string,
    body: {
      title: string;
      description: string;
      sourceLanguage: string;
      targetLanguage: string;
      level: string;
      isPublished?: boolean;
    },
  ): Promise<Course> {
    return request<Course>(
      '/curriculum/courses',
      { method: 'POST', body: JSON.stringify(body) },
      token,
    );
  },

  updateCourse(
    token: string,
    courseId: string,
    body: Partial<Course>,
  ): Promise<Course> {
    return request<Course>(
      `/curriculum/courses/${courseId}`,
      { method: 'PATCH', body: JSON.stringify(body) },
      token,
    );
  },

  deleteCourse(token: string, courseId: string): Promise<unknown> {
    return request(
      `/curriculum/courses/${courseId}`,
      { method: 'DELETE' },
      token,
    );
  },

  getCourseLessons(
    courseId: string,
  ): Promise<{ course: Course; lessons: Lesson[] }> {
    return request<{ course: Course; lessons: Lesson[] }>(
      `/curriculum/courses/${courseId}/lessons`,
    );
  },

  createLesson(
    token: string,
    courseId: string,
    body: {
      title: string;
      summary: string;
      estimatedMinutes: number;
      exercises?: LessonExercise[];
    },
  ): Promise<Lesson> {
    return request<Lesson>(
      `/curriculum/courses/${courseId}/lessons`,
      { method: 'POST', body: JSON.stringify(body) },
      token,
    );
  },

  deleteLesson(token: string, lessonId: string): Promise<unknown> {
    return request(
      `/curriculum/lessons/${lessonId}`,
      { method: 'DELETE' },
      token,
    );
  },

  addExercise(
    token: string,
    lessonId: string,
    body: Omit<LessonExercise, 'id'>,
  ): Promise<Lesson> {
    return request<Lesson>(
      `/curriculum/lessons/${lessonId}/exercises`,
      { method: 'POST', body: JSON.stringify(body) },
      token,
    );
  },

  deleteExercise(
    token: string,
    lessonId: string,
    exerciseId: string,
  ): Promise<Lesson> {
    return request<Lesson>(
      `/curriculum/lessons/${lessonId}/exercises/${exerciseId}`,
      { method: 'DELETE' },
      token,
    );
  },

  generateLessonWithAi(
    token: string,
    courseId: string,
    body: {
      topic: string;
      level?: string;
      vocabCount?: number;
      exerciseCount?: number;
    },
  ): Promise<{ lesson: Lesson; vocabCount: number; exerciseCount: number }> {
    return request(
      `/curriculum/admin/courses/${courseId}/generate-lesson`,
      { method: 'POST', body: JSON.stringify(body) },
      token,
    );
  },

  getLessonDetail(lessonId: string): Promise<LessonDetail> {
    return request<LessonDetail>(`/curriculum/lessons/${lessonId}`);
  },

  createVocab(
    token: string,
    lessonId: string,
    body: {
      term: string;
      phonetic: string;
      translation: string;
      partOfSpeech?: string;
      audioUrl?: string;
      exampleSentence: string;
      exampleTranslation: string;
    },
  ): Promise<unknown> {
    return request(
      `/curriculum/lessons/${lessonId}/vocab`,
      { method: 'POST', body: JSON.stringify(body) },
      token,
    );
  },

  bulkImportVocab(
    token: string,
    lessonId: string,
    body: {
      items: Array<{
        term: string;
        translation: string;
        phonetic?: string;
        partOfSpeech?: string;
        audioUrl?: string;
        exampleSentence?: string;
        exampleTranslation?: string;
      }>;
      autoEnrichAudio?: boolean;
    },
  ): Promise<{ importedCount: number }> {
    return request(
      `/curriculum/lessons/${lessonId}/vocab/bulk`,
      { method: 'POST', body: JSON.stringify(body) },
      token,
    );
  },

  deleteVocab(token: string, vocabId: string): Promise<unknown> {
    return request(`/curriculum/vocab/${vocabId}`, { method: 'DELETE' }, token);
  },

  getDueCards(token: string, limit = 50): Promise<SrsDueCard[]> {
    return request<SrsDueCard[]>(`/srs/due?limit=${limit}`, {}, token);
  },

  getAllSrsCards(token: string, limit = 250): Promise<SrsDeckResponse> {
    return request<SrsDeckResponse>(`/srs/cards?limit=${limit}`, {}, token);
  },

  enrollSrsCard(token: string, vocabId: string): Promise<unknown> {
    return request(
      '/srs/enroll',
      {
        method: 'POST',
        body: JSON.stringify({ vocabId }),
      },
      token,
    );
  },

  reviewSrsCard(
    token: string,
    cardId: string,
    quality: number,
    practiceMode = false,
  ): Promise<unknown> {
    return request(
      `/srs/cards/${cardId}/review`,
      {
        method: 'POST',
        body: JSON.stringify({ quality, practiceMode }),
      },
      token,
    );
  },

  resetSrsCard(token: string, cardId: string): Promise<SrsDueCard> {
    return request<SrsDueCard>(
      `/srs/cards/${cardId}/reset`,
      { method: 'POST' },
      token,
    );
  },

  deleteSrsCard(
    token: string,
    cardId: string,
  ): Promise<{ deleted: boolean; cardId: string }> {
    return request<{ deleted: boolean; cardId: string }>(
      `/srs/cards/${cardId}`,
      { method: 'DELETE' },
      token,
    );
  },

  generateSrsContextQuiz(
    token: string,
    body: {
      cards: Array<{
        cardId: string;
        term: string;
        translation: string;
        phonetic?: string;
        exampleSentence?: string;
        language?: 'en' | 'zh' | 'ja';
      }>;
      fresh?: boolean;
    },
  ): Promise<{ questions: SrsContextQuestion[] }> {
    return request<{ questions: SrsContextQuestion[] }>(
      '/srs/context-quiz',
      {
        method: 'POST',
        body: JSON.stringify(body),
      },
      token,
    );
  },

  recordAttempt(
    token: string,
    body: {
      lessonId: string;
      totalQuestions: number;
      correctAnswers: number;
      durationSeconds: number;
    },
  ): Promise<LessonAttemptResponse> {
    return request<LessonAttemptResponse>(
      '/progress/attempts',
      {
        method: 'POST',
        body: JSON.stringify(body),
      },
      token,
    );
  },

  getProgressSummary(token: string): Promise<ProgressSummary> {
    return request<ProgressSummary>('/progress/summary', {}, token);
  },

  evaluateSpeech(
    token: string,
    body: {
      targetText: string;
      spokenText: string;
      language?: string;
      feedbackLanguage?: 'vi' | 'en';
    },
  ): Promise<SpeechEvaluation> {
    return request<SpeechEvaluation>(
      '/ai-speech/evaluate',
      {
        method: 'POST',
        body: JSON.stringify(body),
      },
      token,
    );
  },

  analyzeRecordedAudio(
    token: string,
    body: {
      targetText: string;
      audioBase64: string;
      mimeType: string;
      language?: string;
      feedbackLanguage?: 'vi' | 'en';
    },
  ): Promise<SpeechEvaluation> {
    return request<SpeechEvaluation>(
      '/ai-speech/analyze-audio',
      {
        method: 'POST',
        body: JSON.stringify(body),
      },
      token,
    );
  },

  getDictionaryStats(): Promise<DictionaryStats> {
    return cachedGet<DictionaryStats>('/dictionary/stats');
  },

  searchDictionary(params: {
    q?: string;
    language?: 'en' | 'zh' | 'ja';
    level?: string;
    letter?: string;
    hasDefinition?: boolean;
    page?: number;
    limit?: number;
  }): Promise<DictionarySearchResponse> {
    const qs = new URLSearchParams();
    if (params.q) qs.set('q', params.q);
    if (params.language) qs.set('language', params.language);
    if (params.level) qs.set('level', params.level);
    if (params.letter) qs.set('letter', params.letter);
    if (params.hasDefinition) qs.set('hasDefinition', 'true');
    if (params.page) qs.set('page', String(params.page));
    if (params.limit) qs.set('limit', String(params.limit));
    return request<DictionarySearchResponse>(
      `/dictionary/search?${qs.toString()}`,
    );
  },

  getRandomDictionaryWords(
    count = 8,
    hasDefinition = true,
    language?: 'en' | 'zh' | 'ja',
    level?: string,
  ): Promise<DictionaryEntry[]> {
    const qs = new URLSearchParams({
      count: String(count),
      hasDefinition: String(hasDefinition),
    });
    if (language) qs.set('language', language);
    if (level) qs.set('level', level);
    return request<DictionaryEntry[]>(`/dictionary/random?${qs.toString()}`);
  },

  getDictionaryWord(
    word: string,
    enrich = true,
    translateVi = true,
    language?: 'en' | 'zh' | 'ja',
  ): Promise<DictionaryEntry> {
    const qs = new URLSearchParams({
      enrich: String(enrich),
      translateVi: String(translateVi),
    });
    if (language) qs.set('language', language);
    return request<DictionaryEntry>(
      `/dictionary/word/${encodeURIComponent(word)}?${qs.toString()}`,
    );
  },

  quickLookupWord(
    token: string,
    body: {
      word: string;
      contextSentence?: string;
      language?: 'en' | 'zh' | 'ja';
    },
  ): Promise<QuickWordLookupResult> {
    return request<QuickWordLookupResult>(
      '/dictionary/quick-lookup',
      {
        method: 'POST',
        body: JSON.stringify(body),
      },
      token,
    );
  },

  retranslateDictionaryWordVi(
    word: string,
    language?: 'en' | 'zh' | 'ja',
    token?: string,
  ): Promise<DictionaryEntry> {
    const suffix = language ? `?language=${language}` : '';
    return request<DictionaryEntry>(
      `/dictionary/word/${encodeURIComponent(word)}/translate-vi${suffix}`,
      { method: 'POST' },
      token,
    );
  },

  addDictionaryWordToSrs(
    token: string,
    word: string,
    language?: 'en' | 'zh' | 'ja',
  ): Promise<{ entry: DictionaryEntry }> {
    const suffix = language ? `?language=${language}` : '';
    return request<{ entry: DictionaryEntry }>(
      `/dictionary/word/${encodeURIComponent(word)}/srs${suffix}`,
      { method: 'POST' },
      token,
    );
  },

  startDictionarySync(
    token: string,
    body: {
      source: 'webster' | 'wordlist' | 'hsk' | 'jlpt' | 'both' | 'all' | 'custom';
      limit?: number;
      customUrl?: string;
    },
  ): Promise<{ started: boolean; status: DictionarySyncStatus }> {
    return request<{ started: boolean; status: DictionarySyncStatus }>(
      '/dictionary/admin/sync',
      {
        method: 'POST',
        body: JSON.stringify(body),
      },
      token,
    );
  },

  getDictionarySyncStatus(token: string): Promise<DictionaryStats> {
    return request<DictionaryStats>('/dictionary/admin/sync-status', {}, token);
  },

  importDictionaryToLesson(
    token: string,
    body: {
      lessonId: string;
      words?: string[];
      language?: 'en' | 'zh' | 'ja';
      level?: string;
      query?: string;
      letter?: string;
      hasDefinitionOnly?: boolean;
      random?: boolean;
      limit?: number;
      autoEnrichAudio?: boolean;
      autoTranslateVi?: boolean;
    },
  ): Promise<{ importedCount: number }> {
    return request<{ importedCount: number }>(
      '/dictionary/admin/import-to-lesson',
      {
        method: 'POST',
        body: JSON.stringify(body),
      },
      token,
    );
  },

  listRoleplayScenarios(params?: {
    language?: RoleplayLanguage;
    category?: RoleplayCategory;
    q?: string;
  }): Promise<RoleplayScenariosResponse> {
    const qs = new URLSearchParams();
    if (params?.language) qs.set('language', params.language);
    if (params?.category) qs.set('category', params.category);
    if (params?.q) qs.set('q', params.q);
    const query = qs.toString();
    return cachedGet<RoleplayScenariosResponse>(
      `/roleplay/scenarios${query ? `?${query}` : ''}`,
    );
  },

  getRoleplayScenario(id: string): Promise<RoleplayScenario> {
    return request<RoleplayScenario>(
      `/roleplay/scenarios/${encodeURIComponent(id)}`,
    );
  },

  generateCustomRoleplayScenario(
    token: string,
    body: {
      topic: string;
      language: RoleplayLanguage;
      level?: string;
      category?: string;
    },
  ): Promise<RoleplayScenario> {
    return request<RoleplayScenario>(
      '/roleplay/custom-scenario',
      {
        method: 'POST',
        body: JSON.stringify(body),
      },
      token,
    );
  },

  sendRoleplayTurn(
    token: string,
    body: {
      scenarioId?: string;
      scenarioTitle: string;
      aiRole: string;
      userRole: string;
      goal: string;
      language: RoleplayLanguage;
      feedbackLanguage?: 'vi' | 'en';
      personality?: RoleplayPersonality;
      directVietnameseCoach?: boolean;
      userText?: string;
      audioBase64?: string;
      mimeType?: string;
      history?: Array<{ role: 'ai' | 'user'; text: string }>;
    },
  ): Promise<RoleplayTurnResponse> {
    return request<RoleplayTurnResponse>(
      '/roleplay/turn',
      {
        method: 'POST',
        body: JSON.stringify(body),
      },
      token,
    );
  },

  evaluateRoleplayReflex(
    token: string,
    body: {
      question: string;
      sampleAnswer?: string;
      language: RoleplayLanguage;
      feedbackLanguage?: 'vi' | 'en';
      personality?: RoleplayPersonality;
      directVietnameseCoach?: boolean;
      userText?: string;
      audioBase64?: string;
      mimeType?: string;
    },
  ): Promise<ReflexEvaluateResponse> {
    return request<ReflexEvaluateResponse>(
      '/roleplay/reflex-evaluate',
      {
        method: 'POST',
        body: JSON.stringify(body),
      },
      token,
    );
  },

  saveRoleplayPhraseToSrs(
    token: string,
    body: {
      phrase: string;
      phonetic?: string;
      translationVi: string;
      usageNoteVi?: string;
      scenarioId?: string;
    },
  ): Promise<{ vocab: unknown; card: unknown }> {
    return request<{ vocab: unknown; card: unknown }>(
      '/roleplay/phrase-to-srs',
      {
        method: 'POST',
        body: JSON.stringify(body),
      },
      token,
    );
  },

  saveRoleplayPhrasesToSrsBulk(
    token: string,
    items: Array<{
      phrase: string;
      phonetic?: string;
      translationVi: string;
      usageNoteVi?: string;
      scenarioId?: string;
    }>,
  ): Promise<{ savedCount: number; phrases: string[] }> {
    return request<{ savedCount: number; phrases: string[] }>(
      '/roleplay/phrases-to-srs/bulk',
      {
        method: 'POST',
        body: JSON.stringify({ items }),
      },
      token,
    );
  },

  generateSessionSummary(
    token: string,
    body: {
      sessionId?: string;
      scenarioTitle?: string;
      language?: 'en' | 'zh' | 'ja';
      feedbackLanguage?: 'vi' | 'en';
      durationSeconds?: number;
      messages: SavedLiveSessionMessage[];
    },
  ): Promise<{ summary: CallSummaryReport; sessionId?: string }> {
    return request<{ summary: CallSummaryReport; sessionId?: string }>(
      '/roleplay/session-summary',
      {
        method: 'POST',
        body: JSON.stringify(body),
      },
      token,
    );
  },

  completeRoleplayDrill(
    token: string,
    body: {
      mode: 'shadowing' | 'reflex' | 'roleplay';
      scenarioId?: string;
    },
  ): Promise<CompleteDrillResponse> {
    return request<CompleteDrillResponse>(
      '/roleplay/complete-drill',
      {
        method: 'POST',
        body: JSON.stringify(body),
      },
      token,
    );
  },

  listLiveSessions(token: string): Promise<SavedLiveSession[]> {
    return request<SavedLiveSession[]>('/roleplay/live-sessions', {}, token);
  },

  saveLiveSession(
    token: string,
    body: {
      title?: string;
      personaId?: string;
      personaName?: string;
      voiceName?: string;
      durationSeconds?: number;
      messages: SavedLiveSessionMessage[];
    },
  ): Promise<{ session: SavedLiveSession; xpEarned: number }> {
    return request<{ session: SavedLiveSession; xpEarned: number }>(
      '/roleplay/live-sessions',
      {
        method: 'POST',
        body: JSON.stringify(body),
      },
      token,
    );
  },

  deleteLiveSession(
    token: string,
    sessionId: string,
  ): Promise<{ deleted: boolean; id: string }> {
    return request<{ deleted: boolean; id: string }>(
      `/roleplay/live-sessions/${encodeURIComponent(sessionId)}`,
      { method: 'DELETE' },
      token,
    );
  },

  fetchYoutubeVideo(
    token: string,
    body: {
      url: string;
      sourceLanguage?: 'auto' | 'en' | 'zh' | 'ja';
      translationStyle?: VideoTranslationStyle;
      preferAiTranslation?: boolean;
    },
  ): Promise<FetchYoutubeVideoResponse> {
    return request<FetchYoutubeVideoResponse>(
      '/video/youtube',
      {
        method: 'POST',
        body: JSON.stringify(body),
      },
      token,
    );
  },

  analyzeUniversalVideoUrl(
    token: string,
    body: {
      url: string;
      sourceLanguage?: 'auto' | 'en' | 'zh' | 'ja';
      translationStyle?: VideoTranslationStyle;
      preferAiTranslation?: boolean;
    },
  ): Promise<FetchYoutubeVideoResponse> {
    return request<FetchYoutubeVideoResponse>(
      '/video/analyze-url',
      {
        method: 'POST',
        body: JSON.stringify(body),
      },
      token,
    );
  },

  transcribeVideoAudio(
    token: string,
    body: {
      audioBase64: string;
      mimeType?: string;
      sourceLanguage?: 'auto' | 'en' | 'zh' | 'ja';
      translationStyle?: VideoTranslationStyle;
      previousContext?: string;
      offsetSeconds?: number;
      mode?: 'full' | 'chunk';
    },
  ): Promise<TranscribeMediaAudioResponse> {
    return request<TranscribeMediaAudioResponse>(
      '/video/transcribe-audio',
      {
        method: 'POST',
        body: JSON.stringify(body),
      },
      token,
    );
  },

  translateVideoSubtitles(
    token: string,
    body: {
      lines: Array<{ index: number; text: string }>;
      sourceLanguage?: 'en' | 'zh' | 'ja';
      targetLanguage?: 'vi' | 'en';
      translationStyle?: VideoTranslationStyle;
      videoTitle?: string;
      previousContext?: string;
    },
  ): Promise<{ translations: Record<number, string>; provider: 'gemini' | 'fallback' }> {
    return request<{
      translations: Record<number, string>;
      provider: 'gemini' | 'fallback';
    }>(
      '/video/translate-batch',
      {
        method: 'POST',
        body: JSON.stringify(body),
      },
      token,
    );
  },

  explainVideoLine(
    token: string,
    body: {
      sentence: string;
      prevSentence?: string;
      nextSentence?: string;
      sourceLanguage?: 'en' | 'zh' | 'ja';
      feedbackLanguage?: 'vi' | 'en';
    },
  ): Promise<VideoLineExplanation> {
    return request<VideoLineExplanation>(
      '/video/explain-line',
      {
        method: 'POST',
        body: JSON.stringify(body),
      },
      token,
    );
  },

  listSentencePatterns(params?: {
    language?: RoleplayLanguage;
    category?: PatternCategory;
    q?: string;
  }): Promise<SentencePatternsResponse> {
    const qs = new URLSearchParams();
    if (params?.language) qs.set('language', params.language);
    if (params?.category) qs.set('category', params.category);
    if (params?.q) qs.set('q', params.q);
    const query = qs.toString();
    return cachedGet<SentencePatternsResponse>(
      `/roleplay/patterns${query ? `?${query}` : ''}`,
    );
  },

  practiceSentencePattern(
    token: string,
    body: {
      pattern: string;
      meaningVi: string;
      applyPromptVi: string;
      language: RoleplayLanguage;
      feedbackLanguage?: 'vi' | 'en';
      userText?: string;
      audioBase64?: string;
      mimeType?: string;
    },
  ): Promise<PatternPracticeResult> {
    return request<PatternPracticeResult>(
      '/roleplay/patterns/practice',
      {
        method: 'POST',
        body: JSON.stringify(body),
      },
      token,
    );
  },

  generateCustomSentencePatterns(
    token: string,
    body: {
      topic: string;
      language: RoleplayLanguage;
      level?: string;
    },
  ): Promise<{ patterns: SentencePatternItem[] }> {
    return request<{ patterns: SentencePatternItem[] }>(
      '/roleplay/patterns/generate',
      {
        method: 'POST',
        body: JSON.stringify(body),
      },
      token,
    );
  },
};
