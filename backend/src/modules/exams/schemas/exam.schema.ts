import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';
import type {
  ExamCertType,
  ExamLanguage,
  ExamLevelId,
  ExamMode,
  ExamSection,
  ExamSkill,
} from '../exams.types';

export type ExamDocument = HydratedDocument<Exam>;

@Schema({ collection: 'exams', timestamps: true })
export class Exam {
  @Prop({ required: true, unique: true, index: true })
  examId!: string;

  @Prop({ required: true, default: 'ielts', index: true })
  cert!: ExamCertType;

  @Prop({ required: true, default: 'en' })
  language!: ExamLanguage;

  @Prop({ required: true, default: 'mini' })
  mode!: ExamMode;

  @Prop({ required: true, index: true })
  level!: ExamLevelId;

  @Prop({ required: true })
  bandRange!: string;

  @Prop({ required: true })
  cefr!: string;

  @Prop({ type: [String], required: true })
  skills!: ExamSkill[];

  @Prop({ required: true })
  title!: string;

  @Prop({ required: true })
  titleVi!: string;

  @Prop({ default: '' })
  descriptionVi!: string;

  @Prop({ default: '' })
  descriptionEn!: string;

  @Prop({ default: '' })
  topic!: string;

  @Prop({ required: true, default: 15 })
  durationMinutes!: number;

  @Prop({ required: true, default: 1 })
  questionCount!: number;

  @Prop({ required: true, default: true, index: true })
  isPublished!: boolean;

  @Prop({ default: false })
  isSeeded!: boolean;

  @Prop({ type: [MongooseSchema.Types.Mixed], required: true, default: [] })
  sections!: ExamSection[];
}

export const ExamSchema = SchemaFactory.createForClass(Exam);
ExamSchema.index({ cert: 1, level: 1, mode: 1, isPublished: 1 });
ExamSchema.index({ createdAt: -1 });
