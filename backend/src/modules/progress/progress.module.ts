import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Vocab, VocabSchema } from '../curriculum/schemas/vocab.schema';
import { SrsModule } from '../srs/srs.module';
import { UsersModule } from '../users/users.module';
import { ProgressController } from './progress.controller';
import { ProgressService } from './progress.service';
import {
  LessonAttempt,
  LessonAttemptSchema,
} from './schemas/lesson-attempt.schema';

@Module({
  imports: [
    UsersModule,
    SrsModule,
    MongooseModule.forFeature([
      { name: LessonAttempt.name, schema: LessonAttemptSchema },
      { name: Vocab.name, schema: VocabSchema },
    ]),
  ],
  controllers: [ProgressController],
  providers: [ProgressService],
  exports: [ProgressService],
})
export class ProgressModule {}
