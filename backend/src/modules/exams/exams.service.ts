import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { UsersService } from '../users/users.service';
import {
  ALL_CERT_EXAMS,
  ALL_EXAM_LEVELS,
  CERT_METAS,
  CERT_META_BY_ID,
  EXAM_BY_ID,
  LEVEL_BY_ID,
} from './data/ielts-exams.index';
import type {
  GenerateCustomExamDto,
  SpeakingAnswerDto,
  SubmitExamDto,
  TranscribeSpeakingAudioDto,
} from './dto/exams.dto';
import { ExamGeneratorService } from './exam-generator.service';
import { ExamGraderService } from './exam-grader.service';
import {
  certLanguageOf,
  computeOverallFromSkillAverages,
  computeSkillAverages,
  convertBandToCertScore,
  normalizeAnswer,
  objectiveRatioToIeltsBand,
  roundIeltsBand,
} from './exam-scoring.util';
import type {
  ExamCatalogSummary,
  ExamCertType,
  ExamLevelId,
  ExamMode,
  ExamSection,
  ExamSkill,
  ExamTemplate,
  GradedObjectiveItem,
  GradedSpeakingItem,
  GradedWritingItem,
  SkillScoreSummary,
} from './exams.types';
import { CustomExam, CustomExamDocument } from './schemas/custom-exam.schema';
import {
  ExamAttempt,
  ExamAttemptDocument,
} from './schemas/exam-attempt.schema';

/**
 * Orchestrates Certification Exam catalog, taking flow, submission, and history
 * across IELTS (EN), JLPT (JA), and HSK (ZH).
 *
 * Grading lives in `ExamGraderService`; AI exam creation lives in `ExamGeneratorService`.
 */
@Injectable()
export class ExamsService {
  constructor(
    @InjectModel(ExamAttempt.name)
    private readonly attemptModel: Model<ExamAttemptDocument>,
    @InjectModel(CustomExam.name)
    private readonly customExamModel: Model<CustomExamDocument>,
    private readonly usersService: UsersService,
    private readonly graderService: ExamGraderService,
    private readonly generatorService: ExamGeneratorService,
  ) {}

