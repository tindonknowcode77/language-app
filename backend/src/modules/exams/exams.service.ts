import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { UsersService } from '../users/users.service';
import {
  ALL_CERT_EXAMS,
  ALL_EXAM_LEVELS,
  CERT_METAS,
  CERT_META_BY_ID,
  LEVEL_BY_ID,
} from './data/ielts-exams.index';
import type {
  CreateAdminExamDto,
  UpdateAdminExamDto,
} from './dto/admin-exams.dto';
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
import { Exam, ExamDocument } from './schemas/exam.schema';
import {
  ExamAttempt,
  ExamAttemptDocument,
} from './schemas/exam-attempt.schema';

function computeSectionStats(sections: ExamSection[]) {
  const skills = Array.from(
    new Set(sections.map((s) => s.skill)),
  ) as ExamSkill[];
  const totalDuration = sections.reduce(
    (sum, s) => sum + Math.max(1, Number(s.durationMinutes) || 10),
    0,
  );
  const questionCount = sections.reduce((sum, s) => {
    const q = s.questions?.length ?? 0;
    const w = s.writingTasks?.length ?? 0;
    const sp = s.speakingPrompts?.length ?? 0;
    return sum + q + w + sp;
  }, 0);
  return {
    skills: skills.length > 0 ? skills : (['reading'] as ExamSkill[]),
    totalDuration: Math.max(1, totalDuration),
    questionCount: Math.max(1, questionCount),
  };
}

function docToTemplate(doc: Exam): ExamTemplate {
  return {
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
    descriptionVi: doc.descriptionVi || '',
    descriptionEn: doc.descriptionEn || '',
    topic: doc.topic || '',
    durationMinutes: doc.durationMinutes,
    questionCount: doc.questionCount,
    sections: doc.sections || [],
  };
}

/**
 * Orchestrates Certification Exams stored in MongoDB (`exams`, `customexams`, `examattempts`)
 * with automatic first-run seeding and full Admin CRUD.
 */
@Injectable()
export class ExamsService implements OnModuleInit {
  private readonly logger = new Logger(ExamsService.name);

  constructor(
    @InjectModel(Exam.name)
    private readonly examModel: Model<ExamDocument>,
    @InjectModel(ExamAttempt.name)
    private readonly attemptModel: Model<ExamAttemptDocument>,
    @InjectModel(CustomExam.name)
    private readonly customExamModel: Model<CustomExamDocument>,
    private readonly usersService: UsersService,
    private readonly graderService: ExamGraderService,
    private readonly generatorService: ExamGeneratorService,
  ) {}

  /**
   * Automatically seeds starter exams into MongoDB if the `exams` collection is empty,
   * and migrates legacy seeded JLPT exams (writing/speaking -> vocabulary/grammar).
   */
  async onModuleInit(): Promise<void> {
    try {
      const existingCount = await this.examModel.estimatedDocumentCount().exec();
      if (existingCount === 0) {
        const res = await this.seedDefaultExams(false);
        this.logger.log(
          `Seeded ${res.insertedCount} starter certification exams (IELTS, JLPT, HSK) into MongoDB.`,
        );
        return;
      }

      // Migrate legacy seeded JLPT exams to official 4 skills (vocabulary, grammar, reading, listening)
      const hasLegacyJlpt = await this.examModel.exists({
        cert: 'jlpt',
        isSeeded: true,
        skills: { $in: ['writing', 'speaking'] },
      });
      if (hasLegacyJlpt) {
        await this.migrateSeededJlptSkills();
      }
    } catch (err) {
      this.logger.warn(
        `Exam auto-seed skipped: ${err instanceof Error ? err.message : String(err)}`,
      );
    }
  }

