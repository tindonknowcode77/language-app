import {
  BadRequestException,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export type GeminiPart =
  | { text: string }
  | { inlineData: { mimeType: string; data: string } };

export interface GeminiJsonRequestOptions {
  parts: GeminiPart[];
  temperature?: number;
  timeoutMs?: number;
  fallbackModels?: string[];
  retryPrimary?: boolean;
  context?: string;
}

const DEFAULT_FALLBACK_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.5-flash',
  'gemini-3.1-flash-lite',
];

/**
 * Shared Gemini JSON client used across all backend AI modules
 * (Exams, Roleplay, Video, Dictionary, SRS, Curriculum, AI Speech).
 *
 * Centralizes API key lookup, model fallback, timeout handling, retry on 429/5xx,
 * and JSON fence cleanup so developers only need to maintain one place.
 */
@Injectable()
export class GeminiService {
  private readonly logger = new Logger(GeminiService.name);

  constructor(private readonly configService: ConfigService) {}

  getApiKey(): string {
    return this.configService.get<string>('GEMINI_API_KEY')?.trim() || '';
  }

  isConfigured(): boolean {
    return Boolean(this.getApiKey());
  }

  getPrimaryModel(): string {
    return (
      this.configService.get<string>('GEMINI_MODEL')?.trim() ||
      'gemini-3.5-flash-lite'
    );
  }

  /**
   * Calls Gemini and parses a JSON response. Returns `null` when GEMINI_API_KEY
   * is not configured or all fallback models fail (ideal for graceful fallback).
   */
  async generateJson<T>(options: GeminiJsonRequestOptions): Promise<T | null> {
    if (!this.isConfigured()) return null;
    try {
      return await this.generateJsonOrThrow<T>(options);
    } catch (err) {
      this.logger.warn(
        `Gemini${options.context ? ` [${options.context}]` : ''} fallback triggered: ${
          err instanceof Error ? err.message : String(err)
        }`,
      );
      return null;
    }
  }

  /**
   * Calls Gemini and parses a JSON response, throwing an HTTP exception on failure.
   */
  async generateJsonOrThrow<T>(options: GeminiJsonRequestOptions): Promise<T> {
    const apiKey = this.getApiKey();
    if (!apiKey) {
      throw new BadRequestException(
        'GEMINI_API_KEY is required in backend/.env for AI features.',
      );
    }

    const candidates = Array.from(
      new Set([
        this.getPrimaryModel(),
        ...(options.fallbackModels ?? DEFAULT_FALLBACK_MODELS),
      ]),
    );

    const generationConfig: Record<string, unknown> = {
      responseMimeType: 'application/json',
    };
    if (typeof options.temperature === 'number') {
      generationConfig.temperature = options.temperature;
    }

    const requestBody = JSON.stringify({
      contents: [{ parts: options.parts }],
      generationConfig,
    });

    const timeoutMs = options.timeoutMs ?? 25000;
    const retryPrimary = options.retryPrimary ?? true;
    const tag = options.context ? `[${options.context}] ` : '';

    let lastStatus = 503;
    let payload: {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    } | null = null;

    for (let i = 0; i < candidates.length; i++) {
      const model = candidates[i];
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
        apiKey,
      )}`;
      const maxAttempts = i === 0 && retryPrimary ? 2 : 1;

      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeoutMs);
        let response: Response;

        try {
          response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: controller.signal,
            body: requestBody,
          });
        } catch {
          clearTimeout(timer);
          lastStatus = 504;
          if (attempt < maxAttempts) {
            await new Promise((r) => setTimeout(r, 600));
          }
          continue;
        }
        clearTimeout(timer);

        if (response.ok) {
          payload = (await response.json()) as {
            candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
          };
          if (i > 0) {
            this.logger.log(
              `${tag}Gemini succeeded using fallback model "${model}"`,
            );
          }
          break;
        }

        lastStatus = response.status;
        const errBody = await response.text().catch(() => '');
        const retryable = [404, 429, 500, 502, 503, 504].includes(
          response.status,
        );

        if (!retryable) {
          this.logger.error(
            `${tag}Gemini failed on "${model}" (${response.status}): ${errBody}`,
          );
          throw new BadRequestException(
            `Gemini AI request failed (HTTP ${response.status})`,
          );
        }

        this.logger.warn(
          `${tag}Gemini model "${model}" returned HTTP ${response.status} (attempt ${attempt}/${maxAttempts}), trying fallback...`,
        );
        if (attempt < maxAttempts) {
          await new Promise((r) => setTimeout(r, 600));
        }
      }

      if (payload) break;
    }

    if (!payload) {
      throw new ServiceUnavailableException(
        `Gemini AI is temporarily unavailable (HTTP ${lastStatus}). Please try again.`,
      );
    }

    const rawText =
      payload.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
    if (!rawText) {
      throw new BadRequestException('Gemini AI returned an empty response.');
    }

    const cleaned = rawText
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/, '')
      .trim();

    try {
      return JSON.parse(cleaned) as T;
    } catch {
      throw new BadRequestException('Failed to parse JSON returned by Gemini AI.');
    }
  }
}
