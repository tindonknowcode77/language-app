import { Injectable } from '@nestjs/common';
import { GeminiPart, GeminiService } from '../../common/ai/gemini.service';
import type {
  SpeakingAnswerDto,
  TranscribeSpeakingAudioDto,
} from './dto/exams.dto';
import { clampBand, measureLength, roundIeltsBand } from './exam-scoring.util';
import type {
  ExamCertType,
  ExamLanguage,
  GradedSpeakingItem,
  GradedWritingItem,
  SpeakingCriteriaScore,
  SpeakingPrompt,
  WritingCriteriaScore,
  WritingTask,
} from './exams.types';

const LINKERS_BY_LANG: Record<ExamLanguage, string[]> = {
  en: [
    'however',
    'moreover',
    'furthermore',
    'although',
    'whereas',
    'consequently',
    'therefore',
    'nevertheless',
    'in conclusion',
    'firstly',
    'secondly',
    'overall',
  ],
  ja: [
    'しかし',
    '一方で',
    'したがって',
    'また',
    'さらに',
    'そのため',
    'まず',
    '第一に',
    '第二に',
    'けれども',
    'だから',
  ],
  zh: [
    '虽然',
    '但是',
    '然而',
    '此外',
    '首先',
    '其次',
    '因此',
    '所以',
    '一方面',
    '另一方面',
    '总而言之',
    '归根结底',
  ],
};

/**
 * Handles Writing grading, Speaking grading, and Speaking audio transcription
 * across IELTS (EN), JLPT (JA), and HSK (ZH) using Gemini with heuristic fallback.
 */
@Injectable()
export class ExamGraderService {
  constructor(private readonly geminiService: GeminiService) {}

  async transcribeSpeakingAudio(
    dto: TranscribeSpeakingAudioDto,
  ): Promise<{ transcript: string; provider: 'gemini' | 'fallback' }> {
    if (!this.geminiService.isConfigured()) {
      return { transcript: '', provider: 'fallback' };
    }

    const cleanBase64 = dto.audioBase64
      .replace(/^data:[^,]+,/, '')
      .replace(/\s+/g, '');
    const normalizedMime = dto.mimeType.split(';')[0].trim() || 'audio/webm';

    const langLabel =
      dto.language === 'ja'
        ? 'Japanese (日本語)'
        : dto.language === 'zh'
          ? 'Mandarin Chinese (简体中文)'
          : 'English';

    const prompt = [
      `You are a ${langLabel} certification speaking transcription engine.`,
      dto.question ? `Examiner prompt: "${dto.question}"` : '',
      `Transcribe verbatim what the candidate says in ${langLabel}. Do not correct errors.`,
      'Return ONLY valid JSON: {"transcript": "..."}.',
    ]
      .filter(Boolean)
      .join('\n');

    const parsed = await this.geminiService.generateJson<{
      transcript?: string;
    }>({
      parts: [
        { text: prompt },
        { inlineData: { mimeType: normalizedMime, data: cleanBase64 } },
      ],
      timeoutMs: 30000,
      context: 'exam-transcribe',
    });

    return {
      transcript: parsed?.transcript?.trim() || '',
      provider: parsed ? 'gemini' : 'fallback',
    };
  }

