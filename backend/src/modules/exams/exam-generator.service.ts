import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { GeminiService } from '../../common/ai/gemini.service';
import { ALL_CERT_EXAMS, LEVEL_BY_ID } from './data/ielts-exams.index';
import type { GenerateCustomExamDto } from './dto/exams.dto';
import type {
  ExamCertType,
  ExamLanguage,
  ExamLevelId,
  ExamSection,
  ExamSkill,
  ExamTemplate,
} from './exams.types';
import { CustomExam, CustomExamDocument } from './schemas/custom-exam.schema';

/**
 * Generates custom certification Mini Tests (IELTS, JLPT, HSK) by topic via Gemini
 * with a clean template-based fallback when GEMINI_API_KEY is not configured.
 */
@Injectable()
export class ExamGeneratorService {
  constructor(
    @InjectModel(CustomExam.name)
    private readonly customExamModel: Model<CustomExamDocument>,
    private readonly geminiService: GeminiService,
  ) {}

  async generateCustomExam(
    userId: string,
    dto: GenerateCustomExamDto,
  ): Promise<ExamTemplate> {
    const topic = dto.topic.trim();
    if (!topic) {
      throw new BadRequestException('Topic is required');
    }

    const levelMeta = LEVEL_BY_ID.get(dto.level);
    if (!levelMeta) {
      throw new BadRequestException('Unsupported level');
    }

    const cert: ExamCertType = dto.cert ?? levelMeta.cert;
    const language: ExamLanguage = levelMeta.language;
    const examId = `${cert}-custom-${dto.level.replace(/_/g, '-')}-${dto.skill}-${Date.now()}`;

    let section: ExamSection | null = null;
    if (this.geminiService.isConfigured()) {
      section = await this.generateAiSection(
        examId,
        cert,
        language,
        dto.level,
        levelMeta.bandRange,
        dto.skill,
        topic,
      );
    }

    if (!section) {
      section = this.buildFallbackSection(
        examId,
        cert,
        language,
        dto.level,
        levelMeta.bandRange,
        dto.skill,
        topic,
      );
    }

    const questionCount =
      section.questions?.length ??
      section.writingTasks?.length ??
      section.speakingPrompts?.length ??
      1;

    const certName = cert.toUpperCase();
    const skillLabelMap: Record<ExamSkill, string> = {
      listening: 'Listening',
      reading: 'Reading',
      writing: 'Writing',
      speaking: 'Speaking',
      vocabulary: 'Vocabulary & Kanji',
      grammar: 'Grammar',
    };
    const skillLabelViMap: Record<ExamSkill, string> = {
      listening: 'Nghe hiểu',
      reading: 'Đọc hiểu',
      writing: 'Viết',
      speaking: 'Nói',
      vocabulary: 'Từ vựng & Kanji',
      grammar: 'Ngữ pháp',
    };
    const skillLabel = skillLabelMap[dto.skill] ?? dto.skill;
    const skillLabelVi = skillLabelViMap[dto.skill] ?? skillLabel;

    const template: ExamTemplate = {
      id: examId,
      cert,
      language,
      mode: 'mini',
      level: dto.level,
      bandRange: levelMeta.bandRange,
      cefr: levelMeta.cefr,
      skills: [dto.skill],
      title: `AI ${certName} ${skillLabel} Mini Test — ${topic}`,
      titleVi: `Đề AI ${certName} ${skillLabelVi} — ${topic} (${levelMeta.bandRange})`,
      descriptionVi: `Đề luyện thi ${certName} ${skillLabelVi} được tạo riêng theo chủ đề "${topic}" ở trình độ ${levelMeta.bandRange}.`,
      descriptionEn: `Custom AI-generated ${certName} ${skillLabel} mini test on "${topic}" at ${levelMeta.bandRange}.`,
      topic,
      durationMinutes: section.durationMinutes,
      questionCount,
      isAiGenerated: true,
      sections: [section],
    };

    await this.customExamModel.create({
      userId: new Types.ObjectId(userId),
      examId: template.id,
      cert: template.cert,
      language: template.language,
      mode: template.mode,
      level: template.level,
      bandRange: template.bandRange,
      cefr: template.cefr,
      skills: template.skills,
      title: template.title,
      titleVi: template.titleVi,
      descriptionVi: template.descriptionVi,
      descriptionEn: template.descriptionEn,
      topic: template.topic,
      durationMinutes: template.durationMinutes,
      questionCount: template.questionCount,
      sections: template.sections,
    });

    return template;
  }

