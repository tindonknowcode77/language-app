import { apiRequest as request, cachedGet } from './api-http';
import type {
  DictionaryEntry,
  DictionarySearchResponse,
  DictionaryStats,
  DictionarySyncStatus,
  QuickWordLookupResult,
} from './types';

/** Multi-language Dictionary Search, Quick Lookup, and Admin Sync APIs. */
export const dictionaryApi = {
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
};
