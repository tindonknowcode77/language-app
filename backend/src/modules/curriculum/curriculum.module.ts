import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CurriculumController } from './curriculum.controller';
import { CurriculumService } from './curriculum.service';
import { Course, CourseSchema } from './schemas/course.schema';
import { Lesson, LessonSchema } from './schemas/lesson.schema';
import { Vocab, VocabSchema } from './schemas/vocab.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Course.name, schema: CourseSchema },
      { name: Lesson.name, schema: LessonSchema },
      { name: Vocab.name, schema: VocabSchema },
    ]),
  ],
  controllers: [CurriculumController],
  providers: [CurriculumService, RolesGuard],
  exports: [CurriculumService],
})
export class CurriculumModule {}
