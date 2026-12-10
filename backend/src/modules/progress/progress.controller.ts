import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { IsInt, IsOptional, IsString, Min } from 'class-validator';
import {
  AuthUserPayload,
  CurrentUser,
} from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { ProgressService } from './progress.service';

export class RecordAttemptDto {
  @IsString()
  lessonId: string;

  @IsInt()
  @Min(1)
  totalQuestions: number;

  @IsInt()
  @Min(0)
  correctAnswers: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  durationSeconds?: number;
}

@UseGuards(JwtAuthGuard)
@Controller('progress')
export class ProgressController {
  constructor(private readonly progressService: ProgressService) {}

  @Post('attempts')
  recordAttempt(
    @CurrentUser() user: AuthUserPayload,
    @Body() dto: RecordAttemptDto,
  ) {
    return this.progressService.recordAttempt(user.userId, dto);
  }

  @Get('summary')
  getSummary(@CurrentUser() user: AuthUserPayload) {
    return this.progressService.getUserSummary(user.userId);
  }
}