  /** Replaces legacy seeded JLPT writing/speaking docs with official Vocabulary & Kanji + Grammar docs. */
  private async migrateSeededJlptSkills(): Promise<void> {
    await this.examModel.deleteMany({
      cert: 'jlpt',
      isSeeded: true,
      examId: /-mini-(writing|speaking)$/,
    });

    const jlptTemplates = ALL_CERT_EXAMS.filter((e) => e.cert === 'jlpt');
    let migrated = 0;
    for (const exam of jlptTemplates) {
      await this.examModel.updateOne(
        { examId: exam.id },
        {
          $set: {
            examId: exam.id,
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
            isPublished: true,
            isSeeded: true,
            sections: exam.sections,
          },
        },
        { upsert: true },
      );
      migrated += 1;
    }
    this.logger.log(
      `Migrated ${migrated} seeded JLPT exams in MongoDB to official 4 skills (vocabulary, grammar, reading, listening).`,
    );
  }

  /**
   * Inserts any missing starter exams into MongoDB.
   * When `overwriteExisting` is false (default), admin-edited exams are untouched.
   */
  async seedDefaultExams(overwriteExisting = false): Promise<{
    insertedCount: number;
    updatedCount: number;
    totalInDb: number;
  }> {
    let insertedCount = 0;
    let updatedCount = 0;

    for (const exam of ALL_CERT_EXAMS) {
      const payload = {
        examId: exam.id,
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
        isPublished: true,
        isSeeded: true,
        sections: exam.sections,
      };

      if (overwriteExisting) {
        const res = await this.examModel.updateOne(
          { examId: exam.id },
          { $set: payload },
          { upsert: true },
        );
        if (res.upsertedCount > 0) insertedCount += 1;
        else if (res.modifiedCount > 0) updatedCount += 1;
      } else {
        const res = await this.examModel.updateOne(
          { examId: exam.id },
          { $setOnInsert: payload },
          { upsert: true },
        );
        if (res.upsertedCount > 0) insertedCount += 1;
      }
    }

    const totalInDb = await this.examModel.countDocuments().exec();
    return { insertedCount, updatedCount, totalInDb };
  }

  // ==================== USER CATALOG & EXAM FLOW ====================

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

    const dbQuery: Record<string, unknown> = {
      cert: activeCert,
      isPublished: true,
    };
    if (filters.level) dbQuery.level = filters.level;
    if (filters.mode) dbQuery.mode = filters.mode;
    if (filters.skill) dbQuery.skills = filters.skill;

    const [dbExams, totalCertCount, totalAllCount] = await Promise.all([
      this.examModel
        .find(dbQuery)
        .sort({ isSeeded: 1, mode: 1, createdAt: 1 })
        .lean()
        .exec(),
      this.examModel.countDocuments({ cert: activeCert, isPublished: true }),
      this.examModel.countDocuments({ isPublished: true }),
    ]);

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
      const customQuery: Record<string, unknown> = {
        userId: objectUserId,
        cert: activeCert,
      };
      if (filters.level) customQuery.level = filters.level;
      if (filters.mode) customQuery.mode = filters.mode;
      if (filters.skill) customQuery.skills = filters.skill;

