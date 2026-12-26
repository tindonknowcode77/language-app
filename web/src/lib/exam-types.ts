/**
 * TypeScript types for Certification Exams (IELTS, JLPT, HSK).
 */

export type ExamCertType = 'ielts' | 'jlpt' | 'hsk';
export type ExamLanguage = 'en' | 'ja' | 'zh';
export type ExamSkill =
  | 'listening'
  | 'reading'
  | 'writing'
  | 'speaking'
  | 'vocabulary'
  | 'grammar';
export type ExamMode = 'full' | 'mini';

export type ExamLevelId =
  | 'foundation'
  | 'intermediate'
  | 'upper'
  | 'advanced'
  | 'jlpt_n5'
  | 'jlpt_n4'
  | 'jlpt_n3'
  | 'jlpt_n2'
  | 'jlpt_n1'
  | 'hsk_1_2'
  | 'hsk_3'
  | 'hsk_4'
  | 'hsk_5'
  | 'hsk_6';

export type ObjectiveQuestionType =
  | 'multiple_choice'
  | 'true_false_ng'
  | 'fill_blank'
  | 'matching';

export interface ExamCertMeta {
  id: ExamCertType;
  language: ExamLanguage;
  name: string;
  labelVi: string;
  labelEn: string;
  subtitleVi: string;
  subtitleEn: string;
  skills: ExamSkill[];
  maxScore: number;
  passScore: number;
  scoreUnitVi: string;
  scoreUnitEn: string;
  accent: 'indigo' | 'rose' | 'amber';
}

export interface ExamLevelMeta {
  id: ExamLevelId;
  cert: ExamCertType;
  language: ExamLanguage;
  bandRange: string;
  minBand: number;
  maxBand: number;
  cefr: string;
  labelVi: string;
  labelEn: string;
  descriptionVi: string;
  descriptionEn: string;
  badgeColor: string;
}

export interface ListeningScriptLine {
  speaker: string;
  voiceRole: 'female' | 'male' | 'narrator';
  text: string;
}

export interface ExamObjectiveQuestion {
  id: string;
  number: number;
  type: ObjectiveQuestionType;
  prompt: string;
  options?: string[];
}

export interface ReadingPassage {
  title: string;
  subtitle?: string;
  paragraphs: Array<{
    label: string;
    text: string;
  }>;
}

export interface WritingDataTable {
  caption: string;
  headers: string[];
  rows: string[][];
}

export interface ExamWritingTask {
  id: string;
  taskNumber: 1 | 2;
  title: string;
  prompt: string;
  instructionVi: string;
  minWords: number;
  lengthUnit?: 'words' | 'chars';
  suggestedMinutes: number;
  dataTable?: WritingDataTable;
  outlineHintsVi: string[];
  keyVocabulary: string[];
}

export interface ExamSpeakingPrompt {
  id: string;
  part: 1 | 2 | 3;
  title: string;
  question: string;
  cueCardPoints?: string[];
  prepSeconds?: number;
  speakSeconds: number;
  tipsVi: string;
  usefulPhrases: string[];
}

export interface ExamSection {
  id: string;
  skill: ExamSkill;
  title: string;
  subtitle: string;
  durationMinutes: number;
  instructionsVi: string;
  instructionsEn: string;
  listeningScript?: ListeningScriptLine[];
  listeningContextVi?: string;
  readingPassage?: ReadingPassage;
  questions?: ExamObjectiveQuestion[];
  writingTasks?: ExamWritingTask[];
  speakingPrompts?: ExamSpeakingPrompt[];
}

export interface ExamCatalogSummary {
  id: string;
  cert: ExamCertType;
  language: ExamLanguage;
  mode: ExamMode;
  level: ExamLevelId;
  bandRange: string;
  cefr: string;
  skills: ExamSkill[];
  title: string;
  titleVi: string;
  descriptionVi: string;
  descriptionEn: string;
  topic: string;
  durationMinutes: number;
  questionCount: number;
  sectionCount: number;
  userBestBand?: number | null;
  userBestScore?: number | null;
  userAttemptCount?: number;
}

export interface ExamDetail {
  id: string;
  cert: ExamCertType;
  language: ExamLanguage;
  mode: ExamMode;
  level: ExamLevelId;
  bandRange: string;
  cefr: string;
  skills: ExamSkill[];
  title: string;
  titleVi: string;
  descriptionVi: string;
  descriptionEn: string;
  topic: string;
  durationMinutes: number;
  questionCount: number;
  isAiGenerated?: boolean;
  sections: ExamSection[];
}

export interface ExamCatalogResponse {
  certs: ExamCertMeta[];
  activeCert: ExamCertMeta;
  levels: ExamLevelMeta[];
  allLevels: ExamLevelMeta[];
  exams: ExamCatalogSummary[];
  stats: {
    totalCatalogExams: number;
    totalAllCertsExams: number;
    completedAttempts: number;
    uniqueExamsCompleted: number;
    overallEstimatedBand: number | null;
    overallEstimatedScore: number | null;
    maxScore: number;
    skillBands: Record<ExamSkill, number | null>;
  };
}

