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

  async getDueCards(userId: string, limit = 50) {
    const safeLimit = Math.min(200, Math.max(1, Number(limit) || 50));
    const docs = await this.srsCardModel
      .find({
        userId: new Types.ObjectId(userId),
        nextReviewAt: { $lte: new Date() },
      })
      .populate('vocabId')
      .sort({ nextReviewAt: 1 })
      .limit(safeLimit)
      .lean()
      .exec();

    return docs.filter((doc) => Boolean(doc.vocabId));
  }

  async getAllCards(userId: string, limit = 250) {
    const safeLimit = Math.min(500, Math.max(1, Number(limit) || 250));
    const docs = await this.srsCardModel
      .find({
        userId: new Types.ObjectId(userId),
      })
      .populate('vocabId')
      .sort({ nextReviewAt: 1, lapses: -1, createdAt: -1 })
      .limit(safeLimit)
      .lean()
      .exec();

    const nowMs = Date.now();
    const cards = docs.filter((doc) => Boolean(doc.vocabId));

    let due = 0;
    let learning = 0;
    let mastered = 0;

    for (const c of cards) {
      const dueNow = new Date(c.nextReviewAt).getTime() <= nowMs;
      if (dueNow) due += 1;
      if (c.repetitions >= 2 && c.intervalDays >= 6 && !dueNow) {
        mastered += 1;
      } else {
        learning += 1;
      }
    }

    return {
      cards,
      stats: {
        total: cards.length,
        due,
        learning,
        mastered,
      },
    };
  }

  async resetCard(userId: string, cardId: string) {
    const updated = await this.srsCardModel
      .findOneAndUpdate(
        {
          _id: new Types.ObjectId(cardId),
          userId: new Types.ObjectId(userId),
        },
        {
          $set: {
            repetitions: 0,
            intervalDays: 0,
            nextReviewAt: new Date(),
          },
        },
        { new: true },
      )
      .populate('vocabId')
      .lean()
      .exec();

    if (!updated) {
      throw new NotFoundException('SRS card not found');
    }
    return updated;
  }

  async deleteCard(userId: string, cardId: string) {
    const deleted = await this.srsCardModel
      .findOneAndDelete({
        _id: new Types.ObjectId(cardId),
        userId: new Types.ObjectId(userId),
      })
      .exec();

    if (!deleted) {
      throw new NotFoundException('SRS card not found');
    }
    return { deleted: true, cardId };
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

    const { quality, practiceMode } = dto;
    let { easeFactor, intervalDays, repetitions, lapses } = card;
    const now = new Date();

    if (practiceMode) {
      // Unlimited free-repeat drill: keep SM-2 schedule healthy while tracking misses
      if (quality < 3) {
        lapses += 1;
        repetitions = 0;
        intervalDays = 0;
        card.nextReviewAt = now;
      } else if (repetitions === 0) {
        repetitions = 1;
        intervalDays = 1;
        card.nextReviewAt = new Date(now.getTime() + 24 * 60 * 60 * 1000);
      }
      card.repetitions = repetitions;
      card.intervalDays = intervalDays;
      card.lapses = lapses;
      card.lastReviewedAt = now;

      const saved = await card.save();
      await this.usersService.awardXpAndUpdateStreak(userId, 3);
      return saved;
    }

    if (quality < 3) {
      // Forgotten card stays due now so learner can repeat it until remembered!
      repetitions = 0;
      intervalDays = 0;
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

    const nextReviewAt =
      intervalDays > 0
        ? new Date(now.getTime() + intervalDays * 24 * 60 * 60 * 1000)
        : now;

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
