import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import {
  CurriculumService,
  GenerateLessonInput,
  LessonDetailResult,
} from './curriculum.service';
import { Course } from './schemas/course.schema';
import { Lesson, LessonExercise } from './schemas/lesson.schema';
import { Vocab } from './schemas/vocab.schema';

@Controller('curriculum')
export class CurriculumController {
  constructor(private readonly curriculumService: CurriculumService) {}

  @Get('courses')
  getCourses(@Query('targetLanguage') targetLanguage?: string) {
    return this.curriculumService.findAllCourses(targetLanguage, false);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Get('admin/courses')
  getAllCoursesForAdmin(@Query('targetLanguage') targetLanguage?: string) {
    return this.curriculumService.findAllCourses(targetLanguage, true);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Get('admin/dictionary-lookup')
  dictionaryLookup(@Query('term') term: string) {
    return this.curriculumService.lookupFreeDictionary(term);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Post('courses')
  createCourse(@Body() body: Partial<Course>) {
    return this.curriculumService.createCourse(body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Patch('courses/:courseId')
  updateCourse(
    @Param('courseId') courseId: string,
    @Body() body: Partial<Course>,
  ) {
    return this.curriculumService.updateCourse(courseId, body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Delete('courses/:courseId')
  deleteCourse(@Param('courseId') courseId: string) {
    return this.curriculumService.deleteCourse(courseId);
  }

  @Get('courses/:courseId/lessons')
  getCourseLessons(@Param('courseId') courseId: string) {
    return this.curriculumService.findCourseLessons(courseId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Post('courses/:courseId/lessons')
  createLesson(
    @Param('courseId') courseId: string,
    @Body() body: Partial<Lesson>,
  ) {
    return this.curriculumService.createLesson(courseId, body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Post('admin/courses/:courseId/generate-lesson')
  generateLessonWithAi(
    @Param('courseId') courseId: string,
    @Body() body: GenerateLessonInput,
  ) {
    return this.curriculumService.generateLessonWithAi(courseId, body);
  }

  @Get('lessons/:lessonId')
  getLessonDetail(
    @Param('lessonId') lessonId: string,
  ): Promise<LessonDetailResult> {
    return this.curriculumService.findLessonDetail(lessonId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Patch('lessons/:lessonId')
  updateLesson(
    @Param('lessonId') lessonId: string,
    @Body() body: Partial<Lesson>,
  ) {
    return this.curriculumService.updateLesson(lessonId, body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Delete('lessons/:lessonId')
  deleteLesson(@Param('lessonId') lessonId: string) {
    return this.curriculumService.deleteLesson(lessonId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Post('lessons/:lessonId/exercises')
  addExercise(
    @Param('lessonId') lessonId: string,
    @Body() body: LessonExercise,
  ) {
    return this.curriculumService.addExerciseToLesson(lessonId, body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Delete('lessons/:lessonId/exercises/:exerciseId')
  deleteExercise(
    @Param('lessonId') lessonId: string,
    @Param('exerciseId') exerciseId: string,
  ) {
    return this.curriculumService.deleteExerciseFromLesson(lessonId, exerciseId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Post('lessons/:lessonId/vocab')
  createVocab(
    @Param('lessonId') lessonId: string,
    @Body() body: Partial<Vocab>,
  ) {
    return this.curriculumService.createVocab(lessonId, body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Post('lessons/:lessonId/vocab/bulk')
  bulkImportVocab(
    @Param('lessonId') lessonId: string,
    @Body() body: { items: Array<Partial<Vocab>>; autoEnrichAudio?: boolean },
  ) {
    return this.curriculumService.bulkImportVocab(
      lessonId,
      body.items,
      Boolean(body.autoEnrichAudio),
    );
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Delete('vocab/:vocabId')
  deleteVocab(@Param('vocabId') vocabId: string) {
    return this.curriculumService.deleteVocab(vocabId);
  }
}
