import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { UserRole } from '../../common/decorators/current-user.decorator';
import { AuthProvider, CefrLevel, User, UserDocument } from './schemas/user.schema';

export interface CreateUserInput {
  email: string;
  passwordHash: string | null;
  displayName: string;
  role?: UserRole;
  authProvider?: AuthProvider;
  googleId?: string;
  avatarUrl?: string;
  nativeLanguage?: string;
  targetLanguage?: string;
}

export interface OnboardingInput {
  nativeLanguage?: string;
  targetLanguage: string;
  level: CefrLevel;
  dailyGoalMinutes: number;
}

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  async create(input: CreateUserInput): Promise<UserDocument> {
    const user = new this.userModel({
      ...input,
      email: input.email.toLowerCase().trim(),
      role: input.role ?? 'user',
      authProvider: input.authProvider ?? 'local',
      onboardingCompleted: input.role === 'admin',
    });
    return user.save();
  }

  async findByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email: email.toLowerCase().trim() }).exec();
  }

  async findByGoogleId(googleId: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ googleId }).exec();
  }

  async findById(userId: string): Promise<UserDocument | null> {
    return this.userModel.findById(userId).exec();
  }

  async findAllSanitized() {
    return this.userModel
      .find()
      .select('-passwordHash')
      .sort({ createdAt: -1 })
      .lean()
      .exec();
  }

  async updateRole(userId: string, role: UserRole) {
    const updated = await this.userModel
      .findByIdAndUpdate(userId, { $set: { role } }, { new: true })
      .select('-passwordHash')
      .lean()
      .exec();

    if (!updated) {
      throw new NotFoundException('User not found');
    }
    return updated;
  }

  async completeOnboarding(userId: string, input: OnboardingInput) {
    const updated = await this.userModel
      .findByIdAndUpdate(
        userId,
        {
          $set: {
            ...(input.nativeLanguage ? { nativeLanguage: input.nativeLanguage } : {}),
            targetLanguage: input.targetLanguage,
            level: input.level,
            dailyGoalMinutes: input.dailyGoalMinutes,
            onboardingCompleted: true,
          },
        },
        { new: true },
      )
      .select('-passwordHash')
      .lean()
      .exec();

    if (!updated) {
      throw new NotFoundException('User not found');
    }
    return updated;
  }

  async getProfileOrThrow(userId: string) {
    const user = await this.userModel
      .findById(userId)
      .select('-passwordHash')
      .lean()
      .exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async awardXpAndUpdateStreak(userId: string, xpEarned: number): Promise<UserDocument> {
    const user = await this.userModel.findById(userId).exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const now = new Date();
    const todayKey = now.toISOString().slice(0, 10);
    const lastKey = user.lastActiveDate
      ? user.lastActiveDate.toISOString().slice(0, 10)
      : null;

    if (lastKey !== todayKey) {
      const yesterday = new Date(now);
      yesterday.setUTCDate(yesterday.getUTCDate() - 1);
      const yesterdayKey = yesterday.toISOString().slice(0, 10);

      user.streakCount = lastKey === yesterdayKey ? user.streakCount + 1 : 1;
      user.lastActiveDate = now;
    }

    user.xp += Math.max(0, Math.round(xpEarned));
    return user.save();
  }
}
