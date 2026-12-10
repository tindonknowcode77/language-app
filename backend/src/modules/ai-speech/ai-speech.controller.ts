import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { IsIn, IsOptional, IsString } from 'class-validator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { AiSpeechService } from './ai-speech.service';

export class EvaluateSpeechDto {
  @IsString()
  targetText: string;

  @IsString()
  spokenText: string;

  @IsOptional()
  @IsString()
  language?: string;

  @IsOptional()
  @IsIn(['vi', 'en'])
  feedbackLanguage?: 'vi' | 'en';
}

export class AnalyzeAudioDto {
  @IsString()
  targetText: string;

  @IsString()
  audioBase64: string;

  @IsString()
  mimeType: string;

  @IsOptional()
  @IsString()
  language?: string;

  @IsOptional()
  @IsIn(['vi', 'en'])
  feedbackLanguage?: 'vi' | 'en';
}

@UseGuards(JwtAuthGuard)
@Controller('ai-speech')
export class AiSpeechController {
  constructor(private readonly aiSpeechService: AiSpeechService) {}

  @Post('evaluate')
  evaluate(@Body() dto: EvaluateSpeechDto) {
    return this.aiSpeechService.evaluatePronunciation(dto);
  }

  @Post('analyze-audio')
  analyzeAudio(@Body() dto: AnalyzeAudioDto) {
    return this.aiSpeechService.analyzeRecordedAudio(dto);
  }
}
