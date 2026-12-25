import { apiRequest as request, cachedGet } from './api-http';
import type {
  CallSummaryReport,
  CompleteDrillResponse,
  PatternCategory,
  PatternPracticeResult,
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
} from './types';

/** AI Roleplay, Live Voice Sessions, Reflex Drills, and Sentence Patterns APIs. */
export const roleplayApi = {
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