  async gradeWritingTask(
    cert: ExamCertType,
    language: ExamLanguage,
    task: WritingTask,
    essay: string,
    levelLabel: string,
    feedbackLanguage: 'vi' | 'en',
  ): Promise<GradedWritingItem> {
    const unit: 'words' | 'chars' =
      task.lengthUnit ?? (language === 'en' ? 'words' : 'chars');
    const lengthCount = measureLength(essay, unit);
    const minValid = unit === 'chars' ? 20 : 15;

    if (lengthCount < minValid) {
      const score = lengthCount === 0 ? 0 : 2.5;
      return {
        taskId: task.id,
        taskNumber: task.taskNumber,
        title: task.title,
        userEssay: essay,
        wordCount: lengthCount,
        minWords: task.minWords,
        lengthUnit: unit,
        bandScore: score,
        criteria: {
          taskResponse: score,
          coherenceCohesion: score,
          lexicalResource: score,
          grammaticalRange: score,
        },
        strengthsVi: [],
        improvementsVi: [
          `Bài viết quá ngắn (${lengthCount}/${task.minWords} ${unit === 'chars' ? 'ký tự' : 'từ'} tối thiểu). Hãy viết đầy đủ ý và bố cục rõ ràng.`,
        ],
        correctedExcerpts: [],
        overallFeedbackVi:
          lengthCount === 0
            ? 'Bạn chưa nộp nội dung cho bài viết này. Hãy tham khảo bài mẫu bên dưới và thử viết lại nhé.'
            : 'Bài viết hiện chưa đạt độ dài tối thiểu để đánh giá đủ 4 tiêu chí chấm điểm.',
        modelAnswer: task.modelAnswer,
        provider: 'heuristic',
      };
    }

    if (this.geminiService.isConfigured()) {
      const feedbackLangName =
        feedbackLanguage === 'en' ? 'English' : 'Vietnamese';
      const examinerRole =
        cert === 'jlpt'
          ? `certified Japanese JLPT (${levelLabel}) Composition Examiner`
          : cert === 'hsk'
            ? `certified Chinese HSK (${levelLabel}) Writing Examiner`
            : `certified IELTS Writing Examiner grading Task ${task.taskNumber} (target Band ${levelLabel})`;

      const prompt = [
        `You are a ${examinerRole}.`,
        `Prompt: ${task.prompt}`,
        task.dataTable
          ? `Data Table (${task.dataTable.caption}): ${JSON.stringify(task.dataTable)}`
          : '',
        `Minimum length: ${task.minWords} ${unit}. Candidate length: ${lengthCount} ${unit}.`,
        `Candidate Essay:\n"""\n${essay}\n"""`,
        `Score strictly on a 1.0–9.0 normalized mastery scale (0.5 increments) across 4 criteria: taskResponse, coherenceCohesion, lexicalResource, grammaticalRange.`,
        `Write strengthsVi, improvementsVi, overallFeedbackVi, and reasonVi in ${feedbackLangName}.`,
        `Provide up to 3 specific correctedExcerpts rewritten more naturally in ${language === 'ja' ? 'Japanese' : language === 'zh' ? 'Simplified Chinese' : 'English'}.`,
        `Return ONLY valid JSON: {"criteria":{"taskResponse":6.5,"coherenceCohesion":6.5,"lexicalResource":6.0,"grammaticalRange":6.0},"strengthsVi":["..."],"improvementsVi":["..."],"correctedExcerpts":[{"original":"...","improved":"...","reasonVi":"..."}],"overallFeedbackVi":"..."}`,
      ]
        .filter(Boolean)
        .join('\n');

      const ai = await this.geminiService.generateJson<{
        criteria?: Partial<WritingCriteriaScore>;
        strengthsVi?: string[];
        improvementsVi?: string[];
        correctedExcerpts?: Array<{
          original: string;
          improved: string;
          reasonVi: string;
        }>;
        overallFeedbackVi?: string;
      }>({
        parts: [{ text: prompt }],
        timeoutMs: 30000,
        context: 'exam-writing-grade',
      });

      if (ai?.criteria) {
        const criteria: WritingCriteriaScore = {
          taskResponse: clampBand(ai.criteria.taskResponse, 6.0),
          coherenceCohesion: clampBand(ai.criteria.coherenceCohesion, 6.0),
          lexicalResource: clampBand(ai.criteria.lexicalResource, 6.0),
          grammaticalRange: clampBand(ai.criteria.grammaticalRange, 6.0),
        };
        const bandScore = roundIeltsBand(
          (criteria.taskResponse +
            criteria.coherenceCohesion +
            criteria.lexicalResource +
            criteria.grammaticalRange) /
            4,
        );

        return {
          taskId: task.id,
          taskNumber: task.taskNumber,
          title: task.title,
          userEssay: essay,
          wordCount: lengthCount,
          minWords: task.minWords,
          lengthUnit: unit,
          bandScore,
          criteria,
          strengthsVi: Array.isArray(ai.strengthsVi)
            ? ai.strengthsVi.slice(0, 4)
            : [],
          improvementsVi: Array.isArray(ai.improvementsVi)
            ? ai.improvementsVi.slice(0, 4)
            : [],
          correctedExcerpts: Array.isArray(ai.correctedExcerpts)
            ? ai.correctedExcerpts.slice(0, 3)
            : [],
          overallFeedbackVi:
            ai.overallFeedbackVi ||
            'Bài viết đã được AI giám khảo chấm theo 4 tiêu chí chính thức.',
          modelAnswer: task.modelAnswer,
          provider: 'gemini',
        };
      }
    }

    return this.gradeWritingHeuristic(language, task, essay, lengthCount, unit);
  }

