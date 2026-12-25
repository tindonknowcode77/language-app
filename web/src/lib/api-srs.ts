import { apiRequest as request } from './api-http';
import type { SrsContextQuestion, SrsDeckResponse, SrsDueCard } from './types';

/** Spaced Repetition (SM-2) Flashcards & Context Quiz APIs. */
export const srsApi = {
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
};
