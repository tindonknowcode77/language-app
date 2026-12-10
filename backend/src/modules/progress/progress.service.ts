import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Vocab, VocabDocument } from '../curriculum/schemas/vocab.schema';
import { SrsService } from '../srs/srs.service';
import { UsersService } from '../users/users.service';
import {
  LessonAttempt,
  LessonAttemptDocument,
} from './schemas/lesson-attempt.schema';

export const PASS_SCORE_THRESHOLD = 70;

export interface RecordAttemptInput {
  lessonId: string;
  totalQuestions: number;
  correctAnswers: number;
  durationSeconds?: number;
}

@Injectable()
export class ProgressService {
  constructor(
    @InjectModel(LessonAttempt.name)
    private readonly attemptModel: Model<LessonAttemptDocument>,
    @InjectModel(Vocab.name)
    private readonly vocabModel: Model<VocabDocument>,
    private readonly usersService: UsersService,
    private readonly srsService: SrsService,
  ) {}

  async recordAttempt(userId: string, input: RecordAttemptInput) {
    const safeTotal = Math.max(1, input.totalQuestions);
    const safeCorrect = Math.min(safeTotal, Math.max(0, input.correctAnswers));
    const score = Math.round((safeCorrect / safeTotal) * 100);
    const passed = score >= PASS_SCORE_THRESHOLD;
    const xpEarned = 10 + Math.round((score / 100) * 40);

    const attempt = await this.attemptModel.create({
      userId: new Types.ObjectId(userId),
      lessonId: new Types.ObjectId(input.lessonId),
      score,
      totalQuestions: safeTotal,
      correctAnswers: safeCorrect,
      durationSeconds: input.durationSeconds ?? 0,
      xpEarned,
      completedAt: new Date(),
    });

    const user = await this.usersService.awardXpAndUpdateStreak(userId, xpEarned);

    // Automatically enroll all vocabulary from this lesson into user's SRS deck
    const lessonVocab = await this.vocabModel
      .find({ lessonId: new Types.ObjectId(input.lessonId) })
      .select('_id')
      .lean()
      .exec();

    const enrolledVocabCount = await this.srsService.enrollMany(
      userId,
      lessonVocab.map((v) => String(v._id)),
    );

    return {
      attempt,
      passed,
      passThreshold: PASS_SCORE_THRESHOLD,
      enrolledVocabCount,
      xp: user.xp,
      streakCount: user.streakCount,
    };
  }

  async getUserSummary(userId: string) {
    const objectUserId = new Types.ObjectId(userId);
    const [attempts, profile] = await Promise.all([
      this.attemptModel
        .find({ userId: objectUserId })
        .sort({ completedAt: -1 })
        .limit(100)
        .lean()
        .exec(),
      this.usersService.getProfileOrThrow(userId),
    ]);

    const completedLessonIds = new Set(attempts.map((a) => String(a.lessonId)));
    const passedLessonIds = Array.from(
      new Set(
        attempts
          .filter((a) => a.score >= PASS_SCORE_THRESHOLD)
          .map((a) => String(a.lessonId)),
      ),
    );

    const todayPrefix = new Date().toISOString().slice(0, 10);
    const todayAttempts = attempts.filter(
      (a) =>
        a.completedAt &&
        new Date(a.completedAt).toISOString().slice(0, 10) === todayPrefix,
    );
    const todayDurationMinutes = Math.round(
      todayAttempts.reduce((sum, a) => sum + (a.durationSeconds || 60), 0) / 60,
    );

    const averageScore =
      attempts.length > 0
        ? Math.round(
            attempts.reduce((sum, item) => sum + item.score, 0) / attempts.length,
          )
        : 0;

    return {
      xp: profile.xp,
      streakCount: profile.streakCount,
      dailyGoalMinutes: profile.dailyGoalMinutes,
      todayDurationMinutes,
      todayAttemptsCount: todayAttempts.length,
      totalAttempts: attempts.length,
      completedLessonsCount: completedLessonIds.size,
      passedLessonIds,
      averageScore,
      recentAttempts: attempts.slice(0, 10),
    };
  }
}
