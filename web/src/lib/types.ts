export type Locale = 'vi' | 'en';
export type UserRole = 'user' | 'admin';
export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export interface AuthUser {
  id: string;
  _id?: string;
  email: string;
  displayName: string;
  role: UserRole;
  authProvider?: 'local' | 'google';
  avatarUrl?: string;
  nativeLanguage?: string;
  targetLanguage?: string;
  level?: CefrLevel;
  onboardingCompleted?: boolean;
  xp?: number;
  streakCount?: number;
  dailyGoalMinutes?: number;
}

export interface AuthSession {
  accessToken: string;
  user: AuthUser;
}

export interface GoogleAuthConfig {
  enabled: boolean;
  clientId: string | null;
}

export interface ManagedUser {
  _id: string;
  email: string;
  displayName: string;
  role: UserRole;
  authProvider?: 'local' | 'google';
  xp: number;
  streakCount: number;
  createdAt?: string;
}

export interface Course {
  _id: string;
  title: string;
  description: string;
  sourceLanguage: string;
  targetLanguage: string;
  level: string;
  order: number;
  isPublished?: boolean;
}

export interface LessonExercise {
  id: string;
  type: 'multiple_choice' | 'listening' | 'speaking' | 'fill_blank';
  prompt: string;
  options?: string[];
  correctAnswer: string;
  audioUrl?: string;
}

export interface Lesson {
  _id: string;
  courseId: string;
  title: string;
  summary: string;
  order: number;
  estimatedMinutes: number;
  exercises: LessonExercise[];
}

export interface Vocab {
  _id: string;
  lessonId: string;
  term: string;
  phonetic: string;
  translation: string;
  partOfSpeech: string;
  exampleSentence: string;
  exampleTranslation: string;
  audioUrl?: string;
  tags?: string[];
}

export interface LessonDetail extends Lesson {
  vocab: Vocab[];
}

export interface SrsDueCard {
  _id: string;
  vocabId: Vocab;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  lapses: number;
  nextReviewAt: string;
  lastReviewedAt?: string | null;
}

export interface SrsDeckResponse {
  cards: SrsDueCard[];
  stats: {
    total: number;
    due: number;
    learning: number;
    mastered: number;
  };
}

export interface SrsContextQuestion {
  cardId: string;
  term: string;
  phonetic: string;
  translation: string;
  language: 'en' | 'zh' | 'ja';
  settingEmoji: string;
  settingLabelVi: string;
  situationVi: string;
  sentenceWithBlank: string;
  fullSentence: string;
  fullSentenceVi: string;
  options: string[];
  correctOption: string;
  usageTipVi: string;
}

export interface ProgressSummary {
  xp: number;
  streakCount: number;
  dailyGoalMinutes: number;
  todayDurationMinutes?: number;
  todayAttemptsCount?: number;
  totalAttempts: number;
  completedLessonsCount: number;
  passedLessonIds?: string[];
  averageScore: number;
  recentAttempts: Array<{
    _id: string;
    lessonId: string;
    score: number;
    xpEarned: number;
    completedAt: string;
  }>;
}

export interface LessonAttemptResponse {
  attempt: { score: number; xpEarned: number };
  passed: boolean;
  passThreshold: number;
  enrolledVocabCount: number;
  xp: number;
  streakCount: number;
}

export interface DictionaryLookupResult {
  term: string;
  phonetic: string;
  audioUrl: string;
  partOfSpeech: string;
  exampleSentence: string;
  definition: string;
}

export type DictionaryLanguage = 'en' | 'zh' | 'ja';

export interface DictionaryEntry {
  _id: string;
  word: string;
  displayWord: string;
  language?: DictionaryLanguage;
  definition: string;
  definitionVi?: string;
  hasDefinition: boolean;
  phonetic: string;
  pinyinSearch?: string;
  traditional?: string;
  radical?: string;
  levels?: string[];
  frequency?: number;
  audioUrl: string;
  partOfSpeech: string;
  exampleSentence: string;
  firstLetter: string;
  wordLength: number;
  source: 'webster' | 'wordlist' | 'hsk' | 'jlpt' | 'custom';
}

