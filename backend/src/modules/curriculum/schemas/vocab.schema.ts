import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { Lesson } from './lesson.schema';

export type VocabDocument = HydratedDocument<Vocab>;

@Schema({ timestamps: true })
export class Vocab {
  @Prop({ type: Types.ObjectId, ref: Lesson.name, required: false, default: null, index: true })
  lessonId?: Types.ObjectId | null;

  @Prop({ required: true, trim: true })
  term: string;

  @Prop({ default: '' })
  phonetic: string;

  @Prop({ required: true, trim: true })
  translation: string;

  @Prop({ default: 'noun' })
  partOfSpeech: string;

  @Prop({ default: '' })
  exampleSentence: string;

  @Prop({ default: '' })
  exampleTranslation: string;

  @Prop({ default: '' })
  audioUrl: string;

  @Prop({ type: [String], default: [] })
  tags: string[];
}

export const VocabSchema = SchemaFactory.createForClass(Vocab);