  async listCatalog(
    userId: string | undefined,
    filters: {
      cert?: ExamCertType;
      level?: ExamLevelId;
      mode?: ExamMode;
      skill?: ExamSkill;
      q?: string;
    },
  ) {
    const activeCert: ExamCertType = filters.cert ?? 'ielts';
    const certMeta = CERT_META_BY_ID.get(activeCert) ?? CERT_METAS[0];

    let customExams: ExamTemplate[] = [];
    let attempts: Array<{
      examId: string;
      cert?: ExamCertType;
      overallBand: number;
      overallScore?: number;
      skillScores: SkillScoreSummary[];
      completedAt: Date;
    }> = [];

    if (userId) {
      const objectUserId = new Types.ObjectId(userId);
      const [customDocs, attemptDocs] = await Promise.all([
        this.customExamModel
          .find({ userId: objectUserId })
          .sort({ createdAt: -1 })
          .limit(40)
          .lean()
          .exec(),
        this.attemptModel
          .find({ userId: objectUserId })
          .select('examId cert overallBand overallScore skillScores completedAt')
          .sort({ completedAt: -1 })
          .limit(200)
          .lean()
          .exec(),
      ]);

      customExams = customDocs.map((doc) => ({
        id: doc.examId,
        cert: doc.cert || 'ielts',
        language: doc.language || certLanguageOf(doc.cert || 'ielts'),
        mode: doc.mode,
        level: doc.level,
        bandRange: doc.bandRange,
        cefr: doc.cefr,
        skills: doc.skills,
        title: doc.title,
        titleVi: doc.titleVi,
        descriptionVi: doc.descriptionVi,
        descriptionEn: doc.descriptionEn,
        topic: doc.topic,
        durationMinutes: doc.durationMinutes,
        questionCount: doc.questionCount,
        isAiGenerated: true,
        sections: doc.sections,
      }));
      attempts = attemptDocs;
    }

    const bestByExam = new Map<
      string,
      { bestBand: number; bestScore: number; count: number }
    >();
    for (const att of attempts) {
      const cert = att.cert || 'ielts';
      const scoreVal =
        typeof att.overallScore === 'number' && att.overallScore > 0
          ? att.overallScore
          : convertBandToCertScore(cert, att.overallBand);
      const prev = bestByExam.get(att.examId);
      if (!prev) {
        bestByExam.set(att.examId, {
          bestBand: att.overallBand,
          bestScore: scoreVal,
          count: 1,
        });
      } else {
        bestByExam.set(att.examId, {
          bestBand: Math.max(prev.bestBand, att.overallBand),
          bestScore: Math.max(prev.bestScore, scoreVal),
          count: prev.count + 1,
        });
      }
    }

    const allExams = [...customExams, ...ALL_CERT_EXAMS];
    const queryLower = filters.q?.trim().toLowerCase() || '';

    const filtered: ExamCatalogSummary[] = allExams
      .filter((exam) => {
        if (exam.cert !== activeCert) return false;
        if (filters.level && exam.level !== filters.level) return false;
        if (filters.mode && exam.mode !== filters.mode) return false;
        if (filters.skill && !exam.skills.includes(filters.skill)) return false;
        if (queryLower) {
          const hay =
            `${exam.title} ${exam.titleVi} ${exam.topic} ${exam.descriptionVi} ${exam.descriptionEn} ${exam.bandRange}`.toLowerCase();
          if (!hay.includes(queryLower)) return false;
        }
        return true;
      })
      .map((exam) => {
        const stats = bestByExam.get(exam.id);
        return {
          id: exam.id,
          cert: exam.cert,
          language: exam.language ?? certLanguageOf(exam.cert),
          mode: exam.mode,
          level: exam.level,
          bandRange: exam.bandRange,
          cefr: exam.cefr,
          skills: exam.skills,
          title: exam.title,
          titleVi: exam.titleVi,
          descriptionVi: exam.descriptionVi,
          descriptionEn: exam.descriptionEn,
          topic: exam.topic,
          durationMinutes: exam.durationMinutes,
          questionCount: exam.questionCount,
          sectionCount: exam.sections.length,
          userBestBand: stats?.bestBand ?? null,
          userBestScore: stats?.bestScore ?? null,
          userAttemptCount: stats?.count ?? 0,
        };
      });

    const certAttempts = attempts.filter(
      (a) => (a.cert || 'ielts') === activeCert,
    );
    const skillBands = computeSkillAverages(certAttempts);
    const overallEstimatedBand = computeOverallFromSkillAverages(skillBands);
    const overallEstimatedScore =
      overallEstimatedBand !== null
        ? convertBandToCertScore(activeCert, overallEstimatedBand)
        : null;

    return {
      certs: CERT_METAS,
      activeCert: certMeta,
      levels: ALL_EXAM_LEVELS.filter((l) => l.cert === activeCert),
      allLevels: ALL_EXAM_LEVELS,
      exams: filtered,
      stats: {
        totalCatalogExams: allExams.filter((e) => e.cert === activeCert).length,
        totalAllCertsExams: allExams.length,
        completedAttempts: certAttempts.length,
        uniqueExamsCompleted: new Set(certAttempts.map((a) => a.examId)).size,
        overallEstimatedBand,
        overallEstimatedScore,
        maxScore: certMeta.maxScore,
        skillBands,
      },
    };
  }