  private async generateAiSection(
    examId: string,
    cert: ExamCertType,
    language: ExamLanguage,
    level: ExamLevelId,
    bandRange: string,
    skill: ExamSkill,
    topic: string,
  ): Promise<ExamSection | null> {
    const langName =
      language === 'ja'
        ? 'Japanese (日本語 — authentic for JLPT)'
        : language === 'zh'
          ? 'Simplified Chinese (简体中文 — authentic for HSK)'
          : 'English (authentic for IELTS)';
    const lengthUnit = language === 'en' ? 'words' : 'chars';

    const schemaBySkill: Record<ExamSkill, string> = {
      vocabulary: `Return JSON: {"title":"...","subtitle":"...","durationMinutes":10,"instructionsVi":"...","instructionsEn":"...","questions":[{"id":"q1","number":1,"type":"multiple_choice","prompt":"... (in ${langName}, testing Kanji reading, Kanji writing, context vocabulary, or synonyms/usage)","options":["...","...","...","..."],"correctAnswer":"...","explanationVi":"...","explanationEn":"..."}]} with 5 varied Vocabulary & Kanji questions.`,
      grammar: `Return JSON: {"title":"...","subtitle":"...","durationMinutes":10,"instructionsVi":"...","instructionsEn":"...","questions":[{"id":"q1","number":1,"type":"multiple_choice","prompt":"... (in ${langName}, testing particles, sentence patterns, verb conjugations, or ★ star sentence ordering)","options":["...","...","...","..."],"correctAnswer":"...","explanationVi":"...","explanationEn":"..."}]} with 5 varied Grammar questions.`,
      listening: `Return JSON: {"title":"...","subtitle":"...","durationMinutes":10,"instructionsVi":"...","instructionsEn":"...","listeningContextVi":"...","listeningScript":[{"speaker":"Speaker A","voiceRole":"female","text":"... (in ${langName})"}],"questions":[{"id":"q1","number":1,"type":"multiple_choice","prompt":"... (in ${langName})","options":["...","...","...","..."],"correctAnswer":"...","explanationVi":"...","explanationEn":"...","evidenceQuote":"..."}]} with 6 script lines and 5 varied questions.`,
      reading: `Return JSON: {"title":"...","subtitle":"...","durationMinutes":15,"instructionsVi":"...","instructionsEn":"...","readingPassage":{"title":"...","subtitle":"...","paragraphs":[{"label":"A","text":"... (in ${langName})"},{"label":"B","text":"..."},{"label":"C","text":"..."},{"label":"D","text":"..."}]},"questions":[{"id":"q1","number":1,"type":"multiple_choice","prompt":"...","options":["...","...","...","..."],"correctAnswer":"...","explanationVi":"...","explanationEn":"...","evidenceQuote":"..."}]} with 4 rich paragraphs (A-D) and 5 varied questions.`,
      writing: `Return JSON: {"title":"...","subtitle":"...","durationMinutes":25,"instructionsVi":"...","instructionsEn":"...","writingTasks":[{"id":"w1","taskNumber":2,"title":"...","prompt":"... (in ${langName})","instructionVi":"...","minWords":${language === 'en' ? 200 : 180},"lengthUnit":"${lengthUnit}","suggestedMinutes":25,"outlineHintsVi":["...","...","..."],"modelAnswer":"... (in ${langName})","keyVocabulary":["...","...","...","..."]}]}`,
      speaking: `Return JSON: {"title":"...","subtitle":"...","durationMinutes":10,"instructionsVi":"...","instructionsEn":"...","speakingPrompts":[{"id":"s1","part":2,"title":"...","question":"... (in ${langName})","cueCardPoints":["...","...","..."],"prepSeconds":45,"speakSeconds":90,"tipsVi":"...","modelAnswer":"... (in ${langName})","usefulPhrases":["...","...","..."]}]}`,
    };

    const prompt = [
      `You are an official ${cert.toUpperCase()} exam author. Create ONE authentic ${cert.toUpperCase()} ${skill.toUpperCase()} mini-test section.`,
      `Language of exam content: ${langName}.`,
      `Target Level: ${bandRange} (${level}).`,
      `Topic: "${topic}".`,
      `Provide clear explanations in Vietnamese (explanationVi) and English (explanationEn).`,
      schemaBySkill[skill],
      'Return ONLY valid JSON.',
    ].join('\n');

    const raw = await this.geminiService.generateJson<Partial<ExamSection>>({
      parts: [{ text: prompt }],
      timeoutMs: 30000,
      context: 'exam-generate',
    });

    if (!raw?.title) return null;

    return {
      id: `${examId}-sec-1`,
      skill,
      title: raw.title,
      subtitle: raw.subtitle || `AI Custom ${cert.toUpperCase()} · ${bandRange}`,
      durationMinutes: Number(raw.durationMinutes) || 15,
      instructionsVi:
        raw.instructionsVi ||
        `Hoàn thành bài luyện thi ${cert.toUpperCase()} ${skill} về chủ đề ${topic}.`,
      instructionsEn:
        raw.instructionsEn ||
        `Complete this ${cert.toUpperCase()} ${skill} practice section on ${topic}.`,
      listeningContextVi: raw.listeningContextVi,
      listeningScript: raw.listeningScript,
      readingPassage: raw.readingPassage,
      questions: raw.questions?.map((q, idx) => ({
        ...q,
        id: `${examId}-q-${idx + 1}`,
        number: idx + 1,
      })),
      writingTasks: raw.writingTasks?.map((t, idx) => ({
        ...t,
        id: `${examId}-w-${idx + 1}`,
        lengthUnit: t.lengthUnit ?? lengthUnit,
      })),
      speakingPrompts: raw.speakingPrompts?.map((s, idx) => ({
        ...s,
        id: `${examId}-s-${idx + 1}`,
      })),
    };
  }

