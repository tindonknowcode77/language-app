import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';
import type {
  ExamCertType,
  ExamLanguage,
  ExamLevelId,
  ExamMode,
  ExamSection,
  ExamSkill,
} from '../exams.types';

export type CustomExamDocument = HydratedDocument<CustomExam>;

@Schema({ timestamps: true })
export class CustomExam {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  userId!: Types.ObjectId;

  @Prop({ required: true, unique: true, index: true })
  examId!: string;

  @Prop({ required: true, default: 'ielts' })
  cert!: ExamCertType;

  @Prop({ required: true, default: 'en' })
  language!: ExamLanguage;

  @Prop({ required: true, default: 'mini' })
  mode!: ExamMode;

  @Prop({ required: true })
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

  @Prop({ required: true })
  descriptionVi!: string;

  @Prop({ required: true })
  descriptionEn!: string;

  @Prop({ required: true })
  topic!: string;

  @Prop({ required: true })
  durationMinutes!: number;

  @Prop({ required: true })
  questionCount!: number;

  @Prop({ type: [MongooseSchema.Types.Mixed], required: true })
  sections!: ExamSection[];
}

export const CustomExamSchema = SchemaFactory.createForClass(CustomExam);
CustomExamSchema.index({ userId: 1, createdAt: -1 });
