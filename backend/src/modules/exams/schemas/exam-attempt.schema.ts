import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';
import type {
  ExamCertType,
  ExamLanguage,
  ExamLevelId,
  ExamMode,
  ExamSkill,
  GradedObjectiveItem,
  GradedSpeakingItem,
  GradedWritingItem,
  SkillScoreSummary,
} from '../exams.types';

export type ExamAttemptDocument = HydratedDocument<ExamAttempt>;

@Schema({ timestamps: true })
export class ExamAttempt {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  userId!: Types.ObjectId;

  @Prop({ required: true, index: true })
  examId!: string;

  @Prop({ required: true })
  examTitle!: string;

  @Prop({ required: true })
  examTitleVi!: string;

  @Prop({ required: true, default: 'ielts' })
  cert!: ExamCertType;

  @Prop({ required: true, default: 'en' })
  language!: ExamLanguage;

  @Prop({ required: true })
  mode!: ExamMode;

  @Prop({ required: true })
  level!: ExamLevelId;

  @Prop({ required: true })
  bandRange!: string;

  @Prop({ type: [String], required: true })
  skills!: ExamSkill[];

  @Prop({ required: true })
  overallBand!: number;

  @Prop({ default: 0 })
  overallScore!: number;

  @Prop({ default: 9 })
  maxScore!: number;

  @Prop({ default: false })
  passed!: boolean;

  @Prop({ type: [MongooseSchema.Types.Mixed], default: [] })
  skillScores!: SkillScoreSummary[];

  @Prop({ default: 0 })
  objectiveCorrect!: number;

  @Prop({ default: 0 })
  objectiveTotal!: number;

  @Prop({ default: 0 })
  durationSeconds!: number;

  @Prop({ default: 0 })
  xpEarned!: number;

  @Prop({ type: [MongooseSchema.Types.Mixed], default: [] })
  objectiveResults!: GradedObjectiveItem[];

  @Prop({ type: [MongooseSchema.Types.Mixed], default: [] })
  writingResults!: GradedWritingItem[];

  @Prop({ type: [MongooseSchema.Types.Mixed], default: [] })
  speakingResults!: GradedSpeakingItem[];

  @Prop({ required: true, default: () => new Date() })
  completedAt!: Date;
}

export const ExamAttemptSchema = SchemaFactory.createForClass(ExamAttempt);
ExamAttemptSchema.index({ userId: 1, completedAt: -1 });
ExamAttemptSchema.index({ userId: 1, examId: 1 });
