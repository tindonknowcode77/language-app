import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type CourseDocument = HydratedDocument<Course>;

@Schema({ timestamps: true })
export class Course {
  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ default: '' })
  description: string;

  @Prop({ required: true, default: 'vi' })
  sourceLanguage: string;

  @Prop({ required: true, default: 'en' })
  targetLanguage: string;

  @Prop({
    enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'],
    default: 'A1',
  })
  level: string;

  @Prop({ default: 0 })
  order: number;

  @Prop({ default: true })
  isPublished: boolean;
}

export const CourseSchema = SchemaFactory.createForClass(Course);