  async getExamForTaking(examId: string, userId?: string) {
    const exam = await this.resolveExam(examId, userId);

    return {
      ...exam,
      language: exam.language ?? certLanguageOf(exam.cert),
      sections: exam.sections.map((section) => ({
        ...section,
        questions: section.questions?.map((q) => ({
          id: q.id,
          number: q.number,
          type: q.type,
          prompt: q.prompt,
          options: q.options,
        })),
        writingTasks: section.writingTasks?.map((t) => ({
          id: t.id,
          taskNumber: t.taskNumber,
          title: t.title,
          prompt: t.prompt,
          instructionVi: t.instructionVi,
          minWords: t.minWords,
          lengthUnit:
            t.lengthUnit ?? (exam.cert === 'ielts' ? 'words' : 'chars'),
          suggestedMinutes: t.suggestedMinutes,
          dataTable: t.dataTable,
          outlineHintsVi: t.outlineHintsVi,
          keyVocabulary: t.keyVocabulary,
        })),
        speakingPrompts: section.speakingPrompts?.map((s) => ({
          id: s.id,
          part: s.part,
          title: s.title,
          question: s.question,
          cueCardPoints: s.cueCardPoints,
          prepSeconds: s.prepSeconds,
          speakSeconds: s.speakSeconds,
          tipsVi: s.tipsVi,
          usefulPhrases: s.usefulPhrases,
        })),
      })),
    };
  }

  async submitExam(userId: string, examId: string, dto: SubmitExamDto) {
    const exam = await this.resolveExam(examId, userId);
    const certMeta = CERT_META_BY_ID.get(exam.cert) ?? CERT_METAS[0];
    const language = exam.language ?? certLanguageOf(exam.cert);
    const levelMeta = LEVEL_BY_ID.get(exam.level) ?? ALL_EXAM_LEVELS[0];
    const objectiveAnswers = dto.objectiveAnswers ?? {};
    const writingAnswers = dto.writingAnswers ?? {};
    const speakingMap = new Map<string, SpeakingAnswerDto>(
      (dto.speakingAnswers ?? []).map((item) => [item.promptId, item]),
    );
    const feedbackLang = dto.feedbackLanguage ?? 'vi';

    const objectiveResults: GradedObjectiveItem[] = [];
    const writingResults: GradedWritingItem[] = [];
    const speakingResults: GradedSpeakingItem[] = [];
    const skillScores: SkillScoreSummary[] = [];

    for (const section of exam.sections) {
      if (
        (section.skill === 'listening' || section.skill === 'reading') &&
        section.questions?.length
      ) {
        let correctCount = 0;
        for (const q of section.questions) {
          const rawUser = (objectiveAnswers[q.id] ?? '').trim();
          const normUser = normalizeAnswer(rawUser);
          const accepted = [q.correctAnswer, ...(q.acceptedAnswers ?? [])].map(
            normalizeAnswer,
          );
          const isCorrect = Boolean(normUser) && accepted.includes(normUser);
          if (isCorrect) correctCount += 1;

          objectiveResults.push({
            questionId: q.id,
            sectionId: section.id,
            skill: section.skill,
            number: q.number,
            prompt: q.prompt,
            userAnswer: rawUser,
            correctAnswer: q.correctAnswer,
            isCorrect,
            explanationVi: q.explanationVi,
            explanationEn: q.explanationEn,
            evidenceQuote: q.evidenceQuote,
          });
        }

        const total = section.questions.length;
        const ratio = total > 0 ? correctCount / total : 0;
        const band =
          exam.cert === 'ielts'
            ? objectiveRatioToIeltsBand(
                ratio,
                levelMeta.minBand,
                levelMeta.maxBand,
              )
            : roundIeltsBand(ratio * 9);

        skillScores.push({
          skill: section.skill,
          band,
          scaledScore: convertBandToCertScore(exam.cert, band),
          maxScaledScore: certMeta.maxScore,
          correctCount,
          totalCount: total,
          accuracyPercent: Math.round(ratio * 100),
        });
      }

      if (section.skill === 'writing' && section.writingTasks?.length) {
        const taskBands: number[] = [];
        for (const task of section.writingTasks) {
          const graded = await this.graderService.gradeWritingTask(
            exam.cert,
            language,
            task,
            (writingAnswers[task.id] ?? '').trim(),
            exam.bandRange,
            feedbackLang,
          );
          writingResults.push(graded);
          taskBands.push(graded.bandScore);
        }

        let writingBand = 0;
        if (exam.cert === 'ielts' && writingResults.length >= 2) {
          const t1 =
            writingResults.find((w) => w.taskNumber === 1)?.bandScore ??
            taskBands[0];
          const t2 =
            writingResults.find((w) => w.taskNumber === 2)?.bandScore ??
            taskBands[1];
          writingBand = roundIeltsBand((t1 + t2 * 2) / 3);
        } else if (taskBands.length > 0) {
          writingBand = roundIeltsBand(
            taskBands.reduce((a, b) => a + b, 0) / taskBands.length,
          );
        }

        skillScores.push({
          skill: 'writing',
          band: writingBand,
          scaledScore: convertBandToCertScore(exam.cert, writingBand),
          maxScaledScore: certMeta.maxScore,
        });
      }

      if (section.skill === 'speaking' && section.speakingPrompts?.length) {
        const promptBands: number[] = [];
        for (const prompt of section.speakingPrompts) {
          const graded = await this.graderService.gradeSpeakingPrompt(
            exam.cert,
            language,
            prompt,
            speakingMap.get(prompt.id),
            exam.bandRange,
            feedbackLang,
          );
          speakingResults.push(graded);
          promptBands.push(graded.bandScore);
        }

        const speakingBand =
          promptBands.length > 0
            ? roundIeltsBand(
                promptBands.reduce((a, b) => a + b, 0) / promptBands.length,
              )
            : 0;

        skillScores.push({
          skill: 'speaking',
          band: speakingBand,
          scaledScore: convertBandToCertScore(exam.cert, speakingBand),
          maxScaledScore: certMeta.maxScore,
        });
      }
    }

    const overallBand =
      skillScores.length > 0
        ? roundIeltsBand(
            skillScores.reduce((sum, s) => sum + s.band, 0) / skillScores.length,
          )
        : 0;
    const overallScore = convertBandToCertScore(exam.cert, overallBand);
    const passed = overallScore >= certMeta.passScore;

    const baseXp = exam.mode === 'full' ? 80 : 30;
    const bonusXp = Math.round(
      (overallBand / 9) * (exam.mode === 'full' ? 70 : 30),
    );
    const xpEarned = baseXp + bonusXp;

    const attempt = await this.attemptModel.create({
      userId: new Types.ObjectId(userId),
      examId: exam.id,
      examTitle: exam.title,
      examTitleVi: exam.titleVi,
      cert: exam.cert,
      language,
      mode: exam.mode,
      level: exam.level,
      bandRange: exam.bandRange,
      skills: exam.skills,
      overallBand,
      overallScore,
      maxScore: certMeta.maxScore,
      passed,
      skillScores,
      objectiveCorrect: objectiveResults.filter((r) => r.isCorrect).length,
      objectiveTotal: objectiveResults.length,
      durationSeconds: dto.durationSeconds ?? 0,
      xpEarned,
      objectiveResults,
      writingResults,
      speakingResults,
      completedAt: new Date(),
    });

    const user = await this.usersService.awardXpAndUpdateStreak(userId, xpEarned);

    return {
      attempt: attempt.toObject(),
      listeningTranscripts: exam.sections
        .filter((s) => s.skill === 'listening' && s.listeningScript?.length)
        .map((s) => ({
          sectionId: s.id,
          title: s.title,
          lines: s.listeningScript ?? [],
        })),
      xp: user.xp,
      streakCount: user.streakCount,
    };
  }