export interface SkillScoreSummary {
  skill: ExamSkill;
  band: number;
  scaledScore?: number;
  maxScaledScore?: number;
  correctCount?: number;
  totalCount?: number;
  accuracyPercent?: number;
}

export interface GradedObjectiveItem {
  questionId: string;
  sectionId: string;
  skill: 'listening' | 'reading' | 'vocabulary' | 'grammar';
  number: number;
  prompt: string;
  userAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  explanationVi: string;
  explanationEn: string;
  evidenceQuote?: string;
}

export interface GradedWritingItem {
  taskId: string;
  taskNumber: 1 | 2;
  title: string;
  userEssay: string;
  wordCount: number;
  minWords: number;
  lengthUnit?: 'words' | 'chars';
  bandScore: number;
  criteria: {
    taskResponse: number;
    coherenceCohesion: number;
    lexicalResource: number;
    grammaticalRange: number;
  };
  strengthsVi: string[];
  improvementsVi: string[];
  correctedExcerpts: Array<{
    original: string;
    improved: string;
    reasonVi: string;
  }>;
  overallFeedbackVi: string;
  modelAnswer: string;
  provider: 'gemini' | 'heuristic';
}

export interface GradedSpeakingItem {
  promptId: string;
  part: 1 | 2 | 3;
  title: string;
  question: string;
  transcript: string;
  wordCount: number;
  bandScore: number;
  criteria: {
    fluencyCoherence: number;
    lexicalResource: number;
    grammaticalRange: number;
    pronunciation: number;
  };
  strengthsVi: string[];
  improvementsVi: string[];
  overallFeedbackVi: string;
  modelAnswer: string;
  provider: 'gemini' | 'heuristic';
}

export interface ExamAttemptRecord {
  _id: string;
  examId: string;
  examTitle: string;
  examTitleVi: string;
  cert: ExamCertType;
  language?: ExamLanguage;
  mode: ExamMode;
  level: ExamLevelId;
  bandRange: string;
  skills: ExamSkill[];
  overallBand: number;
  overallScore?: number;
  maxScore?: number;
  passed?: boolean;
  skillScores: SkillScoreSummary[];
  objectiveCorrect: number;
  objectiveTotal: number;
  durationSeconds: number;
  xpEarned: number;
  objectiveResults: GradedObjectiveItem[];
  writingResults: GradedWritingItem[];
  speakingResults: GradedSpeakingItem[];
  completedAt: string;
}

export interface ExamTranscriptBundle {
  sectionId: string;
  title: string;
  lines: ListeningScriptLine[];
}

export interface ExamSubmitResponse {
  attempt: ExamAttemptRecord;
  listeningTranscripts: ExamTranscriptBundle[];
  xp: number;
  streakCount: number;
}

export interface ExamAttemptsResponse {
  attempts: ExamAttemptRecord[];
  stats: {
    totalAttempts: number;
    overallEstimatedBand: number | null;
    skillBands: Record<ExamSkill, number | null>;
  };
}

/** Full section item including answer keys & model answers (for Admin CRUD). */
export interface AdminObjectiveQuestion extends ExamObjectiveQuestion {
  correctAnswer: string;
  acceptedAnswers?: string[];
  explanationVi: string;
  explanationEn: string;
  evidenceQuote?: string;
}

export interface AdminWritingTask extends ExamWritingTask {
  modelAnswer: string;
}

export interface AdminSpeakingPrompt extends ExamSpeakingPrompt {
  modelAnswer: string;
}

export interface AdminExamSection extends Omit<
  ExamSection,
  'questions' | 'writingTasks' | 'speakingPrompts'
> {
  questions?: AdminObjectiveQuestion[];
  writingTasks?: AdminWritingTask[];
  speakingPrompts?: AdminSpeakingPrompt[];
}

export interface AdminExamSummary {
  id: string;
  examId: string;
  cert: ExamCertType;
  language: ExamLanguage;
  mode: ExamMode;
  level: ExamLevelId;
  bandRange: string;
  cefr: string;
  skills: ExamSkill[];
  title: string;
  titleVi: string;
  descriptionVi: string;
  descriptionEn: string;
  topic: string;
  durationMinutes: number;
  questionCount: number;
  isPublished: boolean;
  isSeeded: boolean;
}

export interface AdminExamDetail extends AdminExamSummary {
  sections: AdminExamSection[];
}

export interface AdminExamListResponse {
  items: AdminExamSummary[];
  levels: ExamLevelMeta[];
  stats: {
    total: number;
    published: number;
    draft: number;
    byCert: Record<ExamCertType, number>;
  };
}