  async gradeSpeakingPrompt(
    cert: ExamCertType,
    language: ExamLanguage,
    promptItem: SpeakingPrompt,
    answer: SpeakingAnswerDto | undefined,
    levelLabel: string,
    feedbackLanguage: 'vi' | 'en',
  ): Promise<GradedSpeakingItem> {
    const rawTranscript = (answer?.transcript ?? '').trim();
    const hasAudio = Boolean(answer?.audioBase64?.trim());
    const unit: 'words' | 'chars' = language === 'en' ? 'words' : 'chars';

    if (!rawTranscript && !hasAudio) {
      return {
        promptId: promptItem.id,
        part: promptItem.part,
        title: promptItem.title,
        question: promptItem.question,
        transcript: '',
        wordCount: 0,
        bandScore: 0,
        criteria: {
          fluencyCoherence: 0,
          lexicalResource: 0,
          grammaticalRange: 0,
          pronunciation: 0,
        },
        strengthsVi: [],
        improvementsVi: [
          'Bạn chưa ghi âm hoặc nhập câu trả lời cho câu hỏi Speaking này.',
        ],
        overallFeedbackVi:
          'Hãy thử bấm ghi âm và trả lời theo gợi ý, sau đó nghe và so sánh với câu trả lời mẫu.',
        modelAnswer: promptItem.modelAnswer,
        provider: 'heuristic',
      };
    }

    if (this.geminiService.isConfigured()) {
      const feedbackLangName =
        feedbackLanguage === 'en' ? 'English' : 'Vietnamese';
      const certTitle =
        cert === 'jlpt'
          ? `Japanese JLPT (${levelLabel}) Speaking Examiner`
          : cert === 'hsk'
            ? `Mandarin Chinese HSKK / ${levelLabel} Oral Examiner`
            : `IELTS Speaking Examiner (Band ${levelLabel})`;

      const promptText = [
        `You are a certified ${certTitle}.`,
        `Question: ${promptItem.question}`,
        promptItem.cueCardPoints?.length
          ? `Key Points:\n- ${promptItem.cueCardPoints.join('\n- ')}`
          : '',
        hasAudio
          ? `Listen carefully to the candidate audio recording in ${language === 'ja' ? 'Japanese' : language === 'zh' ? 'Mandarin Chinese' : 'English'}. Transcribe verbatim into "transcript" and grade Pronunciation directly from audio.`
          : `Candidate Transcript:\n"""\n${rawTranscript}\n"""`,
        `Grade strictly on a 1.0–9.0 normalized scale (0.5 increments) across 4 criteria: fluencyCoherence, lexicalResource, grammaticalRange, pronunciation.`,
        `Write strengthsVi, improvementsVi, and overallFeedbackVi in ${feedbackLangName}.`,
        `Return ONLY valid JSON: {"transcript":"...","criteria":{"fluencyCoherence":6.5,"lexicalResource":6.5,"grammaticalRange":6.0,"pronunciation":6.5},"strengthsVi":["..."],"improvementsVi":["..."],"overallFeedbackVi":"..."}`,
      ]
        .filter(Boolean)
        .join('\n');

      const parts: GeminiPart[] = [{ text: promptText }];
      if (hasAudio && answer?.audioBase64) {
        const cleanBase64 = answer.audioBase64
          .replace(/^data:[^,]+,/, '')
          .replace(/\s+/g, '');
        const normalizedMime =
          (answer.mimeType || 'audio/webm').split(';')[0].trim() || 'audio/webm';
        parts.push({
          inlineData: { mimeType: normalizedMime, data: cleanBase64 },
        });
      }

      const ai = await this.geminiService.generateJson<{
        transcript?: string;
        criteria?: Partial<SpeakingCriteriaScore>;
        strengthsVi?: string[];
        improvementsVi?: string[];
        overallFeedbackVi?: string;
      }>({
        parts,
        timeoutMs: 30000,
        context: 'exam-speaking-grade',
      });

      if (ai?.criteria) {
        const finalTranscript = ai.transcript?.trim() || rawTranscript;
        const criteria: SpeakingCriteriaScore = {
          fluencyCoherence: clampBand(ai.criteria.fluencyCoherence, 6.0),
          lexicalResource: clampBand(ai.criteria.lexicalResource, 6.0),
          grammaticalRange: clampBand(ai.criteria.grammaticalRange, 6.0),
          pronunciation: clampBand(ai.criteria.pronunciation, 6.0),
        };
        const bandScore = roundIeltsBand(
          (criteria.fluencyCoherence +
            criteria.lexicalResource +
            criteria.grammaticalRange +
            criteria.pronunciation) /
            4,
        );

        return {
          promptId: promptItem.id,
          part: promptItem.part,
          title: promptItem.title,
          question: promptItem.question,
          transcript: finalTranscript,
          wordCount: measureLength(finalTranscript, unit),
          bandScore,
          criteria,
          strengthsVi: Array.isArray(ai.strengthsVi)
            ? ai.strengthsVi.slice(0, 4)
            : [],
          improvementsVi: Array.isArray(ai.improvementsVi)
            ? ai.improvementsVi.slice(0, 4)
            : [],
          overallFeedbackVi:
            ai.overallFeedbackVi ||
            'Câu trả lời Speaking đã được AI giám khảo chấm điểm chi tiết.',
          modelAnswer: promptItem.modelAnswer,
          provider: 'gemini',
        };
      }
    }

    return this.gradeSpeakingHeuristic(promptItem, rawTranscript, unit);
  }

