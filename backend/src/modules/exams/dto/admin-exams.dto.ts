import {
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import type {
  ExamCertType,
  ExamLevelId,
  ExamMode,
  ExamSection,
} from '../exams.types';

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

export class CreateAdminExamDto {
  @IsOptional()
  @IsString()
  @MaxLength(80)
  examId?: string;

  @IsIn(['ielts', 'jlpt', 'hsk'])
  cert!: ExamCertType;

  @IsIn(['full', 'mini'])
  mode!: ExamMode;

  @IsIn(VALID_LEVELS)
  level!: ExamLevelId;

  @IsString()
  @MaxLength(180)
  title!: string;

  @IsString()
  @MaxLength(180)
  titleVi!: string;

  @IsOptional()
  @IsString()
  @MaxLength(600)
  descriptionVi?: string;

  @IsOptional()
  @IsString()
  @MaxLength(600)
  descriptionEn?: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  topic?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(300)
  durationMinutes?: number;

  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;

  @IsArray()
  sections!: ExamSection[];
}

export class UpdateAdminExamDto {
  @IsOptional()
  @IsIn(['ielts', 'jlpt', 'hsk'])
  cert?: ExamCertType;

  @IsOptional()
  @IsIn(['full', 'mini'])
  mode?: ExamMode;

  @IsOptional()
  @IsIn(VALID_LEVELS)
  level?: ExamLevelId;

  @IsOptional()
  @IsString()
  @MaxLength(180)
  title?: string;

  @IsOptional()
  @IsString()
  @MaxLength(180)
  titleVi?: string;

  @IsOptional()
  @IsString()
  @MaxLength(600)
  descriptionVi?: string;

  @IsOptional()
  @IsString()
  @MaxLength(600)
  descriptionEn?: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  topic?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(300)
  durationMinutes?: number;

  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;

  @IsOptional()
  @IsArray()
  sections?: ExamSection[];
}
