import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type LiveSessionDocument = HydratedDocument<LiveSession>;

export interface LiveSessionMessage {
  role: 'user' | 'ai' | 'system';
  text: string;
  personaName?: string;
  voiceName?: string;
}

export interface CallSummaryMistake {
  userSaid: string;
  betterWay: string;
  phonetic?: string;
  reasonVi: string;
  category: 'pronunciation' | 'grammar' | 'word_choice' | 'naturalness';
}

export interface CallSummaryTakeaway {
  phrase: string;
  phonetic?: string;
  translationVi: string;
  realLifeUsageVi: string;
}

export interface CallSummaryReport {
  headline: string;
  detectedLanguage: 'en' | 'zh' | 'ja' | 'mixed';
  overallScore: number;
  fluencyScore: number;
  naturalnessScore: number;
  userTurnsCount: number;
  strengths: string[];
  mistakes: CallSummaryMistake[];
  takeaways: CallSummaryTakeaway[];
  nextChallengeVi: string;
  generatedAt: string;
}

@Schema({ collection: 'porky_live_sessions', timestamps: true })
export class LiveSession {
  @Prop({ type: Types.ObjectId, required: true, index: true })
  userId: Types.ObjectId;

  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ default: 'chill' })
  personaId: string;

  @Prop({ default: 'Heo Vui Tính' })
  personaName: string;

  @Prop({ default: 'Puck' })
  voiceName: string;

  @Prop({ default: 0 })
  durationSeconds: number;

  @Prop({
    type: [
      {
        role: { type: String, enum: ['user', 'ai', 'system'], required: true },
        text: { type: String, required: true },
        personaName: { type: String },
        voiceName: { type: String },
      },
    ],
    default: [],
  })
  messages: LiveSessionMessage[];

  @Prop({ type: [String], default: [] })
  fixes: string[];

  @Prop({ type: Object, default: null })
  summary?: CallSummaryReport | null;
}

export const LiveSessionSchema = SchemaFactory.createForClass(LiveSession);
LiveSessionSchema.index({ userId: 1, createdAt: -1 });
