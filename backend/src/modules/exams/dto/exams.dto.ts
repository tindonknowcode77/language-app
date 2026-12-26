import { Type } from 'class-transformer';
import {
  IsArray,
  IsIn,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import type {
  ExamCertType,
  ExamLanguage,
  ExamLevelId,
  ExamSkill,
} from '../exams.types';

const ALL_LEVEL_IDS: ExamLevelId[] = [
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

export class SpeakingAnswerDto {
  @IsString()
  promptId!: string;

  @IsOptional()
  @IsString()
  @MaxLength(8000)
  transcript?: string;

  @IsOptional()
  @IsString()
  audioBase64?: string;

  @IsOptional()
  @IsString()
  mimeType?: string;
}

export class SubmitExamDto {
  @IsOptional()
  @IsObject()
  objectiveAnswers?: Record<string, string>;

  @IsOptional()
  @IsObject()
  writingAnswers?: Record<string, string>;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SpeakingAnswerDto)
  speakingAnswers?: SpeakingAnswerDto[];

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(18000)
  durationSeconds?: number;

  @IsOptional()
  @IsIn(['vi', 'en'])
  feedbackLanguage?: 'vi' | 'en';
}

export class GenerateCustomExamDto {
  @IsOptional()
  @IsIn(['ielts', 'jlpt', 'hsk'])
  cert?: ExamCertType;

  @IsIn(ALL_LEVEL_IDS)
  level!: ExamLevelId;

  @IsIn([
    'listening',
    'reading',
    'writing',
    'speaking',
    'vocabulary',
    'grammar',
  ])
  skill!: ExamSkill;

  @IsString()
  @MaxLength(120)
  topic!: string;
}

export class TranscribeSpeakingAudioDto {
  @IsString()
  audioBase64!: string;

  @IsString()
  mimeType!: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  question?: string;

  @IsOptional()
  @IsIn(['en', 'ja', 'zh'])
  language?: ExamLanguage;
}
