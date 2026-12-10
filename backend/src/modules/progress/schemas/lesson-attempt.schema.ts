import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { Lesson } from '../../curriculum/schemas/lesson.schema';
import { User } from '../../users/schemas/user.schema';

export type LessonAttemptDocument = HydratedDocument<LessonAttempt>;

@Schema({ timestamps: true })
export class LessonAttempt {
  @Prop({ type: Types.ObjectId, ref: User.name, required: true, index: true })
  userId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: Lesson.name, required: true, index: true })
  lessonId: Types.ObjectId;

  @Prop({ required: true, min: 0, max: 100 })
  score: number;

  @Prop({ required: true, min: 1 })
  totalQuestions: number;

  @Prop({ required: true, min: 0 })
  correctAnswers: number;

  @Prop({ default: 0, min: 0 })
  durationSeconds: number;

  @Prop({ default: 0, min: 0 })
  xpEarned: number;

  @Prop({ type: Date, default: () => new Date() })
  completedAt: Date;
}

export const LessonAttemptSchema = SchemaFactory.createForClass(LessonAttempt);