  private gradeWritingHeuristic(
    language: ExamLanguage,
    task: WritingTask,
    essay: string,
    lengthCount: number,
    unit: 'words' | 'chars',
  ): GradedWritingItem {
    const paragraphs = essay
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);
    const sentences = essay
      .split(/[.!?。！？]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const lower = essay.toLowerCase();
    const linkers = LINKERS_BY_LANG[language];
    const linkerHits = linkers.filter((l) => lower.includes(l)).length;
    const lengthRatio = Math.min(1.15, lengthCount / Math.max(1, task.minWords));

    const uniqueRatio =
      unit === 'chars'
        ? new Set(essay.replace(/\s+/g, '').split('')).size /
          Math.max(1, lengthCount)
        : new Set(
            lower
              .replace(/[^a-z\s'-]/g, ' ')
              .split(/\s+/)
              .filter(Boolean),
          ).size / Math.max(1, lengthCount);

    const taskResponse = roundIeltsBand(
      Math.min(8.0, 3.5 + lengthRatio * 3.0 + (paragraphs.length >= 2 ? 0.5 : 0)),
    );
    const coherenceCohesion = roundIeltsBand(
      Math.min(
        8.0,
        3.5 +
          Math.min(paragraphs.length, 4) * 0.6 +
          Math.min(linkerHits, 5) * 0.35,
      ),
    );
    const lexicalResource = roundIeltsBand(
      Math.min(8.0, 3.5 + uniqueRatio * 5.0),
    );
    const grammaticalRange = roundIeltsBand(
      Math.min(8.0, 4.0 + Math.min(sentences.length, 8) * 0.35),
    );
    const bandScore = roundIeltsBand(
      (taskResponse + coherenceCohesion + lexicalResource + grammaticalRange) / 4,
    );

    const unitLabel = unit === 'chars' ? 'ký tự' : 'từ';
    const strengthsVi: string[] = [];
    const improvementsVi: string[] = [];

    if (lengthCount >= task.minWords) {
      strengthsVi.push(
        `Đạt đủ yêu cầu độ dài (${lengthCount}/${task.minWords} ${unitLabel}).`,
      );
    } else {
      improvementsVi.push(
        `Cần viết thêm khoảng ${task.minWords - lengthCount} ${unitLabel} để triển khai ý đầy đủ hơn.`,
      );
    }

    if (paragraphs.length >= 2) {
      strengthsVi.push(`Bố cục chia ${paragraphs.length} đoạn rõ ràng.`);
    } else {
      improvementsVi.push(
        'Nên tách thành 3–4 đoạn rõ ràng (Mở bài, Thân bài, Kết bài) để tăng tính mạch lạc.',
      );
    }

    if (linkerHits >= 2) {
      strengthsVi.push('Có sử dụng các từ nối liên kết lập luận tự nhiên.');
    } else {
      improvementsVi.push(
        `Nên bổ sung các từ nối tự nhiên như: ${linkers.slice(0, 4).join('、')}.`,
      );
    }

    improvementsVi.push(
      `Tham khảo bài mẫu bên dưới và học thêm cụm từ ghi điểm: ${task.keyVocabulary.slice(0, 3).join(' · ')}.`,
    );

    return {
      taskId: task.id,
      taskNumber: task.taskNumber,
      title: task.title,
      userEssay: essay,
      wordCount: lengthCount,
      minWords: task.minWords,
      lengthUnit: unit,
      bandScore,
      criteria: {
        taskResponse,
        coherenceCohesion,
        lexicalResource,
        grammaticalRange,
      },
      strengthsVi,
      improvementsVi,
      correctedExcerpts: [],
      overallFeedbackVi: `Đánh giá ước tính đạt ${bandScore.toFixed(1)}/9.0 (${lengthCount} ${unitLabel}, ${paragraphs.length} đoạn). Hãy đối chiếu trực tiếp với bài mẫu bên dưới để nâng cao chất lượng diễn đạt.`,
      modelAnswer: task.modelAnswer,
      provider: 'heuristic',
    };
  }

  private gradeSpeakingHeuristic(
    promptItem: SpeakingPrompt,
    rawTranscript: string,
    unit: 'words' | 'chars',
  ): GradedSpeakingItem {
    const lengthCount = measureLength(rawTranscript, unit);
    const targetLen =
      unit === 'chars'
        ? promptItem.part === 2
          ? 120
          : 70
        : promptItem.part === 2
          ? 120
          : 55;
    const ratio = Math.min(1.15, lengthCount / Math.max(1, targetLen));

    const fluencyCoherence = roundIeltsBand(Math.min(8.0, 3.5 + ratio * 3.5));
    const lexicalResource = roundIeltsBand(Math.min(8.0, 4.0 + ratio * 3.0));
    const grammaticalRange = roundIeltsBand(Math.min(8.0, 4.0 + ratio * 2.5));
    const pronunciation = roundIeltsBand(Math.min(7.5, 4.5 + ratio * 2.0));
    const bandScore = roundIeltsBand(
      (fluencyCoherence + lexicalResource + grammaticalRange + pronunciation) / 4,
    );
    const unitLabel = unit === 'chars' ? 'ký tự' : 'từ';

    return {
      promptId: promptItem.id,
      part: promptItem.part,
      title: promptItem.title,
      question: promptItem.question,
      transcript: rawTranscript || '(Đã gửi bản ghi âm)',
      wordCount: lengthCount,
      bandScore,
      criteria: {
        fluencyCoherence,
        lexicalResource,
        grammaticalRange,
        pronunciation,
      },
      strengthsVi:
        lengthCount >= targetLen
          ? [`Trả lời có độ dài tốt (${lengthCount} ${unitLabel}), diễn đạt được ý chính.`]
          : ['Đã trả lời đúng trọng tâm câu hỏi giám khảo.'],
      improvementsVi: [
        lengthCount < targetLen
          ? `Nên mở rộng câu trả lời lên khoảng ${targetLen}+ ${unitLabel} với ví dụ cụ thể.`
          : 'Luyện thêm ngữ điệu tự nhiên và liên kết câu trôi chảy hơn.',
        `Thử áp dụng các cụm từ ghi điểm: ${promptItem.usefulPhrases.slice(0, 3).join(' · ')}`,
      ],
      overallFeedbackVi: `Ước tính đạt ${bandScore.toFixed(1)}/9.0 cho phần nói. Hãy nghe và đọc đuổi theo câu trả lời mẫu để tăng phản xạ tự nhiên.`,
      modelAnswer: promptItem.modelAnswer,
      provider: 'heuristic',
    };
  }
}
