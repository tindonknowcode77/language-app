import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface EvaluateSpeechInput {
  targetText: string;
  spokenText: string;
  language?: string;
  feedbackLanguage?: 'vi' | 'en';
}

export interface AnalyzeAudioInput {
  targetText: string;
  audioBase64: string;
  mimeType: string;
  language?: string;
  feedbackLanguage?: 'vi' | 'en';
}

export interface WordPronunciationItem {
  word: string;
  status: 'correct' | 'mispronounced' | 'missing';
  spokenAs?: string;
  ipa?: string;
  tip?: string;
}

export interface SpeechEvaluationResult {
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

interface GeminiAudioAnalysisJson {
  transcript?: string;
  accuracyScore?: number;
  fluencyScore?: number;
  pronunciationScore?: number;
  overallScore?: number;
  wordAnalysis?: WordPronunciationItem[];
  correctedSentence?: string;
  feedback?: string;
}

@Injectable()
export class AiSpeechService {
  private readonly logger = new Logger(AiSpeechService.name);

  constructor(private readonly configService: ConfigService) {}

  async evaluatePronunciation(
    input: EvaluateSpeechInput,
  ): Promise<SpeechEvaluationResult> {
    const targetTokens = this.tokenize(input.targetText);
    const spokenTokens = this.tokenize(input.spokenText);
    const spokenSet = new Set(spokenTokens);

    const matchedWords = targetTokens.filter((token) => spokenSet.has(token));
    const missingWords = targetTokens.filter((token) => !spokenSet.has(token));

    const accuracyScore =
      targetTokens.length === 0
        ? 100
        : Math.round((matchedWords.length / targetTokens.length) * 100);

    const lengthRatio =
      targetTokens.length === 0
        ? 1
        : Math.min(spokenTokens.length, targetTokens.length) /
          Math.max(spokenTokens.length, targetTokens.length, 1);

    const fluencyScore = Math.round(lengthRatio * 100);
    const pronunciationScore = accuracyScore;
    const overallScore = Math.round(accuracyScore * 0.7 + fluencyScore * 0.3);

    const defaultWordAnalysis: WordPronunciationItem[] = input.targetText
      .split(/\s+/)
      .filter(Boolean)
      .map((rawWord) => {
        const clean = this.tokenize(rawWord)[0] ?? '';
        const isMatched = !clean || spokenSet.has(clean);
        return {
          word: rawWord,
          status: isMatched ? 'correct' : 'missing',
        };
      });

    const apiKey = this.configService.get<string>('GEMINI_API_KEY')?.trim();
    if (apiKey) {
      try {
        const aiResult = await this.fetchGeminiTextEvaluation(
          apiKey,
          input,
          overallScore,
        );
        if (aiResult) {
          return {
            transcript: input.spokenText,
            accuracyScore,
            fluencyScore,
            pronunciationScore: aiResult.pronunciationScore ?? pronunciationScore,
            overallScore,
            matchedWords,
            missingWords,
            wordAnalysis:
              Array.isArray(aiResult.wordAnalysis) &&
              aiResult.wordAnalysis.length > 0
                ? aiResult.wordAnalysis
                : defaultWordAnalysis,
            correctedSentence: aiResult.correctedSentence || input.targetText,
            feedback: aiResult.feedback || this.buildHeuristicFeedback(missingWords, input.feedbackLanguage),
            provider: 'gemini',
          };
        }
      } catch (error) {
        this.logger.warn(
          `Falling back to heuristic speech feedback: ${
            error instanceof Error ? error.message : String(error)
          }`,
        );
      }
    }

    return {
      transcript: input.spokenText,
      accuracyScore,
      fluencyScore,
      pronunciationScore,
      overallScore,
      matchedWords,
      missingWords,
      wordAnalysis: defaultWordAnalysis,
      correctedSentence: input.targetText,
      feedback: this.buildHeuristicFeedback(missingWords, input.feedbackLanguage),
      provider: 'heuristic',
    };
  }

