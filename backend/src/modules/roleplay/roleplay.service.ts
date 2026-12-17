import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { WordPronunciationItem } from '../ai-speech/ai-speech.service';
import { Vocab, VocabDocument } from '../curriculum/schemas/vocab.schema';
import { SrsService } from '../srs/srs.service';
import { UsersService } from '../users/users.service';
import {
  BulkSavePhrasesToSrsDto,
  CompleteDrillDto,
  GenerateCustomPatternsDto,
  GenerateCustomScenarioDto,
  GenerateSessionSummaryDto,
  PracticePatternDto,
  ReflexEvaluateDto,
  RoleplayTurnDto,
  SaveLiveSessionDto,
  SavePhraseToSrsDto,
} from './dto/roleplay.dto';
import {
  BUILTIN_SENTENCE_PATTERNS,
  PATTERN_CATEGORIES,
  PatternCategory,
  SentencePatternItem,
} from './sentence-patterns.data';
import {
  CallSummaryMistake,
  CallSummaryReport,
  CallSummaryTakeaway,
  LiveSession,
  LiveSessionDocument,
} from './schemas/live-session.schema';
import {
  BUILTIN_ROLEPLAY_SCENARIOS,
  ROLEPLAY_CATEGORIES,
  RoleplayCategory,
  RoleplayLanguage,
  RoleplayScenario,
} from './roleplay-scenarios.data';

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

function langDisplayName(lang: RoleplayLanguage): string {
  if (lang === 'zh') return 'Mandarin Chinese (Simplified)';
  if (lang === 'ja') return 'Japanese';
  return 'English';
}

function personalityDirective(personality: RoleplayPersonality): string {
  switch (personality) {
    case 'teasing':
      return 'TEASING / CHEEKY ("Cợt nhả, trêu nhẹ kiểu bạn thân"): witty, playfully sarcastic, light-hearted teasing when the learner mispronounces a word or sounds stiff, using lively spoken Vietnamese (e.g. "Ê khoan nha...", "Đọc kiểu đó người ta tưởng...", "Haha cũng được đó nhưng...") while staying friendly and genuinely helpful.';
    case 'excited':
      return 'EXCITED / ENTHUSIASTIC ("Thích thú, hào hứng"): high-energy, super expressive, genuinely thrilled by the conversation, reacting with lively spoken Vietnamese ("Trời ơi xịn quá!", "Ôi nghe mê luôn á!", "Chỉnh nhẹ chỗ này nữa là 10 điểm luôn!").';
    case 'serious':
      return 'SERIOUS / PROFESSIONAL ("Nghiêm túc, thẳng thắn"): composed, realistic, focused like a real boss, interviewer, or strict coach. Gives direct, no-nonsense Vietnamese correction ("Chú ý chỗ này nhé...", "Trong tình huống thật câu này cần rõ âm cuối hơn...") and keeps the roleplay grounded and authentic.';
    case 'playful':
      return 'PLAYFUL / HUMOROUS ("Đùa vui, hài hước"): cheerful, witty, cracking light jokes and relatable real-life banter like chatting at a coffee shop, making corrections fun and memorable.';
    default:
      return 'NATURAL / REAL-LIFE ("Tự nhiên như ngoài đời"): relaxed, warm, authentic everyday conversational tone — sounds like a real human chatting face-to-face, NOT a textbook or robot.';
  }
}

function clampScore(val: unknown, fallback: number): number {
  if (typeof val === 'number' && Number.isFinite(val)) {
    return Math.min(100, Math.max(0, Math.round(val)));
  }
  return fallback;
}

@Injectable()
export class RoleplayService {
  private readonly logger = new Logger(RoleplayService.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly usersService: UsersService,
    private readonly srsService: SrsService,
    @InjectModel(Vocab.name)
    private readonly vocabModel: Model<VocabDocument>,
    @InjectModel(LiveSession.name)
    private readonly liveSessionModel: Model<LiveSessionDocument>,
  ) {}