  async listUserAttempts(
    userId: string,
    cert?: ExamCertType,
  ): Promise<{
    attempts: Array<Record<string, unknown>>;
    stats: {
      totalAttempts: number;
      overallEstimatedBand: number | null;
      skillBands: Record<ExamSkill, number | null>;
    };
  }> {
    const query: Record<string, unknown> = {
      userId: new Types.ObjectId(userId),
    };
    if (cert) query.cert = cert;

    const attempts = await this.attemptModel
      .find(query)
      .sort({ completedAt: -1 })
      .limit(50)
      .lean()
      .exec();

    const normalizedAttempts = attempts.map((a) => {
      const c = a.cert || 'ielts';
      const meta = CERT_META_BY_ID.get(c) ?? CERT_METAS[0];
      const overallScore =
        typeof a.overallScore === 'number' && a.overallScore > 0
          ? a.overallScore
          : convertBandToCertScore(c, a.overallBand);
      return {
        ...a,
        cert: c,
        language: a.language || certLanguageOf(c),
        overallScore,
        maxScore: a.maxScore || meta.maxScore,
        passed:
          typeof a.passed === 'boolean'
            ? a.passed
            : overallScore >= meta.passScore,
      };
    });

    const skillBands = computeSkillAverages(normalizedAttempts);
    return {
      attempts: normalizedAttempts,
      stats: {
        totalAttempts: normalizedAttempts.length,
        overallEstimatedBand: computeOverallFromSkillAverages(skillBands),
        skillBands,
      },
    };
  }

