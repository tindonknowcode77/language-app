import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type DictionaryEntryDocument = HydratedDocument<DictionaryEntry>;

export type DictionarySource = 'webster' | 'wordlist' | 'hsk' | 'jlpt' | 'custom';
export type DictionaryLanguage = 'en' | 'zh' | 'ja';

@Schema({ timestamps: true, collection: 'dictionary_entries' })
export class DictionaryEntry {
  @Prop({ required: true, lowercase: true, trim: true, index: true })
  word: string;

  @Prop({ required: true, trim: true })
  displayWord: string;

  @Prop({ type: String, enum: ['en', 'zh', 'ja'], default: 'en', index: true })
  language: DictionaryLanguage;

  @Prop({ default: '' })
  definition: string;

  @Prop({ default: '' })
  definitionVi: string;

  @Prop({ default: false, index: true })
  hasDefinition: boolean;

  @Prop({ default: '' })
  phonetic: string;

  @Prop({ default: '', index: true })
  pinyinSearch: string;

  @Prop({ default: '' })
  traditional: string;

  @Prop({ default: '' })
  radical: string;

  @Prop({ type: [String], default: [], index: true })
  levels: string[];

  @Prop({ default: 0 })
  frequency: number;

  @Prop({ default: '' })
  audioUrl: string;

  @Prop({ default: '' })
  partOfSpeech: string;

  @Prop({ default: '' })
  exampleSentence: string;

  @Prop({ default: '#', index: true })
  firstLetter: string;

  @Prop({ default: 0, index: true })
  wordLength: number;

  @Prop({
    type: String,
    enum: ['webster', 'wordlist', 'hsk', 'jlpt', 'custom'],
    default: 'webster',
    index: true,
  })
  source: DictionarySource;
}

export const DictionaryEntrySchema =
  SchemaFactory.createForClass(DictionaryEntry);

DictionaryEntrySchema.index({ language: 1, word: 1 }, { unique: true });
DictionaryEntrySchema.index({ hasDefinition: 1, word: 1 });
DictionaryEntrySchema.index({ firstLetter: 1, hasDefinition: 1, word: 1 });
DictionaryEntrySchema.index({ language: 1, levels: 1, frequency: 1 });
DictionaryEntrySchema.index({ language: 1, pinyinSearch: 1 });
