import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { User } from '../../users/schemas/user.schema';
import { Vocab } from '../../curriculum/schemas/vocab.schema';

export type SrsCardDocument = HydratedDocument<SrsCard>;

@Schema({ timestamps: true })
export class SrsCard {
  @Prop({ type: Types.ObjectId, ref: User.name, required: true, index: true })
  userId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: Vocab.name, required: true, index: true })
  vocabId: Types.ObjectId;

  @Prop({ default: 2.5, min: 1.3 })
  easeFactor: number;

  @Prop({ default: 0, min: 0 })
  intervalDays: number;

  @Prop({ default: 0, min: 0 })
  repetitions: number;

  @Prop({ default: 0, min: 0 })
  lapses: number;

  @Prop({ type: Date, default: () => new Date(), index: true })
  nextReviewAt: Date;

  @Prop({ type: Date, default: null })
  lastReviewedAt: Date | null;
}

export const SrsCardSchema = SchemaFactory.createForClass(SrsCard);
SrsCardSchema.index({ userId: 1, vocabId: 1 }, { unique: true });
