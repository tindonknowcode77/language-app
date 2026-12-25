import { apiRequest } from '@/lib/api-http';
import type {
  ExamAttemptRecord,
  ExamAttemptsResponse,
  ExamCatalogResponse,
  ExamCertType,
  ExamDetail,
  ExamLanguage,
  ExamLevelId,
  ExamMode,
  ExamSkill,
  ExamSubmitResponse,
  ExamTranscriptBundle,
} from '@/lib/exam-types';

/**
 * Certification Exam API client (IELTS, JLPT, HSK).
 */
export const examsApi = {
  listExams(
    token: string,
    params?: {
      cert?: ExamCertType;
      level?: ExamLevelId;
      mode?: ExamMode;
      skill?: ExamSkill;
      q?: string;
    },
  ): Promise<ExamCatalogResponse> {
    const qs = new URLSearchParams();
    if (params?.cert) qs.set('cert', params.cert);
    if (params?.level) qs.set('level', params.level);
    if (params?.mode) qs.set('mode', params.mode);
    if (params?.skill) qs.set('skill', params.skill);
    if (params?.q) qs.set('q', params.q);
    const query = qs.toString();
    return apiRequest<ExamCatalogResponse>(
      `/exams${query ? `?${query}` : ''}`,
      {},
      token,
    );
  },

  getExamDetail(token: string, examId: string): Promise<ExamDetail> {
    return apiRequest<ExamDetail>(
      `/exams/${encodeURIComponent(examId)}`,
      {},
      token,
    );
  },

  submitExam(
    token: string,
    examId: string,
    body: {
      objectiveAnswers?: Record<string, string>;
      writingAnswers?: Record<string, string>;
      speakingAnswers?: Array<{
        promptId: string;
        transcript?: string;
        audioBase64?: string;
        mimeType?: string;
      }>;
      durationSeconds?: number;
      feedbackLanguage?: 'vi' | 'en';
    },
  ): Promise<ExamSubmitResponse> {
    return apiRequest<ExamSubmitResponse>(
      `/exams/${encodeURIComponent(examId)}/submit`,
      {
        method: 'POST',
        body: JSON.stringify(body),
      },
      token,
    );
  },

  listMyExamAttempts(
    token: string,
    cert?: ExamCertType,
  ): Promise<ExamAttemptsResponse> {
    const qs = cert ? `?cert=${encodeURIComponent(cert)}` : '';
    return apiRequest<ExamAttemptsResponse>(
      `/exams/attempts/me${qs}`,
      {},
      token,
    );
  },

  getExamAttemptDetail(
    token: string,
    attemptId: string,
  ): Promise<{
    attempt: ExamAttemptRecord;
    listeningTranscripts: ExamTranscriptBundle[];
  }> {
    return apiRequest<{
      attempt: ExamAttemptRecord;
      listeningTranscripts: ExamTranscriptBundle[];
    }>(`/exams/attempts/${encodeURIComponent(attemptId)}`, {}, token);
  },

  generateCustomExam(
    token: string,
    body: {
      cert?: ExamCertType;
      level: ExamLevelId;
      skill: ExamSkill;
      topic: string;
    },
  ): Promise<ExamDetail> {
    return apiRequest<ExamDetail>(
      '/exams/generate',
      {
        method: 'POST',
        body: JSON.stringify(body),
      },
      token,
    );
  },

  transcribeExamSpeaking(
    token: string,
    body: {
      audioBase64: string;
      mimeType: string;
      question?: string;
      language?: ExamLanguage;
    },
  ): Promise<{ transcript: string; provider: 'gemini' | 'fallback' }> {
    return apiRequest<{ transcript: string; provider: 'gemini' | 'fallback' }>(
      '/exams/speaking/transcribe',
      {
        method: 'POST',
        body: JSON.stringify(body),
      },
      token,
    );
  },
};

