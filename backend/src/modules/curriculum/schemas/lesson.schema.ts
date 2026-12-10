import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { Course } from './course.schema';

export type LessonDocument = HydratedDocument<Lesson>;

export interface LessonExercise {
  id: string;
  type: 'multiple_choice' | 'listening' | 'speaking' | 'fill_blank';
  prompt: string;
  options?: string[];
  correctAnswer: string;
  audioUrl?: string;
}

@Schema({ timestamps: true })
export class Lesson {
  @Prop({ type: Types.ObjectId, ref: Course.name, required: true, index: true })
  courseId: Types.ObjectId;

  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ default: '' })
  summary: string;

  @Prop({ default: 0 })
  order: number;

  @Prop({ default: 5, min: 1 })
  estimatedMinutes: number;

  @Prop({ type: [Object], default: [] })
  exercises: LessonExercise[];
}

export const LessonSchema = SchemaFactory.createForClass(Lesson);