  listScenarios(params: {
    language?: RoleplayLanguage;
    category?: RoleplayCategory;
    q?: string;
  }) {
    const q = params.q?.trim().toLowerCase() ?? '';
    const scenarios = BUILTIN_ROLEPLAY_SCENARIOS.filter((s) => {
      if (params.language && s.language !== params.language) return false;
      if (params.category && s.category !== params.category) return false;
      if (q) {
        const hay = `${s.titleVi} ${s.titleEn} ${s.descriptionVi} ${s.descriptionEn} ${s.level}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return {
      categories: ROLEPLAY_CATEGORIES,
      scenarios,
    };
  }

  getScenarioById(id: string): RoleplayScenario {
    const found = BUILTIN_ROLEPLAY_SCENARIOS.find((s) => s.id === id);
    if (!found) {
      throw new NotFoundException(`Roleplay scenario "${id}" not found`);
    }
    return found;
  }

  private async callGeminiJson<T>(
    parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }>,
  ): Promise<T> {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY')?.trim();
    if (!apiKey) {
      throw new BadRequestException(
        'GEMINI_API_KEY is required in backend/.env for AI Roleplay.',
      );
    }
    const primaryModel = (
      this.configService.get<string>('GEMINI_MODEL') || 'gemini-3.5-flash-lite'
    ).trim();
    const candidates = Array.from(
      new Set([
        primaryModel,
        'gemini-3.5-flash-lite',
        'gemini-3.5-flash',
        'gemini-3.1-flash-lite',
      ]),
    );

    const requestBody = JSON.stringify({
      contents: [{ parts }],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.5,
      },
    });

    let lastStatus = 503;
    let payload: {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    } | null = null;

    for (let i = 0; i < candidates.length; i++) {
      const model = candidates[i];
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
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
            this.logger.log(`Gemini roleplay succeeded using fallback model "${model}"`);
          }
          break;
        }

        lastStatus = response.status;
        const errBody = await response.text().catch(() => '');
        const retryable = [429, 500, 502, 503, 504, 404].includes(response.status);

        if (!retryable) {
          this.logger.error(
            `Gemini roleplay call failed on "${model}" (${response.status}): ${errBody}`,
          );
          throw new BadRequestException(
            `Gemini AI request failed (HTTP ${response.status})`,
          );
        }

        this.logger.warn(
          `Gemini model "${model}" returned HTTP ${response.status} (attempt ${attempt}/${maxAttempts}), trying next...`,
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

    const raw = payload.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!raw) {
      throw new BadRequestException('Gemini AI returned an empty response');
    }

    const cleaned = raw
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/, '');
    try {
      return JSON.parse(cleaned) as T;
    } catch {
      throw new BadRequestException('Failed to parse JSON from Gemini AI');
    }
  }

  async generateCustomScenario(
    dto: GenerateCustomScenarioDto,
  ): Promise<RoleplayScenario> {
    const topic = dto.topic.trim();
    if (!topic) {
      throw new BadRequestException('topic is required');
    }
    const targetLang = langDisplayName(dto.language);
    const level =
      dto.level ||
      (dto.language === 'zh' ? 'HSK2' : dto.language === 'ja' ? 'N4' : 'B1');

    const prompt = [
      `Create a practical, engaging real-life language roleplay scenario in strict JSON.`,
      `Target language: ${targetLang}. Level: ${level}. User's requested topic: "${topic}".`,
      `Include:`,
      `- 4-5 contextual multi-word "keyPhrases" (NOT single isolated words) useful in this exact scenario`,
      `- 3 short progressive "shadowingDrills" (listen & repeat sentences)`,
      `- 3 spontaneous "reflexPrompts" (quick-fire questions the AI might ask)`,
      `For Chinese include Pinyin in "phonetic"/"openingPhonetic"; for Japanese include Hiragana/Romaji; for English include IPA.`,
      `All "*Vi" fields MUST be natural Vietnamese.`,
      `Return ONLY valid JSON with this exact schema:`,
      `{`,
      `  "titleVi": "...",`,
      `  "titleEn": "...",`,
      `  "descriptionVi": "...",`,
      `  "descriptionEn": "...",`,
      `  "emoji": "🎭",`,
      `  "aiPersona": { "name": "...", "roleVi": "...", "roleEn": "...", "avatar": "🧑‍💼" },`,
      `  "userRoleVi": "...",`,
      `  "userRoleEn": "...",`,
      `  "goalVi": "...",`,
      `  "goalEn": "...",`,
      `  "openingLine": "... (in ${targetLang})",`,
      `  "openingPhonetic": "...",`,
      `  "openingTranslationVi": "...",`,
      `  "starterSuggestions": [{ "text": "...", "translationVi": "..." }],`,
      `  "keyPhrases": [{ "phrase": "...", "phonetic": "...", "translationVi": "...", "usageNoteVi": "..." }],`,
      `  "shadowingDrills": [{ "text": "...", "phonetic": "...", "translationVi": "...", "focusTipVi": "..." }],`,
      `  "reflexPrompts": [{ "question": "...", "phonetic": "...", "translationVi": "...", "hintVi": "...", "sampleAnswer": "..." }]`,
      `}`,
    ].join('\n');

    const generated = await this.callGeminiJson<Partial<RoleplayScenario>>([
      { text: prompt },
    ]);

    const allowedCategories: RoleplayCategory[] = [
      'interview',
      'dining',
      'travel',
      'office',
      'shopping',
      'health',
      'social',
      'presentation',
    ];
    const category: RoleplayCategory = allowedCategories.includes(
      dto.category as RoleplayCategory,
    )
      ? (dto.category as RoleplayCategory)
      : 'social';

    return {
      id: `custom-${Date.now()}`,
      language: dto.language,
      category,
      level,
      emoji: generated.emoji || '🎭',
      titleVi: generated.titleVi || topic,
      titleEn: generated.titleEn || topic,
      descriptionVi: generated.descriptionVi || topic,
      descriptionEn: generated.descriptionEn || topic,
      aiPersona: {
        name: generated.aiPersona?.name || 'Alex',
        roleVi: generated.aiPersona?.roleVi || 'Nhân vật AI',
        roleEn: generated.aiPersona?.roleEn || 'AI Partner',
        avatar: generated.aiPersona?.avatar || '🤖',
      },
      userRoleVi: generated.userRoleVi || 'Người học',
      userRoleEn: generated.userRoleEn || 'Learner',
      goalVi: generated.goalVi || 'Hoàn thành cuộc hội thoại tự nhiên.',
      goalEn: generated.goalEn || 'Complete the conversation naturally.',
      openingLine: generated.openingLine || 'Hello! How can I help you today?',
      openingPhonetic: generated.openingPhonetic || '',
      openingTranslationVi: generated.openingTranslationVi || '',
      starterSuggestions: Array.isArray(generated.starterSuggestions)
        ? generated.starterSuggestions.slice(0, 3)
        : [],
      keyPhrases: Array.isArray(generated.keyPhrases)
        ? generated.keyPhrases.slice(0, 6)
        : [],
      shadowingDrills: Array.isArray(generated.shadowingDrills)
        ? generated.shadowingDrills.slice(0, 4)
        : [],
      reflexPrompts: Array.isArray(generated.reflexPrompts)
        ? generated.reflexPrompts.slice(0, 4)
        : [],
    };
  }

  async processRoleplayTurn(
    userId: string,
    dto: RoleplayTurnDto,
  ): Promise<RoleplayTurnResponse> {
    const hasAudio = Boolean(dto.audioBase64?.trim());
    const hasText = Boolean(dto.userText?.trim());
    if (!hasAudio && !hasText) {
      throw new BadRequestException(
        'Either audioBase64 or userText is required for a roleplay turn',
      );
    }

    const targetLang = langDisplayName(dto.language);
    const feedbackLang =
      dto.feedbackLanguage === 'en' ? 'English' : 'Vietnamese';
    const personality: RoleplayPersonality = dto.personality ?? 'natural';
    const directViEnabled = dto.directVietnameseCoach !== false;

    const historyText = (dto.history ?? [])
      .slice(-8)
      .map((m) => `${m.role === 'ai' ? dto.aiRole : dto.userRole}: ${m.text}`)
      .join('\n');

    const prompt = [
      `You are a hyper-natural, expressive human roleplay partner AND live speaking coach talking face-to-face with a Vietnamese learner.`,
      `Roleplay Character: "${dto.aiRole}" in scenario "${dto.scenarioTitle}". Learner is "${dto.userRole}". Goal: "${dto.goal}".`,
      `ACTIVE PERSONALITY & SPEAKING STYLE: ${personalityDirective(personality)}`,
      `Apply this exact personality to BOTH your Vietnamese live reaction ("aiDirectReplyVi") AND your in-character ${targetLang} reply ("aiReply")!`,
      historyText ? `Conversation so far:\n${historyText}` : '',
      hasAudio
        ? `Listen carefully to the learner's recorded audio. They may speak ${targetLang}, mix Vietnamese if stuck, or mispronounce syllables. Transcribe EXACTLY what you hear into "userTranscript" (do not silently fix mistakes).`
        : `Learner's message: "${dto.userText}" (copy to "userTranscript").`,
      `Tasks:`,
      `- Evaluate pronunciationScore (0-100) and naturalnessScore (0-100).`,
      `- Provide "wordAnalysis": array of { "word", "status": "correct"|"mispronounced"|"missing", "spokenAs", "ipa", "tip" (short mouth/tone/stress tip in ${feedbackLang} for non-correct words) }.`,
      `- Provide "grammarCorrection": corrected version in ${targetLang} if there is a grammar/wording error, or "" if already correct.`,
      `- Provide "nativeAlternative": a natural, idiomatic Native-like way a native ${targetLang} speaker would say this in real life.`,
      `- Provide "nativeNote": 1 concise sentence in ${feedbackLang} explaining why the Native-like phrasing sounds better.`,
      `- Provide "feedback": 1-2 short coaching sentences in ${feedbackLang}.`,
      directViEnabled
        ? `- Provide "aiDirectReplyVi": ALWAYS speak directly to the learner in natural, conversational spoken Vietnamese (1-3 short sentences, matching the ACTIVE PERSONALITY, like a real person talking right next to them — NEVER robotic!). If they mispronounced any word, dropped ending sounds, hesitated, made a grammar slip, or spoke Vietnamese because they got stuck, react immediately right here in Vietnamese (e.g. gently tease / enthusiastically coach / seriously flag the exact sound or word, give the quick fix, then smoothly transition back into the roleplay). If they spoke great, give a brief lively in-character Vietnamese reaction before continuing.`
        : `- Provide "aiDirectReplyVi": "" (empty string because direct Vietnamese live reaction is muted).`,
      `- Provide "aiVoiceMood": pick the single best mood matching your tone in this turn from: "teasing" | "excited" | "serious" | "playful" | "warm" | "surprised".`,
      `- Provide "aiReply": natural, realistic, human-sounding in-character reply in ${targetLang} (1-2 sentences) matching the ACTIVE PERSONALITY and advancing the real-life conversation toward the goal.`,
      `- Provide "aiReplyPhonetic": Pinyin (for Chinese), Romaji/Hiragana (for Japanese), or "" (for English).`,
      `- Provide "aiReplyTranslationVi": natural Vietnamese translation of aiReply.`,
      `- Provide "suggestedReplies": 2-3 short, helpful suggested next replies for the learner ({ "text" in ${targetLang}, "translationVi" in Vietnamese }).`,
      `- Provide "goalProgress": integer 0-100 estimating how close the learner is to completing the scenario goal.`,
      `Return ONLY valid JSON with keys: userTranscript, pronunciationScore, naturalnessScore, wordAnalysis, grammarCorrection, nativeAlternative, nativeNote, feedback, aiDirectReplyVi, aiVoiceMood, aiReply, aiReplyPhonetic, aiReplyTranslationVi, suggestedReplies, goalProgress.`,
    ]
      .filter(Boolean)
      .join('\n');

    const parts: Array<
      { text: string } | { inlineData: { mimeType: string; data: string } }
    > = [{ text: prompt }];

    if (hasAudio && dto.audioBase64) {
      const cleanBase64 = dto.audioBase64
        .replace(/^data:[^,]+,/, '')
        .replace(/\s+/g, '');
      const normalizedMime =
        (dto.mimeType || 'audio/webm').split(';')[0].trim() || 'audio/webm';
      parts.push({
        inlineData: {
          mimeType: normalizedMime,
          data: cleanBase64,
        },
      });
    }

    const parsed = await this.callGeminiJson<Partial<RoleplayTurnResponse>>(parts);

    const xpEarned = 10;
    await this.usersService.awardXpAndUpdateStreak(userId, xpEarned);

    const allowedMoods: AiVoiceMood[] = [
      'teasing',
      'excited',
      'serious',
      'playful',
      'warm',
      'surprised',
    ];
    const aiVoiceMood: AiVoiceMood = allowedMoods.includes(
      parsed.aiVoiceMood as AiVoiceMood,
    )
      ? (parsed.aiVoiceMood as AiVoiceMood)
      : personality === 'natural'
        ? 'warm'
        : personality;

    return {
      userTranscript: (parsed.userTranscript || dto.userText || '').trim(),
      pronunciationScore: clampScore(parsed.pronunciationScore, 80),
      naturalnessScore: clampScore(parsed.naturalnessScore, 78),
      wordAnalysis: Array.isArray(parsed.wordAnalysis)
        ? parsed.wordAnalysis
        : [],
      grammarCorrection: (parsed.grammarCorrection || '').trim(),
      nativeAlternative: (parsed.nativeAlternative || '').trim(),
      nativeNote: (parsed.nativeNote || '').trim(),
      feedback: (parsed.feedback || '').trim(),
      aiDirectReplyVi: directViEnabled
        ? (parsed.aiDirectReplyVi || '').trim()
        : '',
      aiVoiceMood,
      aiReply: (parsed.aiReply || '').trim(),
      aiReplyPhonetic: (parsed.aiReplyPhonetic || '').trim(),
      aiReplyTranslationVi: (parsed.aiReplyTranslationVi || '').trim(),
      suggestedReplies: Array.isArray(parsed.suggestedReplies)
        ? parsed.suggestedReplies.slice(0, 3)
        : [],
      goalProgress: clampScore(parsed.goalProgress, 35),
      xpEarned,
    };
  }

  async evaluateReflex(
    userId: string,
    dto: ReflexEvaluateDto,
  ): Promise<ReflexEvaluateResponse> {
    const hasAudio = Boolean(dto.audioBase64?.trim());
    const hasText = Boolean(dto.userText?.trim());
    if (!hasAudio && !hasText) {
      throw new BadRequestException(
        'Either audioBase64 or userText is required',
      );
    }

    const targetLang = langDisplayName(dto.language);
    const feedbackLang =
      dto.feedbackLanguage === 'en' ? 'English' : 'Vietnamese';

    const prompt = [
      `You are a fast-paced ${targetLang} Speaking Reflex Coach.`,
      `Spontaneous question asked to learner: "${dto.question}"`,
      dto.sampleAnswer ? `Reference good answer: "${dto.sampleAnswer}"` : '',
      hasAudio
        ? `Listen to the learner's recorded audio response and transcribe EXACTLY what they said into "userTranscript".`
        : `Learner's response: "${dto.userText}" (copy to "userTranscript").`,
      `Evaluate:`,
      `- "pronunciationScore": integer 0-100`,
      `- "relevanceScore": integer 0-100 (did they answer the question naturally and logically?)`,
      `- "wordAnalysis": array of { "word", "status": "correct"|"mispronounced"|"missing", "spokenAs", "ipa", "tip" (in ${feedbackLang}) }`,
      `- "nativeAlternative": a natural, Native-like answer in ${targetLang}`,
      `- "feedback": 1-2 short encouraging coaching tips in ${feedbackLang}`,
      `Return ONLY valid JSON with keys: userTranscript, pronunciationScore, relevanceScore, wordAnalysis, nativeAlternative, feedback.`,
    ]
      .filter(Boolean)
      .join('\n');

    const parts: Array<
      { text: string } | { inlineData: { mimeType: string; data: string } }
    > = [{ text: prompt }];

    if (hasAudio && dto.audioBase64) {
      const cleanBase64 = dto.audioBase64
        .replace(/^data:[^,]+,/, '')
        .replace(/\s+/g, '');
      const normalizedMime =
        (dto.mimeType || 'audio/webm').split(';')[0].trim() || 'audio/webm';
      parts.push({
        inlineData: {
          mimeType: normalizedMime,
          data: cleanBase64,
        },
      });
    }

    const parsed = await this.callGeminiJson<Partial<ReflexEvaluateResponse>>(parts);
    const xpEarned = 8;
    await this.usersService.awardXpAndUpdateStreak(userId, xpEarned);

    return {
      userTranscript: (parsed.userTranscript || dto.userText || '').trim(),
      pronunciationScore: clampScore(parsed.pronunciationScore, 80),
      relevanceScore: clampScore(parsed.relevanceScore, 80),
      wordAnalysis: Array.isArray(parsed.wordAnalysis)
        ? parsed.wordAnalysis
        : [],
      nativeAlternative: (parsed.nativeAlternative || dto.sampleAnswer || '').trim(),
      feedback: (parsed.feedback || '').trim(),
      xpEarned,
    };
  }

  async savePhraseToSrs(userId: string, dto: SavePhraseToSrsDto) {
    const term = dto.phrase.trim();
    if (!term) {
      throw new BadRequestException('phrase is required');
    }

    const vocab = await this.vocabModel
      .findOneAndUpdate(
        { lessonId: null, term },
        {
          $set: {
            phonetic: dto.phonetic?.trim() ?? '',
            translation: dto.translationVi.trim(),
            partOfSpeech: 'phrase',
            exampleTranslation: dto.usageNoteVi?.trim() ?? '',
          },
          $setOnInsert: {
            lessonId: null,
            term,
            audioUrl: '',
            exampleSentence: '',
            tags: ['phrasebook', ...(dto.scenarioId ? [dto.scenarioId] : [])],
          },
        },
        { upsert: true, new: true },
      )
      .exec();

    const card = await this.srsService.enrollCard(userId, String(vocab._id));
    return { vocab, card };
  }

  async savePhrasesToSrsBulk(userId: string, dto: BulkSavePhrasesToSrsDto) {
    const items = (dto.items ?? []).slice(0, 20);
    const seen = new Set<string>();
    const savedPhrases: string[] = [];

    for (const item of items) {
      const phrase = (item.phrase || '').trim();
      if (!phrase) continue;
      const key = phrase.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);

      await this.savePhraseToSrs(userId, {
        phrase,
        phonetic: item.phonetic,
        translationVi: item.translationVi?.trim() || phrase,
        usageNoteVi: item.usageNoteVi,
        scenarioId: item.scenarioId || 'post-call-summary',
      });
      savedPhrases.push(phrase);
    }

    return {
      savedCount: savedPhrases.length,
      phrases: savedPhrases,
    };
  }

  async generateSessionSummary(
    userId: string,
    dto: GenerateSessionSummaryDto,
  ): Promise<{ summary: CallSummaryReport; sessionId?: string }> {
    const cleanMessages = (dto.messages ?? [])
      .map((m) => ({
        role: m.role,
        text: (m.text || '').replace(/<noise>/gi, '').trim(),
        personaName: m.personaName?.trim(),
      }))
      .filter((m) => m.text.length > 0 && m.role !== 'system');

    if (cleanMessages.length === 0) {
      throw new BadRequestException(
        'Không có nội dung hội thoại để tạo phiếu tổng kết.',
      );
    }

    const userMessages = cleanMessages.filter((m) => m.role === 'user');
    const userTurnsCount = userMessages.length;

    const extractedFixes: string[] = [];
    for (const m of cleanMessages) {
      if (m.role === 'ai') {
        const matches = m.text.matchAll(/\[FIX:\s*([^\]]+)\]/gi);
        for (const match of matches) {
          const val = match[1]?.trim();
          if (val && !extractedFixes.includes(val)) {
            extractedFixes.push(val);
          }
        }
      }
    }

    const transcriptBlock = cleanMessages
      .slice(-30)
      .map(
        (m, idx) =>
          `${idx + 1}. ${m.role === 'user' ? 'LEARNER' : `AI (${m.personaName || 'Heo'})`}: ${m.text}`,
      )
      .join('\n');

    const feedbackLang = dto.feedbackLanguage === 'en' ? 'English' : 'Vietnamese';
    const langHint = dto.language ? langDisplayName(dto.language) : 'auto-detect (English, Chinese, or Japanese)';
    const durationMin =
      dto.durationSeconds && dto.durationSeconds > 0
        ? `${Math.max(1, Math.round(dto.durationSeconds / 60))} minute(s)`
        : 'brief session';

    const prompt = `You are an expert, encouraging language coach for Vietnamese learners on Hungeo.
Analyze the following real speaking practice transcript between a LEARNER and AI coach "Heo" and create a practical, concrete Post-Call Learning Summary Report so the learner immediately sees WHAT THEY LEARNED and WHAT PHRASES THEY CAN USE IN REAL LIFE.

Context:
- Target language: ${langHint}
- Topic/Scenario: ${dto.scenarioTitle || 'Free real-life conversation with Heo'}
- Duration: ${durationMin}
- Inline [FIX: ...] corrections spotted during the call: ${extractedFixes.length > 0 ? extractedFixes.join(' | ') : 'None'}
- Explanation language: ${feedbackLang} (keep tone warm, clear, practical, zero fluff).

Transcript:
${transcriptBlock}

Return ONLY valid JSON matching this exact shape:
{
  "headline": "Short motivating 1-sentence headline in ${feedbackLang} summarizing what the learner just accomplished",
  "detectedLanguage": "en" | "zh" | "ja" | "mixed",
  "overallScore": 0-100,
  "fluencyScore": 0-100,
  "naturalnessScore": 0-100,
  "strengths": [
    "2-3 concrete, specific strengths observed from the learner's real turns (in ${feedbackLang})"
  ],
  "mistakes": [
    {
      "userSaid": "Exact phrase/sentence the learner said that had a mistake or sounded unnatural (or 'N/A' only if zero errors)",
      "betterWay": "Natural, native-like corrected phrase in the target language",
      "phonetic": "IPA (for English), Pinyin (for Chinese), or Romaji/Hiragana (for Japanese)",
      "reasonVi": "1 short, crystal-clear explanation in ${feedbackLang} of why the native way sounds better",
      "category": "pronunciation" | "grammar" | "word_choice" | "naturalness"
    }
  ],
  "takeaways": [
    {
      "phrase": "High-value real-life target-language phrase from or directly relevant to this conversation",
      "phonetic": "IPA / Pinyin / Romaji",
      "translationVi": "Natural Vietnamese meaning",
      "realLifeUsageVi": "1 short practical tip in ${feedbackLang} explaining exactly when to use this phrase in real life"
    }
  ],
  "nextChallengeVi": "1 specific, actionable mini-goal for the learner's next speaking session (in ${feedbackLang})"
}

Important rules:
1. Extract 1 to 4 concrete items in "mistakes" if the learner made real mistakes or sounded textbook/translated from Vietnamese. Include any [FIX: ...] corrections from the transcript! If the learner spoke completely cleanly with zero mistakes, return an empty array [] for "mistakes" rather than inventing fake errors.
2. ALWAYS include 3 to 5 high-value, immediately usable real-life phrases in "takeaways" in the target language (NOT Vietnamese!). Make sure every takeaway has phonetic + translationVi + realLifeUsageVi so it can be saved straight into SRS flashcards.
3. Keep scores fair, honest, and encouraging (typically 65-95 based on actual turns).`;

    let report: CallSummaryReport;
    try {
      const parsed = await this.callGeminiJson<Partial<CallSummaryReport>>([
        { text: prompt },
      ]);

      const validCategories = new Set([
        'pronunciation',
        'grammar',
        'word_choice',
        'naturalness',
      ]);

      const mistakes: CallSummaryMistake[] = Array.isArray(parsed.mistakes)
        ? parsed.mistakes
            .filter(
              (m) =>
                m &&
                typeof m.betterWay === 'string' &&
                m.betterWay.trim().length > 0,
            )
            .slice(0, 5)
            .map((m) => ({
              userSaid: (m.userSaid || '').trim(),
              betterWay: m.betterWay.trim(),
              phonetic: (m.phonetic || '').trim(),
              reasonVi: (m.reasonVi || '').trim(),
              category: validCategories.has(String(m.category))
                ? (m.category as CallSummaryMistake['category'])
                : 'naturalness',
            }))
        : [];

      const takeaways: CallSummaryTakeaway[] = Array.isArray(parsed.takeaways)
        ? parsed.takeaways
            .filter(
              (t) =>
                t &&
                typeof t.phrase === 'string' &&
                t.phrase.trim().length > 0,
            )
            .slice(0, 6)
            .map((t) => ({
              phrase: t.phrase.trim(),
              phonetic: (t.phonetic || '').trim(),
              translationVi: (t.translationVi || '').trim(),
              realLifeUsageVi: (t.realLifeUsageVi || '').trim(),
            }))
        : [];

      const detected =
        parsed.detectedLanguage === 'en' ||
        parsed.detectedLanguage === 'zh' ||
        parsed.detectedLanguage === 'ja' ||
        parsed.detectedLanguage === 'mixed'
          ? parsed.detectedLanguage
          : dto.language || 'en';

      report = {
        headline:
          (parsed.headline || '').trim() ||
          (dto.feedbackLanguage === 'en'
            ? 'Great speaking session with Heo!'
            : 'Bạn vừa hoàn thành một buổi luyện nói thực tế cùng Heo!'),
        detectedLanguage: detected,
        overallScore: clampScore(parsed.overallScore, 82),
        fluencyScore: clampScore(parsed.fluencyScore, 80),
        naturalnessScore: clampScore(parsed.naturalnessScore, 80),
        userTurnsCount,
        strengths: Array.isArray(parsed.strengths)
          ? parsed.strengths
              .map((s) => String(s || '').trim())
              .filter(Boolean)
              .slice(0, 4)
          : [],
        mistakes,
        takeaways,
        nextChallengeVi:
          (parsed.nextChallengeVi || '').trim() ||
          (dto.feedbackLanguage === 'en'
            ? 'Next time, try expanding each answer with one extra detail or reason.'
            : 'Lần tới hãy thử trả lời dài hơn 1 câu bằng cách thêm lý do hoặc ví dụ đời thực nhé!'),
        generatedAt: new Date().toISOString(),
      };
    } catch (err) {
      this.logger.warn(
        `Gemini session summary failed, using fallback summary: ${err instanceof Error ? err.message : String(err)}`,
      );
      report = {
        headline:
          dto.feedbackLanguage === 'en'
            ? `Completed ${userTurnsCount} speaking turn(s) with Heo!`
            : `Bạn đã hoàn thành ${userTurnsCount} lượt giao tiếp thực tế cùng Heo!`,
        detectedLanguage: dto.language || 'en',
        overallScore: 80,
        fluencyScore: 80,
        naturalnessScore: 78,
        userTurnsCount,
        strengths: [
          dto.feedbackLanguage === 'en'
            ? `Actively spoke ${userTurnsCount} turn(s) in real conversation.`
            : `Bạn đã chủ động phản xạ ${userTurnsCount} lượt nói trực tiếp cùng Heo.`,
        ],
        mistakes: extractedFixes.slice(0, 5).map((fix) => ({
          userSaid: '',
          betterWay: fix,
          phonetic: '',
          reasonVi:
            dto.feedbackLanguage === 'en'
              ? 'Correction suggested by Heo during the conversation.'
              : 'Cách diễn đạt chuẩn hơn được Heo góp ý trong lúc gọi.',
          category: 'naturalness',
        })),
        takeaways: extractedFixes.slice(0, 5).map((fix) => ({
          phrase: fix,
          phonetic: '',
          translationVi:
            dto.feedbackLanguage === 'en'
              ? 'Natural expression from your call'
              : 'Mẫu câu chuẩn rút ra từ buổi nói chuyện',
          realLifeUsageVi:
            dto.feedbackLanguage === 'en'
              ? 'Practice saying this aloud in similar everyday situations.'
              : 'Luyện đọc to mẫu câu này để phản xạ nhanh trong giao tiếp hằng ngày.',
        })),
        nextChallengeVi:
          dto.feedbackLanguage === 'en'
            ? 'Save these expressions to SRS and try using them again tomorrow.'
            : 'Hãy lưu các câu trên vào SRS và thử dùng lại chúng trong cuộc gọi ngày mai nhé!',
        generatedAt: new Date().toISOString(),
      };
    }

    let persistedSessionId: string | undefined;
    if (dto.sessionId && Types.ObjectId.isValid(dto.sessionId)) {
      const updated = await this.liveSessionModel
        .findOneAndUpdate(
          {
            _id: new Types.ObjectId(dto.sessionId),
            userId: new Types.ObjectId(userId),
          },
          { $set: { summary: report } },
          { new: true },
        )
        .exec();
      if (updated) {
        persistedSessionId = String(updated._id);
      }
    }

    return {
      summary: report,
      sessionId: persistedSessionId,
    };
  }

