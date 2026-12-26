export type ExamCertType = 'ielts' | 'jlpt' | 'hsk';

export type ExamLanguage = 'en' | 'ja' | 'zh';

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

export type ExamSkill =
  | 'listening'
  | 'reading'
  | 'writing'
  | 'speaking'
  | 'vocabulary'
  | 'grammar';

export type ExamMode = 'full' | 'mini';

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
  maxScore: number;
  passScore: number;
  scoreUnitVi: string;
  scoreUnitEn: string;
  skills: ExamSkill[];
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
  readingHint?: string;
}

export interface ObjectiveQuestion {
  id: string;
  number: number;
  type: ObjectiveQuestionType;
  prompt: string;
  options?: string[];
  correctAnswer: string;
  acceptedAnswers?: string[];
  explanationVi: string;
  explanationEn: string;
  evidenceQuote?: string;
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

export interface WritingTask {
  id: string;
  taskNumber: 1 | 2;
  title: string;
  prompt: string;
  instructionVi: string;
  /** Minimum words (EN) or minimum characters (JA/ZH) */
  minWords: number;
  /** 'words' for English, 'chars' for Japanese/Chinese */
  lengthUnit?: 'words' | 'chars';
  suggestedMinutes: number;
  dataTable?: WritingDataTable;
  outlineHintsVi: string[];
  modelAnswer: string;
  keyVocabulary: string[];
}

export interface SpeakingPrompt {
  id: string;
  part: 1 | 2 | 3;
  title: string;
  question: string;
  cueCardPoints?: string[];
  prepSeconds?: number;
  speakSeconds: number;
  tipsVi: string;
  modelAnswer: string;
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
  questions?: ObjectiveQuestion[];
  writingTasks?: WritingTask[];
  speakingPrompts?: SpeakingPrompt[];
}

export interface ExamTemplate {
  id: string;
  cert: ExamCertType;
  language?: ExamLanguage;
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

export interface WritingCriteriaScore {
  taskResponse: number;
  coherenceCohesion: number;
  lexicalResource: number;
  grammaticalRange: number;
}

export interface SpeakingCriteriaScore {
  fluencyCoherence: number;
  lexicalResource: number;
  grammaticalRange: number;
  pronunciation: number;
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
  criteria: WritingCriteriaScore;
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
  criteria: SpeakingCriteriaScore;
  strengthsVi: string[];
  improvementsVi: string[];
  overallFeedbackVi: string;
  modelAnswer: string;
  provider: 'gemini' | 'heuristic';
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
