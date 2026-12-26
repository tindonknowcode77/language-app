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
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import {
  CreateAdminExamDto,
  UpdateAdminExamDto,
} from './dto/admin-exams.dto';
import {
  GenerateCustomExamDto,
  SubmitExamDto,
  TranscribeSpeakingAudioDto,
} from './dto/exams.dto';
import type {
  ExamCertType,
  ExamLevelId,
  ExamMode,
  ExamSkill,
} from './exams.types';
import { ExamsService } from './exams.service';

const VALID_CERTS: ExamCertType[] = ['ielts', 'jlpt', 'hsk'];
const VALID_LEVELS: ExamLevelId[] = [
  'foundation',
  'intermediate',
  'upper',
  'advanced',
  'jlpt_n5',
  'jlpt_n4',
  'jlpt_n3',
  'jlpt_n2',
  'jlpt_n1',
  'hsk_1_2',
  'hsk_3',
  'hsk_4',
  'hsk_5',
  'hsk_6',
];
const VALID_MODES: ExamMode[] = ['full', 'mini'];
const VALID_SKILLS: ExamSkill[] = [
  'listening',
  'reading',
  'writing',
  'speaking',
  'vocabulary',
  'grammar',
];

@Controller('exams')
@UseGuards(JwtAuthGuard)
export class ExamsController {
  constructor(private readonly examsService: ExamsService) {}

  // ==================== ADMIN CRUD ROUTES ====================

  @UseGuards(RolesGuard)
  @Roles('admin')
  @Get('admin/list')
  listAdminExams(
    @Query('cert') cert?: string,
    @Query('level') level?: string,
    @Query('mode') mode?: string,
    @Query('q') q?: string,
  ) {
    return this.examsService.listAdminExams({
      cert: VALID_CERTS.includes(cert as ExamCertType)
        ? (cert as ExamCertType)
        : undefined,
      level: VALID_LEVELS.includes(level as ExamLevelId)
        ? (level as ExamLevelId)
        : undefined,
      mode: VALID_MODES.includes(mode as ExamMode)
        ? (mode as ExamMode)
        : undefined,
      q,
    });
  }

  @UseGuards(RolesGuard)
  @Roles('admin')
  @Post('admin/seed-defaults')
  seedDefaultExams() {
    return this.examsService.seedDefaultExams(false);
  }

  @UseGuards(RolesGuard)
  @Roles('admin')
  @Get('admin/:examId')
  getAdminExamDetail(@Param('examId') examId: string) {
    return this.examsService.getAdminExamDetail(examId);
  }

  @UseGuards(RolesGuard)
  @Roles('admin')
  @Post('admin')
  createAdminExam(@Body() dto: CreateAdminExamDto) {
    return this.examsService.createAdminExam(dto);
  }

  @UseGuards(RolesGuard)
  @Roles('admin')
  @Patch('admin/:examId')
  updateAdminExam(
    @Param('examId') examId: string,
    @Body() dto: UpdateAdminExamDto,
  ) {
    return this.examsService.updateAdminExam(examId, dto);
  }

  @UseGuards(RolesGuard)
  @Roles('admin')
  @Delete('admin/:examId')
  deleteAdminExam(@Param('examId') examId: string) {
    return this.examsService.deleteAdminExam(examId);
  }

  // ==================== USER ROUTES ====================

  @Get()
  listCatalog(
    @CurrentUser() user: { userId: string },
    @Query('cert') cert?: string,
    @Query('level') level?: string,
    @Query('mode') mode?: string,
    @Query('skill') skill?: string,
    @Query('q') q?: string,
  ) {
    return this.examsService.listCatalog(user.userId, {
      cert: VALID_CERTS.includes(cert as ExamCertType)
        ? (cert as ExamCertType)
        : undefined,
      level: VALID_LEVELS.includes(level as ExamLevelId)
        ? (level as ExamLevelId)
        : undefined,
      mode: VALID_MODES.includes(mode as ExamMode)
        ? (mode as ExamMode)
        : undefined,
      skill: VALID_SKILLS.includes(skill as ExamSkill)
        ? (skill as ExamSkill)
        : undefined,
      q,
    });
  }

  @Get('attempts/me')
  listMyAttempts(
    @CurrentUser() user: { userId: string },
    @Query('cert') cert?: string,
  ) {
    return this.examsService.listUserAttempts(
      user.userId,
      VALID_CERTS.includes(cert as ExamCertType)
        ? (cert as ExamCertType)
        : undefined,
    );
  }

  @Get('attempts/:attemptId')
  getAttemptDetail(
    @CurrentUser() user: { userId: string },
    @Param('attemptId') attemptId: string,
  ) {
    return this.examsService.getAttemptDetail(user.userId, attemptId);
  }

  @Post('generate')
  generateCustomExam(
    @CurrentUser() user: { userId: string },
    @Body() dto: GenerateCustomExamDto,
  ) {
    return this.examsService.generateCustomExam(user.userId, dto);
  }

  @Post('speaking/transcribe')
  transcribeSpeakingAudio(@Body() dto: TranscribeSpeakingAudioDto) {
    return this.examsService.transcribeSpeakingAudio(dto);
  }

  @Get(':examId')
  getExamDetail(
    @CurrentUser() user: { userId: string },
    @Param('examId') examId: string,
  ) {
    return this.examsService.getExamForTaking(examId, user.userId);
  }

  @Post(':examId/submit')
  submitExam(
    @CurrentUser() user: { userId: string },
    @Param('examId') examId: string,
    @Body() dto: SubmitExamDto,
  ) {
    return this.examsService.submitExam(user.userId, examId, dto);
  }
}