  async completeDrill(userId: string, dto: CompleteDrillDto) {
    const xpEarned = dto.mode === 'roleplay' ? 30 : 25;
    const updatedUser = await this.usersService.awardXpAndUpdateStreak(
      userId,
      xpEarned,
    );
    return {
      completed: true,
      mode: dto.mode,
      xpEarned,
      totalXp: updatedUser?.xp ?? 0,
      streakCount: updatedUser?.streakCount ?? 0,
    };
  }

  async listLiveSessions(userId: string) {
    return this.liveSessionModel
      .find({ userId: new Types.ObjectId(userId) })
      .sort({ createdAt: -1 })
      .limit(30)
      .lean()
      .exec();
  }

  async saveLiveSession(userId: string, dto: SaveLiveSessionDto) {
    const cleanMessages = (dto.messages ?? [])
      .map((m) => ({
        role: m.role,
        text: m.text.trim(),
        personaName: m.personaName?.trim(),
        voiceName: m.voiceName?.trim(),
      }))
      .filter((m) => m.text.length > 0 && m.role !== 'system');

    if (cleanMessages.length === 0) {
      throw new BadRequestException(
        'Không có nội dung hội thoại nào để lưu.',
      );
    }

    const fixes: string[] = [];
    for (const m of cleanMessages) {
      if (m.role === 'ai') {
        const matches = m.text.matchAll(/\[FIX:\s*([^\]]+)\]/gi);
        for (const match of matches) {
          const val = match[1]?.trim();
          if (val && !fixes.includes(val)) {
            fixes.push(val);
          }
        }
      }
    }

