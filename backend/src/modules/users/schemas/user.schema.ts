import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { UserRole } from '../../../common/decorators/current-user.decorator';

export type UserDocument = HydratedDocument<User>;
export type AuthProvider = 'local' | 'google';
export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email: string;

  @Prop({ type: String, default: null })
  passwordHash: string | null;

  @Prop({ required: true, trim: true })
  displayName: string;

  @Prop({ type: String, enum: ['user', 'admin'], default: 'user', index: true })
  role: UserRole;

  @Prop({ type: String, enum: ['local', 'google'], default: 'local' })
  authProvider: AuthProvider;

  @Prop({ type: String, default: undefined, unique: true, sparse: true })
  googleId?: string;

  @Prop({ type: String, default: '' })
  avatarUrl: string;

  @Prop({ default: 'vi' })
  nativeLanguage: string;

  @Prop({ default: 'en' })
  targetLanguage: string;

  @Prop({
    type: String,
    enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'],
    default: 'A1',
  })
  level: CefrLevel;

  @Prop({ default: false })
  onboardingCompleted: boolean;

  @Prop({ default: 15, min: 5, max: 180 })
  dailyGoalMinutes: number;

  @Prop({ default: 0, min: 0 })
  xp: number;

  @Prop({ default: 0, min: 0 })
  streakCount: number;

  @Prop({ type: Date, default: null })
  lastActiveDate: Date | null;
}

export const UserSchema = SchemaFactory.createForClass(User);
