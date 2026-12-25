import { apiRequest as request } from './api-http';
import type {
  FetchYoutubeVideoResponse,
  TranscribeMediaAudioResponse,
  VideoLineExplanation,
  VideoTranslationStyle,
} from './types';

/** Video Learning, Subtitles, Transcription, and Line Explanation APIs. */
export const videoApi = {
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
  ): Promise<{
    translations: Record<number, string>;
    provider: 'gemini' | 'fallback';
  }> {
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
};