  async analyzeRecordedAudio(
    input: AnalyzeAudioInput,
  ): Promise<SpeechEvaluationResult> {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY')?.trim();
    if (!apiKey) {
      throw new BadRequestException(
        'GEMINI_API_KEY is required in backend/.env for AI audio transcription and pronunciation analysis.',
      );
    }

    const model =
      this.configService.get<string>('GEMINI_MODEL') || 'gemini-3.5-flash-lite';
    const feedbackLang =
      input.feedbackLanguage === 'en' ? 'English' : 'Vietnamese';
    const targetLang = input.language || 'en';
    const cleanBase64 = input.audioBase64
      .replace(/^data:[^,]+,/, '')
      .replace(/\s+/g, '');
    const normalizedMime = input.mimeType.split(';')[0].trim() || 'audio/webm';

    const prompt = [
      `You are an expert ${targetLang} pronunciation coach.`,
      `Listen carefully to the user's recorded audio.`,
      input.targetText.trim()
        ? `Target sentence the learner intended to say: "${input.targetText}".`
        : `No target sentence was provided; transcribe what the learner said and provide the natural corrected sentence.`,
      `Tasks:`,
      `1. Transcribe EXACTLY what you hear in the audio into "transcript" (do not silently fix mistakes).`,
      `2. Score accuracyScore, fluencyScore, pronunciationScore, overallScore (integers 0-100).`,
      `3. Analyze every word of the target sentence (or the spoken sentence if target is empty) in "wordAnalysis":`,
      `   - status: "correct" | "mispronounced" | "missing"`,
      `   - spokenAs: what the user actually sounded like if mispronounced`,
      `   - ipa: accurate IPA pronunciation for any mispronounced or missing word`,
      `   - tip: short, practical mouth/stress/ending-sound correction tip in ${feedbackLang} for any mispronounced or missing word`,
      `4. Provide "correctedSentence" (the accurate target/corrected sentence) and "feedback" (2-3 encouraging, specific sentences in ${feedbackLang}).`,
      `Return ONLY valid JSON with keys: transcript, accuracyScore, fluencyScore, pronunciationScore, overallScore, wordAnalysis, correctedSentence, feedback.`,
    ].join('\n');

    const candidates = Array.from(
      new Set([
        model.trim(),
        'gemini-3.5-flash-lite',
        'gemini-3.5-flash',
        'gemini-3.1-flash-lite',
      ]),
    );

    const requestBody = JSON.stringify({
      contents: [
        {
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType: normalizedMime,
                data: cleanBase64,
              },
            },
          ],
        },
      ],
      generationConfig: {
        responseMimeType: 'application/json',
      },
    });

    let lastStatus = 503;
    let payload: {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    } | null = null;

    for (let i = 0; i < candidates.length; i++) {
      const candidateModel = candidates[i];
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${candidateModel}:generateContent?key=${encodeURIComponent(
        apiKey,
      )}`;
      const maxAttempts = i === 0 ? 2 : 1;

      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 25000);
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
              `Gemini audio analysis succeeded using fallback model "${candidateModel}"`,
            );
          }
          break;
        }

        lastStatus = response.status;
        const errText = await response.text().catch(() => '');
        const retryable = [429, 500, 502, 503, 504, 404].includes(response.status);

        if (!retryable) {
          this.logger.error(
            `Gemini audio analysis failed on "${candidateModel}" (${response.status}): ${errText}`,
          );
          throw new BadRequestException(
            `Gemini audio analysis failed (HTTP ${response.status})`,
          );
        }

        this.logger.warn(
          `Gemini audio model "${candidateModel}" returned HTTP ${response.status} (attempt ${attempt}/${maxAttempts}), trying next...`,
        );

        if (attempt < maxAttempts) {
          await new Promise((r) => setTimeout(r, 800));
        }
      }

      if (payload) break;
    }

    if (!payload) {
      throw new BadRequestException(
        `Gemini AI đang quá tải tạm thời (HTTP ${lastStatus}). Vui lòng thử lại sau vài giây.`,
      );
    }

    const rawText = payload.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!rawText) {
      throw new BadRequestException('Gemini returned an empty audio analysis');
    }

    let parsed: GeminiAudioAnalysisJson;
    try {
      const cleaned = rawText
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/\s*```$/, '');
      parsed = JSON.parse(cleaned) as GeminiAudioAnalysisJson;
    } catch {
      throw new BadRequestException('Failed to parse Gemini audio analysis JSON');
    }

    const transcript = (parsed.transcript ?? '').trim();
    const referenceText = input.targetText.trim() || parsed.correctedSentence || transcript;
    const targetTokens = this.tokenize(referenceText);
    const spokenSet = new Set(this.tokenize(transcript));

    const matchedWords = targetTokens.filter((t) => spokenSet.has(t));
    const missingWords = targetTokens.filter((t) => !spokenSet.has(t));

    const clamp = (n: number | undefined, fallback: number) =>
      typeof n === 'number' && Number.isFinite(n)
        ? Math.min(100, Math.max(0, Math.round(n)))
        : fallback;

    const fallbackAccuracy =
      targetTokens.length === 0
        ? 100
        : Math.round((matchedWords.length / targetTokens.length) * 100);

    const accuracyScore = clamp(parsed.accuracyScore, fallbackAccuracy);
    const fluencyScore = clamp(parsed.fluencyScore, accuracyScore);
    const pronunciationScore = clamp(parsed.pronunciationScore, accuracyScore);
    const overallScore = clamp(
      parsed.overallScore,
      Math.round((accuracyScore + fluencyScore + pronunciationScore) / 3),
    );

    const wordAnalysis: WordPronunciationItem[] =
      Array.isArray(parsed.wordAnalysis) && parsed.wordAnalysis.length > 0
        ? parsed.wordAnalysis
        : referenceText
            .split(/\s+/)
            .filter(Boolean)
            .map((w) => {
              const clean = this.tokenize(w)[0] ?? '';
              return {
                word: w,
                status: !clean || spokenSet.has(clean) ? 'correct' : 'missing',
              };
            });

    return {
      transcript,
      accuracyScore,
      fluencyScore,
      pronunciationScore,
      overallScore,
      matchedWords,
      missingWords,
      wordAnalysis,
      correctedSentence: parsed.correctedSentence || referenceText,
      feedback:
        parsed.feedback ||
        this.buildHeuristicFeedback(missingWords, input.feedbackLanguage),
      provider: 'gemini',
    };
  }

  private buildHeuristicFeedback(
    missingWords: string[],
    feedbackLanguage?: 'vi' | 'en',
  ): string {
    if (feedbackLanguage === 'vi') {
      return missingWords.length === 0
        ? 'Phát âm rất tốt! Toàn bộ các từ quan trọng đều được nhận diện rõ ràng.'
        : `Khá tốt! Hãy luyện đọc rõ hơn các từ sau: ${missingWords.join(', ')}.`;
    }
    return missingWords.length === 0
      ? 'Great pronunciation! All key words were recognized clearly.'
      : `Good effort! Try speaking these words more clearly: ${missingWords.join(', ')}.`;
  }

  private tokenize(text: string): string[] {
    return text
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s']/gu, '')
      .split(/\s+/)
      .filter(Boolean);
  }

  private async fetchGeminiTextEvaluation(
    apiKey: string,
    input: EvaluateSpeechInput,
    score: number,
  ): Promise<GeminiAudioAnalysisJson | null> {
    const model =
      this.configService.get<string>('GEMINI_MODEL') || 'gemini-3.5-flash-lite';
    const feedbackLang =
      input.feedbackLanguage === 'en' ? 'English' : 'Vietnamese';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
      apiKey,
    )}`;

    const prompt = [
      `You are a friendly ${input.language ?? 'en'} language & pronunciation coach.`,
      `Target phrase: "${input.targetText}"`,
      `Learner transcript: "${input.spokenText}"`,
      `Estimated score: ${score}/100.`,
      `Return ONLY valid JSON with:`,
      `- "pronunciationScore": integer 0-100`,
      `- "correctedSentence": natural corrected version of the target/spoken phrase`,
      `- "wordAnalysis": array of { "word", "status": "correct"|"mispronounced"|"missing", "spokenAs", "ipa", "tip" (in ${feedbackLang} if not correct) }`,
      `- "feedback": concise encouraging correction advice in ${feedbackLang} (1-2 sentences).`,
    ].join('\n');

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`Gemini HTTP ${response.status}`);
    }

    const payload = (await response.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const raw = payload.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!raw) return null;

    const cleaned = raw
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/, '');
    return JSON.parse(cleaned) as GeminiAudioAnalysisJson;
  }
}