  private buildFallbackSection(
    examId: string,
    cert: ExamCertType,
    language: ExamLanguage,
    level: ExamLevelId,
    bandRange: string,
    skill: ExamSkill,
    topic: string,
  ): ExamSection {
    const fallbackTemplate =
      ALL_CERT_EXAMS.find(
        (e) =>
          e.cert === cert &&
          e.mode === 'mini' &&
          e.level === level &&
          e.skills.includes(skill),
      ) ??
      ALL_CERT_EXAMS.find((e) => e.cert === cert && e.skills.includes(skill)) ??
      ALL_CERT_EXAMS[0];

    const baseSection = fallbackTemplate.sections[0];
    const cloned: ExamSection = {
      ...baseSection,
      id: `${examId}-sec-1`,
      title: `${baseSection.title} · ${topic}`,
      subtitle: `${cert.toUpperCase()} ${bandRange} · ${topic}`,
    };

    if (skill === 'writing' && cloned.writingTasks?.[0]) {
      cloned.writingTasks = [
        {
          ...cloned.writingTasks[0],
          id: `${examId}-w-1`,
          title: `${cert.toUpperCase()} Writing — ${topic}`,
          lengthUnit: language === 'en' ? 'words' : 'chars',
          prompt:
            language === 'ja'
              ? `「${topic}」をテーマに、あなたの考えや経験を日本語で書いてください（${bandRange}レベル）。`
              : language === 'zh'
                ? `请围绕“${topic}”这一主题，用汉语谈谈你的看法或亲身经历（${bandRange}水平）。`
                : `Write an IELTS essay discussing the importance, benefits, and challenges of "${topic}" in modern society. Give clear reasons and relevant examples.`,
        },
      ];
    }

    if (skill === 'speaking' && cloned.speakingPrompts?.[0]) {
      cloned.speakingPrompts = [
        {
          ...cloned.speakingPrompts[0],
          id: `${examId}-s-1`,
          title: `${cert.toUpperCase()} Speaking — ${topic}`,
          question:
            language === 'ja'
              ? `「${topic}」について、あなたの意見や体験を日本語で話してください。`
              : language === 'zh'
                ? `请用汉语谈谈你对“${topic}”的看法，并举一个具体的例子。`
                : `Describe your perspective or a memorable experience related to "${topic}". Why is it important today?`,
        },
      ];
    }

    return cloned;
  }
}