      const [customDocs, attemptDocs] = await Promise.all([
        this.customExamModel
          .find(customQuery)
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

    const combined = [...customExams, ...dbExams.map(docToTemplate)];
    const queryLower = filters.q?.trim().toLowerCase() || '';

    const filtered: ExamCatalogSummary[] = combined
      .filter((exam) => {
        if (!queryLower) return true;
        const hay =
          `${exam.title} ${exam.titleVi} ${exam.topic} ${exam.descriptionVi} ${exam.descriptionEn} ${exam.bandRange}`.toLowerCase();
        return hay.includes(queryLower);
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
        totalCatalogExams: totalCertCount + customExams.length,
        totalAllCertsExams: totalAllCount + customExams.length,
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
        (section.skill === 'listening' ||
          section.skill === 'reading' ||
          section.skill === 'vocabulary' ||
          section.skill === 'grammar') &&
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
      // Exam may have been deleted
    }

    return { attempt, listeningTranscripts };
  }

  transcribeSpeakingAudio(dto: TranscribeSpeakingAudioDto) {
    return this.graderService.transcribeSpeakingAudio(dto);
  }

  generateCustomExam(userId: string, dto: GenerateCustomExamDto) {
    return this.generatorService.generateCustomExam(userId, dto);
  }

  // ==================== ADMIN EXAM CRUD ====================

  async listAdminExams(filters: {
    cert?: ExamCertType;
    level?: ExamLevelId;
    mode?: ExamMode;
    q?: string;
  }): Promise<{
    items: Array<Record<string, unknown>>;
    levels: typeof ALL_EXAM_LEVELS;
    stats: {
      total: number;
      published: number;
      draft: number;
      byCert: Record<ExamCertType, number>;
    };
  }> {
    const query: Record<string, unknown> = {};
    if (filters.cert) query.cert = filters.cert;
    if (filters.level) query.level = filters.level;
    if (filters.mode) query.mode = filters.mode;

    const [docs, allDocs] = await Promise.all([
      this.examModel
        .find(query)
        .select('-sections')
        .sort({ createdAt: -1 })
        .lean()
        .exec(),
      this.examModel.find({}).select('cert isPublished').lean().exec(),
    ]);

    const qLower = filters.q?.trim().toLowerCase() || '';
    const filtered = qLower
      ? docs.filter((d) =>
          `${d.examId} ${d.title} ${d.titleVi} ${d.topic} ${d.bandRange}`
            .toLowerCase()
            .includes(qLower),
        )
      : docs;

    const byCert: Record<ExamCertType, number> = { ielts: 0, jlpt: 0, hsk: 0 };
    let published = 0;
    for (const d of allDocs) {
      if (d.cert in byCert) byCert[d.cert] += 1;
      if (d.isPublished !== false) published += 1;
    }

    return {
      items: filtered.map((d) => ({
        id: d.examId,
        examId: d.examId,
        cert: d.cert,
        language: d.language,
        mode: d.mode,
        level: d.level,
        bandRange: d.bandRange,
        cefr: d.cefr,
        skills: d.skills,
        title: d.title,
        titleVi: d.titleVi,
        descriptionVi: d.descriptionVi,
        descriptionEn: d.descriptionEn,
        topic: d.topic,
        durationMinutes: d.durationMinutes,
        questionCount: d.questionCount,
        isPublished: d.isPublished !== false,
        isSeeded: Boolean(d.isSeeded),
      })),
      levels: ALL_EXAM_LEVELS,
      stats: {
        total: allDocs.length,
        published,
        draft: allDocs.length - published,
        byCert,
      },
    };
  }

  async getAdminExamDetail(examId: string): Promise<Record<string, unknown>> {
    const doc = await this.examModel.findOne({ examId }).lean().exec();
    if (!doc) {
      throw new NotFoundException(`Exam "${examId}" not found in MongoDB`);
    }
    return {
      ...docToTemplate(doc),
      examId: doc.examId,
      isPublished: doc.isPublished !== false,
      isSeeded: Boolean(doc.isSeeded),
    };
  }

  async createAdminExam(
    dto: CreateAdminExamDto,
  ): Promise<Record<string, unknown>> {
    const levelMeta = LEVEL_BY_ID.get(dto.level);
    if (!levelMeta) {
      throw new BadRequestException(`Invalid level "${dto.level}"`);
    }
    if (!Array.isArray(dto.sections) || dto.sections.length === 0) {
      throw new BadRequestException('Exam must contain at least one section');
    }

    const slug =
      dto.examId
        ?.trim()
        .toLowerCase()
        .replace(/[^a-z0-9-_]+/g, '-') ||
      `${dto.cert}-${dto.level.replace(/_/g, '-')}-${dto.mode}-${Date.now()}`;

    const exists = await this.examModel.exists({ examId: slug }).exec();
    if (exists) {
      throw new ConflictException(`Exam ID "${slug}" already exists`);
    }

    const computed = computeSectionStats(dto.sections);
    const created = await this.examModel.create({
      examId: slug,
      cert: dto.cert,
      language: levelMeta.language,
      mode: dto.mode,
      level: dto.level,
      bandRange: levelMeta.bandRange,
      cefr: levelMeta.cefr,
      skills: computed.skills,
      title: dto.title.trim(),
      titleVi: dto.titleVi.trim(),
      descriptionVi: dto.descriptionVi?.trim() || '',
      descriptionEn: dto.descriptionEn?.trim() || '',
      topic: dto.topic?.trim() || '',
      durationMinutes: dto.durationMinutes || computed.totalDuration,
      questionCount: computed.questionCount,
      isPublished: dto.isPublished ?? true,
      isSeeded: false,
      sections: dto.sections,
    });

    return {
      ...docToTemplate(created.toObject()),
      examId: created.examId,
      isPublished: created.isPublished,
      isSeeded: created.isSeeded,
    };
  }

  async updateAdminExam(
    examId: string,
    dto: UpdateAdminExamDto,
  ): Promise<Record<string, unknown>> {
    const existing = await this.examModel.findOne({ examId }).exec();
    if (!existing) {
      throw new NotFoundException(`Exam "${examId}" not found`);
    }

    if (dto.level) {
      const levelMeta = LEVEL_BY_ID.get(dto.level);
      if (!levelMeta) {
        throw new BadRequestException(`Invalid level "${dto.level}"`);
      }
      existing.level = dto.level;
      existing.cert = dto.cert ?? levelMeta.cert;
      existing.language = levelMeta.language;
      existing.bandRange = levelMeta.bandRange;
      existing.cefr = levelMeta.cefr;
    } else if (dto.cert) {
      existing.cert = dto.cert;
      existing.language = certLanguageOf(dto.cert);
    }

    if (dto.mode !== undefined) existing.mode = dto.mode;
    if (dto.title !== undefined) existing.title = dto.title.trim();
    if (dto.titleVi !== undefined) existing.titleVi = dto.titleVi.trim();
    if (dto.descriptionVi !== undefined) {
      existing.descriptionVi = dto.descriptionVi.trim();
    }
    if (dto.descriptionEn !== undefined) {
      existing.descriptionEn = dto.descriptionEn.trim();
    }
    if (dto.topic !== undefined) existing.topic = dto.topic.trim();
    if (dto.isPublished !== undefined) existing.isPublished = dto.isPublished;

    if (dto.sections !== undefined) {
      if (!Array.isArray(dto.sections) || dto.sections.length === 0) {
        throw new BadRequestException('Exam must contain at least one section');
      }
      const computed = computeSectionStats(dto.sections);
      existing.sections = dto.sections;
      existing.skills = computed.skills;
      existing.questionCount = computed.questionCount;
      if (dto.durationMinutes === undefined) {
        existing.durationMinutes = computed.totalDuration;
      }
    }

    if (dto.durationMinutes !== undefined) {
      existing.durationMinutes = dto.durationMinutes;
    }

    await existing.save();

    return {
      ...docToTemplate(existing.toObject()),
      examId: existing.examId,
      isPublished: existing.isPublished,
      isSeeded: existing.isSeeded,
    };
  }

  async deleteAdminExam(
    examId: string,
  ): Promise<{ deleted: boolean; examId: string }> {
    const res = await this.examModel.deleteOne({ examId }).exec();
    if (res.deletedCount === 0) {
      throw new NotFoundException(`Exam "${examId}" not found`);
    }
    return { deleted: true, examId };
  }

  private async resolveExam(
    examId: string,
    userId?: string,
  ): Promise<ExamTemplate> {
    const dbExam = await this.examModel.findOne({ examId }).lean().exec();
    if (dbExam) return docToTemplate(dbExam);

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