    const firstUser = cleanMessages.find((m) => m.role === 'user')?.text ?? '';
    const autoTitle =
      dto.title?.trim() ||
      (firstUser
        ? firstUser.slice(0, 56) + (firstUser.length > 56 ? '...' : '')
        : `Hội thoại cùng ${dto.personaName || 'Heo'}`);

    const session = await this.liveSessionModel.create({
      userId: new Types.ObjectId(userId),
      title: autoTitle,
      personaId: dto.personaId || 'chill',
      personaName: dto.personaName || 'Heo Vui Tính',
      voiceName: dto.voiceName || 'Puck',
      durationSeconds: Math.max(0, Math.round(dto.durationSeconds ?? 0)),
      messages: cleanMessages,
      fixes,
    });

    const xpEarned = cleanMessages.length >= 2 ? 15 : 0;
    if (xpEarned > 0) {
      await this.usersService.awardXpAndUpdateStreak(userId, xpEarned);
    }

    return {
      session: session.toObject(),
      xpEarned,
    };
  }

  async deleteLiveSession(userId: string, sessionId: string) {
    if (!Types.ObjectId.isValid(sessionId)) {
      throw new BadRequestException('Invalid session ID');
    }
    const deleted = await this.liveSessionModel
      .findOneAndDelete({
        _id: new Types.ObjectId(sessionId),
        userId: new Types.ObjectId(userId),
      })
      .exec();
    if (!deleted) {
      throw new NotFoundException('Saved conversation not found');
    }
    return { deleted: true, id: sessionId };
  }

  listSentencePatterns(params: {
    language?: RoleplayLanguage;
    category?: PatternCategory;
    q?: string;
  }) {
    let items = [...BUILTIN_SENTENCE_PATTERNS];
    if (params.language) {
      items = items.filter((p) => p.language === params.language);
    }
    if (params.category) {
      items = items.filter((p) => p.category === params.category);
    }
    if (params.q?.trim()) {
      const needle = params.q.trim().toLowerCase();
      items = items.filter(
        (p) =>
          p.pattern.toLowerCase().includes(needle) ||
          p.meaningVi.toLowerCase().includes(needle) ||
          p.whenToUseVi.toLowerCase().includes(needle) ||
          p.examples.some(
            (e) =>
              e.sentence.toLowerCase().includes(needle) ||
              e.translationVi.toLowerCase().includes(needle),
          ),
      );
    }

    return {
      categories: PATTERN_CATEGORIES,
      patterns: items,
    };
  }

  async practiceSentencePattern(userId: string, dto: PracticePatternDto) {
    const hasAudio = Boolean(dto.audioBase64?.trim());
    const hasText = Boolean(dto.userText?.trim());
    if (!hasAudio && !hasText) {
      throw new BadRequestException(
        'Vui lòng bấm mic nói hoặc nhập câu áp dụng của bạn.',
      );
    }

    const langLabel = langDisplayName(dto.language);
    const feedbackLang =
      dto.feedbackLanguage === 'en' ? 'English' : 'Vietnamese';

    const prompt = `You are a supportive, practical ${langLabel} speaking coach helping a Vietnamese learner apply a sentence pattern in real life.

Target Sentence Pattern: "${dto.pattern}"
Meaning (VI): "${dto.meaningVi}"
Real-life Speaking Task: "${dto.applyPromptVi}"
${hasAudio ? 'Listen carefully to the learner audio recording and transcribe EXACTLY what they said.' : `Learner typed: "${dto.userText}"`}

Evaluate whether the learner applied the target pattern naturally and accurately for this real-life situation.
Return ONLY valid JSON:
{
  "userTranscript": "Exact transcript of what the learner said/typed",
  "usedPatternCorrectly": true | false,
  "pronunciationScore": 0-100,
  "naturalnessScore": 0-100,
  "correctedSentence": "Grammatically correct version of the learner's own sentence",
  "nativeAlternative": "Even more natural native-speaker way to say their exact idea",
  "nativePhonetic": "IPA / Pinyin / Furigana+Romaji of nativeAlternative",
  "feedback": "2-3 concise, warm, actionable sentences in ${feedbackLang} praising what worked and pointing out any pronunciation/grammar fix",
  "naturalReaction": "1 short natural reply in ${langLabel} as if you were the real listener reacting to what they just said",
  "naturalReactionVi": "Vietnamese translation of naturalReaction"
}`;

    const parts: Array<
      { text: string } | { inlineData: { mimeType: string; data: string } }
    > = [{ text: prompt }];

    if (hasAudio && dto.audioBase64) {
      const cleanBase64 = dto.audioBase64
        .replace(/^data:[^,]+,/, '')
        .replace(/\s+/g, '');
      const normalizedMime =
        (dto.mimeType || 'audio/webm').split(';')[0].trim() || 'audio/webm';
      parts.push({
        inlineData: {
          mimeType: normalizedMime,
          data: cleanBase64,
        },
      });
    }

    const parsed = await this.callGeminiJson<{
      userTranscript?: string;
      usedPatternCorrectly?: boolean;
      pronunciationScore?: number;
      naturalnessScore?: number;
      correctedSentence?: string;
      nativeAlternative?: string;
      nativePhonetic?: string;
      feedback?: string;
      naturalReaction?: string;
      naturalReactionVi?: string;
    }>(parts);

    const xpEarned = 10;
    await this.usersService.awardXpAndUpdateStreak(userId, xpEarned);

    return {
      userTranscript: (parsed.userTranscript || dto.userText || '').trim(),
      usedPatternCorrectly: Boolean(parsed.usedPatternCorrectly),
      pronunciationScore: clampScore(parsed.pronunciationScore, 82),
      naturalnessScore: clampScore(parsed.naturalnessScore, 82),
      correctedSentence: (parsed.correctedSentence || '').trim(),
      nativeAlternative: (parsed.nativeAlternative || '').trim(),
      nativePhonetic: (parsed.nativePhonetic || '').trim(),
      feedback: (parsed.feedback || '').trim(),
      naturalReaction: (parsed.naturalReaction || '').trim(),
      naturalReactionVi: (parsed.naturalReactionVi || '').trim(),
      xpEarned,
    };
  }

  async generateCustomSentencePatterns(
    dto: GenerateCustomPatternsDto,
  ): Promise<{ patterns: SentencePatternItem[] }> {
    const topic = (dto.topic || '').trim();
    if (!topic) {
      throw new BadRequestException('Vui lòng nhập chủ đề cần tạo mẫu câu.');
    }

    const langLabel = langDisplayName(dto.language);
    const level = dto.level?.trim() || (dto.language === 'zh' ? 'HSK 2-3' : dto.language === 'ja' ? 'N4-N5' : 'B1');

    const prompt = `You are an expert ${langLabel} speaking coach for Vietnamese learners.
Generate 4 practical, high-frequency, immediately usable spoken sentence patterns for this real-life topic:
- Topic: "${topic}"
- Target language: ${langLabel}
- Level: ${level}

Return ONLY valid JSON:
{
  "patterns": [
    {
      "pattern": "Reusable sentence template with [placeholder] in ${langLabel}",
      "patternPhonetic": "IPA / Pinyin / Romaji",
      "meaningVi": "Clear Vietnamese meaning of the pattern",
      "whenToUseVi": "1-2 short sentences in Vietnamese explaining when natives use this in real life",
      "tone": "casual" | "polite" | "native",
      "level": "${level}",
      "examples": [
        { "sentence": "Real everyday example 1", "phonetic": "IPA/Pinyin/Romaji", "translationVi": "Natural Vietnamese translation" },
        { "sentence": "Real everyday example 2", "phonetic": "IPA/Pinyin/Romaji", "translationVi": "Natural Vietnamese translation" }
      ],
      "applyPromptVi": "A short concrete real-life speaking prompt in Vietnamese asking the learner to make their own sentence using this pattern",
      "applyHint": "1 short sample answer in ${langLabel}"
    }
  ]
}`;

    const parsed = await this.callGeminiJson<{
      patterns?: Array<Partial<SentencePatternItem>>;
    }>([{ text: prompt }]);

    const validTones = new Set(['casual', 'polite', 'native']);
    const now = Date.now();
    const patterns: SentencePatternItem[] = (parsed.patterns ?? [])
      .filter((p) => p && typeof p.pattern === 'string' && p.pattern.trim())
      .slice(0, 4)
      .map((p, idx) => ({
        id: `custom-${dto.language}-${now}-${idx}`,
        language: dto.language,
        category: 'work',
        level: (p.level || level).trim(),
        tone: validTones.has(String(p.tone))
          ? (p.tone as SentencePatternItem['tone'])
          : 'native',
        pattern: String(p.pattern).trim(),
        patternPhonetic: (p.patternPhonetic || '').trim(),
        meaningVi: (p.meaningVi || '').trim(),
        whenToUseVi: (p.whenToUseVi || '').trim(),
        examples: Array.isArray(p.examples)
          ? p.examples
              .filter((e) => e && e.sentence)
              .slice(0, 3)
              .map((e) => ({
                sentence: String(e.sentence).trim(),
                phonetic: String(e.phonetic || '').trim(),
                translationVi: String(e.translationVi || '').trim(),
              }))
          : [],
        applyPromptVi:
          (p.applyPromptVi || '').trim() ||
          'Hãy tự đặt 1 câu thực tế ngoài đời áp dụng mẫu câu này và bấm Mic nói thử nhé!',
        applyHint: (p.applyHint || '').trim(),
      }));

    return { patterns };
  }
}
