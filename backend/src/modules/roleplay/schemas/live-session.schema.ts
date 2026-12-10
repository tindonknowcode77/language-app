import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type LiveSessionDocument = HydratedDocument<LiveSession>;

export interface LiveSessionMessage {
  role: 'user' | 'ai' | 'system';
  text: string;
  personaName?: string;
  voiceName?: string;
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
}

export const LiveSessionSchema = SchemaFactory.createForClass(LiveSession);
LiveSessionSchema.index({ userId: 1, createdAt: -1 });