  async getAttemptDetail(
    userId: string,
    attemptId: string,
  ): Promise<{
    attempt: Record<string, unknown>;
    listeningTranscripts: Array<{
      sectionId: string;
      title: string;
      lines: ExamSection['listeningScript'];
    }>;
  }> {
    if (!Types.ObjectId.isValid(attemptId)) {
      throw new BadRequestException('Invalid attempt ID');
    }
    const rawAttempt = await this.attemptModel
      .findOne({
        _id: new Types.ObjectId(attemptId),
        userId: new Types.ObjectId(userId),
      })
      .lean()
      .exec();

    if (!rawAttempt) {
      throw new NotFoundException('Exam attempt not found');
    }

    const c = rawAttempt.cert || 'ielts';
    const meta = CERT_META_BY_ID.get(c) ?? CERT_METAS[0];
    const overallScore =
      typeof rawAttempt.overallScore === 'number' && rawAttempt.overallScore > 0
        ? rawAttempt.overallScore
        : convertBandToCertScore(c, rawAttempt.overallBand);

    const attempt = {
      ...rawAttempt,
      cert: c,
      language: rawAttempt.language || certLanguageOf(c),
      overallScore,
      maxScore: rawAttempt.maxScore || meta.maxScore,
      passed:
        typeof rawAttempt.passed === 'boolean'
          ? rawAttempt.passed
          : overallScore >= meta.passScore,
    };

    let listeningTranscripts: Array<{
      sectionId: string;
      title: string;
      lines: ExamSection['listeningScript'];
    }> = [];
    try {
      const exam = await this.resolveExam(attempt.examId, userId);
      listeningTranscripts = exam.sections
        .filter((s) => s.skill === 'listening' && s.listeningScript?.length)
        .map((s) => ({
          sectionId: s.id,
          title: s.title,
          lines: s.listeningScript ?? [],
        }));
    } catch {
      // Custom exam may no longer exist
    }

    return { attempt, listeningTranscripts };
  }

  transcribeSpeakingAudio(dto: TranscribeSpeakingAudioDto) {
    return this.graderService.transcribeSpeakingAudio(dto);
  }

  generateCustomExam(userId: string, dto: GenerateCustomExamDto) {
    return this.generatorService.generateCustomExam(userId, dto);
  }

  private async resolveExam(
    examId: string,
    userId?: string,
  ): Promise<ExamTemplate> {
    const builtIn = EXAM_BY_ID.get(examId);
    if (builtIn) return builtIn;

    const query: Record<string, unknown> = { examId };
    if (userId) query.userId = new Types.ObjectId(userId);
    const custom = await this.customExamModel.findOne(query).lean().exec();
    if (!custom) {
      throw new NotFoundException(`Exam "${examId}" not found`);
    }

    return {
      id: custom.examId,
      cert: custom.cert || 'ielts',
      language: custom.language || certLanguageOf(custom.cert || 'ielts'),
      mode: custom.mode,
      level: custom.level,
      bandRange: custom.bandRange,
      cefr: custom.cefr,
      skills: custom.skills,
      title: custom.title,
      titleVi: custom.titleVi,
      descriptionVi: custom.descriptionVi,
      descriptionEn: custom.descriptionEn,
      topic: custom.topic,
      durationMinutes: custom.durationMinutes,
      questionCount: custom.questionCount,
      isAiGenerated: true,
      sections: custom.sections,
    };
  }
}