export interface DictionarySearchResponse {
  items: DictionaryEntry[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface DictionarySyncStatus {
  running: boolean;
  source: 'webster' | 'wordlist' | 'hsk' | 'jlpt' | 'both' | 'all' | 'custom' | null;
  phase: 'idle' | 'downloading' | 'importing' | 'done' | 'error';
  message: string;
  processed: number;
  total: number;
  upserted: number;
  updated: number;
  startedAt: string | null;
  finishedAt: string | null;
  error: string | null;
}

export interface DictionaryStats {
  totalWords: number;
  withDefinitions: number;
  websterCount: number;
  wordlistCount: number;
  hskCount: number;
  jlptCount: number;
  englishCount: number;
  enrichedCount: number;
  vietnameseCount?: number;
  sources: {
    websterUrl: string;
    wordlistUrl: string;
    hskUrl: string;
    localWebsterReady?: boolean;
    localHskReady?: boolean;
    localJlptReady?: boolean;
  };
  syncStatus: DictionarySyncStatus;
}

export interface QuickWordLookupResult {
  word: string;
  baseForm: string;
  language: DictionaryLanguage;
  phonetic: string;
  partOfSpeech: string;
  meaningVi: string;
  otherMeaningsVi: string[];
  contextNoteVi: string;
  example: string;
  exampleVi: string;
  audioUrl?: string;
  source: 'db' | 'gemini' | 'fallback';
}

export interface WordPronunciationItem {
  word: string;
  status: 'correct' | 'mispronounced' | 'missing';
  spokenAs?: string;
  ipa?: string;
  tip?: string;
}

export interface SpeechEvaluation {
  transcript: string;
  accuracyScore: number;
  fluencyScore: number;
  pronunciationScore: number;
  overallScore: number;
  matchedWords: string[];
  missingWords: string[];
  wordAnalysis: WordPronunciationItem[];
  correctedSentence: string;
  feedback: string;
  provider: 'gemini' | 'heuristic';
}

export type RoleplayLanguage = 'en' | 'zh' | 'ja';

export type RoleplayPersonality =
  | 'natural'
  | 'teasing'
  | 'excited'
  | 'serious'
  | 'playful';

export type AiVoiceMood =
  | 'teasing'
  | 'excited'
  | 'serious'
  | 'playful'
  | 'warm'
  | 'surprised';

export type RoleplayCategory =
  | 'interview'
  | 'dining'
  | 'travel'
  | 'office'
  | 'shopping'
  | 'health'
  | 'social'
  | 'presentation';

export interface RoleplayCategoryMeta {
  key: RoleplayCategory;
  labelVi: string;
  labelEn: string;
  emoji: string;
}

export interface ContextualPhrase {
  phrase: string;
  phonetic: string;
  translationVi: string;
  usageNoteVi: string;
}

export interface ShadowingStep {
  text: string;
  phonetic: string;
  translationVi: string;
  focusTipVi: string;
}

export interface ReflexQuestion {
  question: string;
  phonetic: string;
  translationVi: string;
  hintVi: string;
  sampleAnswer: string;
}

export interface RoleplayScenario {
  id: string;
  language: RoleplayLanguage;
  category: RoleplayCategory;
  level: string;
  emoji: string;
  titleVi: string;
  titleEn: string;
  descriptionVi: string;
  descriptionEn: string;
  aiPersona: {
    name: string;
    roleVi: string;
    roleEn: string;
    avatar: string;
  };
  userRoleVi: string;
  userRoleEn: string;
  goalVi: string;
  goalEn: string;
  openingLine: string;
  openingPhonetic: string;
  openingTranslationVi: string;
  starterSuggestions: Array<{ text: string; translationVi: string }>;
  keyPhrases: ContextualPhrase[];
  shadowingDrills: ShadowingStep[];
  reflexPrompts: ReflexQuestion[];
}

export interface RoleplayScenariosResponse {
  categories: RoleplayCategoryMeta[];
  scenarios: RoleplayScenario[];
}

export interface RoleplayTurnResponse {
  userTranscript: string;
  pronunciationScore: number;
  naturalnessScore: number;
  wordAnalysis: WordPronunciationItem[];
  grammarCorrection: string;
  nativeAlternative: string;
  nativeNote: string;
  feedback: string;
  aiDirectReplyVi: string;
  aiVoiceMood: AiVoiceMood;
  aiReply: string;
  aiReplyPhonetic: string;
  aiReplyTranslationVi: string;
  suggestedReplies: Array<{ text: string; translationVi: string }>;
  goalProgress: number;
  xpEarned: number;
}

export interface ReflexEvaluateResponse {
  userTranscript: string;
  pronunciationScore: number;
  relevanceScore: number;
  wordAnalysis: WordPronunciationItem[];
  nativeAlternative: string;
  feedback: string;
  xpEarned: number;
}

export interface CompleteDrillResponse {
  completed: boolean;
  mode: 'shadowing' | 'reflex' | 'roleplay';
  xpEarned: number;
  totalXp: number;
  streakCount: number;
}

export interface SavedLiveSessionMessage {
  role: 'user' | 'ai' | 'system';
  text: string;
  personaName?: string;
  voiceName?: string;
}

export interface CallSummaryMistake {
  userSaid: string;
  betterWay: string;
  phonetic?: string;
  reasonVi: string;
  category: 'pronunciation' | 'grammar' | 'word_choice' | 'naturalness';
}

export interface CallSummaryTakeaway {
  phrase: string;
  phonetic?: string;
  translationVi: string;
  realLifeUsageVi: string;
}

export interface CallSummaryReport {
  headline: string;
  detectedLanguage: 'en' | 'zh' | 'ja' | 'mixed';
  overallScore: number;
  fluencyScore: number;
  naturalnessScore: number;
  userTurnsCount: number;
  strengths: string[];
  mistakes: CallSummaryMistake[];
  takeaways: CallSummaryTakeaway[];
  nextChallengeVi: string;
  generatedAt: string;
}

export interface SavedLiveSession {
  _id: string;
  title: string;
  personaId: string;
  personaName: string;
  voiceName: string;
  durationSeconds: number;
  messages: SavedLiveSessionMessage[];
  fixes: string[];
  summary?: CallSummaryReport | null;
  createdAt: string;
}

export type VideoTranslationStyle = 'natural' | 'casual' | 'formal';

export interface VideoSubtitleCue {
  index: number;
  start: number;
  end: number;
  text: string;
  translationVi?: string;
}

export interface VideoTrackMeta {
  languageCode: string;
  name: string;
  isAutoGenerated: boolean;
}

export interface FetchYoutubeVideoResponse {
  sourceType: 'youtube' | 'direct' | 'external_tab';
  videoId?: string;
  mediaUrl?: string;
  externalUrl?: string;
  title: string;
  author: string;
  durationSeconds: number;
  thumbnailUrl: string;
  detectedLanguage: RoleplayLanguage;
  selectedTrack: VideoTrackMeta | null;
  availableTracks: VideoTrackMeta[];
  cues: VideoSubtitleCue[];
  hasSubtitles: boolean;
  subtitleSource?: 'youtube_cc' | 'gemini_audio' | 'none';
  notice?: string;
}

export interface TranscribeMediaAudioResponse {
  detectedLanguage: RoleplayLanguage;
  hasSpeech: boolean;
  cues: VideoSubtitleCue[];
}

export interface VideoLineExplanation {
  sentence: string;
  naturalTranslationVi: string;
  literalMeaningVi: string;
  grammarNoteVi: string;
  keyVocab: Array<{
    phrase: string;
    phonetic: string;
    meaningVi: string;
    usageTipVi: string;
  }>;
}

export type PatternCategory =
  | 'starters'
  | 'requests'
  | 'opinions'
  | 'fillers'
  | 'work'
  | 'travel_food'
  | 'connectors'
  | 'social';

export type PatternTone = 'casual' | 'polite' | 'native';

export interface PatternCategoryMeta {
  key: PatternCategory;
  emoji: string;
  labelVi: string;
  labelEn: string;
  descVi: string;
}

export interface SentencePatternExample {
  sentence: string;
  phonetic: string;
  translationVi: string;
}

export interface SentencePatternItem {
  id: string;
  language: RoleplayLanguage;
  category: PatternCategory;
  level: string;
  tone: PatternTone;
  pattern: string;
  patternPhonetic: string;
  meaningVi: string;
  whenToUseVi: string;
  examples: SentencePatternExample[];
  applyPromptVi: string;
  applyHint: string;
}

export interface SentencePatternsResponse {
  categories: PatternCategoryMeta[];
  patterns: SentencePatternItem[];
}

export interface PatternPracticeResult {
  userTranscript: string;
  usedPatternCorrectly: boolean;
  pronunciationScore: number;
  naturalnessScore: number;
  correctedSentence: string;
  nativeAlternative: string;
  nativePhonetic: string;
  feedback: string;
  naturalReaction: string;
  naturalReactionVi: string;
  xpEarned: number;
}

export * from './exam-types';
