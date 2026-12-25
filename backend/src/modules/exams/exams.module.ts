import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UsersModule } from '../users/users.module';
import { ExamGeneratorService } from './exam-generator.service';
import { ExamGraderService } from './exam-grader.service';
import { ExamsController } from './exams.controller';
import { ExamsService } from './exams.service';
import { CustomExam, CustomExamSchema } from './schemas/custom-exam.schema';
import { Exam, ExamSchema } from './schemas/exam.schema';
import { ExamAttempt, ExamAttemptSchema } from './schemas/exam-attempt.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Exam.name, schema: ExamSchema },
      { name: ExamAttempt.name, schema: ExamAttemptSchema },
      { name: CustomExam.name, schema: CustomExamSchema },
    ]),
    UsersModule,
  ],
  controllers: [ExamsController],
  providers: [ExamsService, ExamGraderService, ExamGeneratorService],
  exports: [ExamsService],
})
export class ExamsModule {}
