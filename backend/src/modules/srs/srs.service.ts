import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { UsersService } from '../users/users.service';
import { ReviewCardDto } from './dto/review-card.dto';
import { SrsCard, SrsCardDocument } from './schemas/srs-card.schema';

@Injectable()
export class SrsService {
  constructor(
    @InjectModel(SrsCard.name)
    private readonly srsCardModel: Model<SrsCardDocument>,
    private readonly usersService: UsersService,
  ) {}

  async getDueCards(userId: string, limit = 20) {
    return this.srsCardModel
      .find({
        userId: new Types.ObjectId(userId),
        nextReviewAt: { $lte: new Date() },
      })
      .populate('vocabId')
      .sort({ nextReviewAt: 1 })
      .limit(limit)
      .lean()
      .exec();
  }

  async enrollCard(userId: string, vocabId: string) {
    return this.srsCardModel
      .findOneAndUpdate(
        {
          userId: new Types.ObjectId(userId),
          vocabId: new Types.ObjectId(vocabId),
        },
        {
          $setOnInsert: {
            userId: new Types.ObjectId(userId),
            vocabId: new Types.ObjectId(vocabId),
            easeFactor: 2.5,
            intervalDays: 0,
            repetitions: 0,
            lapses: 0,
            nextReviewAt: new Date(),
          },
        },
        { upsert: true, new: true },
      )
      .exec();
  }

  async enrollMany(userId: string, vocabIds: string[]): Promise<number> {
    if (vocabIds.length === 0) return 0;
    const uid = new Types.ObjectId(userId);
    const now = new Date();
    const ops = vocabIds.map((vid) => ({
      updateOne: {
        filter: { userId: uid, vocabId: new Types.ObjectId(vid) },
        update: {
          $setOnInsert: {
            userId: uid,
            vocabId: new Types.ObjectId(vid),
            easeFactor: 2.5,
            intervalDays: 0,
            repetitions: 0,
            lapses: 0,
            nextReviewAt: now,
          },
        },
        upsert: true,
      },
    }));
    const res = await this.srsCardModel.bulkWrite(ops, { ordered: false });
    return res.upsertedCount;
  }

  async reviewCard(userId: string, cardId: string, dto: ReviewCardDto) {
    const card = await this.srsCardModel
      .findOne({
        _id: new Types.ObjectId(cardId),
        userId: new Types.ObjectId(userId),
      })
      .exec();

    if (!card) {
      throw new NotFoundException('SRS card not found');
    }

    const { quality } = dto;
    let { easeFactor, intervalDays, repetitions, lapses } = card;

    if (quality < 3) {
      repetitions = 0;
      intervalDays = 1;
      lapses += 1;
    } else {
      if (repetitions === 0) {
        intervalDays = 1;
      } else if (repetitions === 1) {
        intervalDays = 6;
      } else {
        intervalDays = Math.round(intervalDays * easeFactor);
      }
      repetitions += 1;
    }

    easeFactor = Math.max(
      1.3,
      Number(
        (easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))).toFixed(2),
      ),
    );

    const now = new Date();
    const nextReviewAt = new Date(now.getTime() + intervalDays * 24 * 60 * 60 * 1000);

    card.easeFactor = easeFactor;
    card.intervalDays = intervalDays;
    card.repetitions = repetitions;
    card.lapses = lapses;
    card.lastReviewedAt = now;
    card.nextReviewAt = nextReviewAt;

    const saved = await card.save();
    await this.usersService.awardXpAndUpdateStreak(userId, 5);
    return saved;
  }
}
