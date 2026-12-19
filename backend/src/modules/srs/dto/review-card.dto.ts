import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';

export class ReviewCardDto {
  /**
   * SM-2 quality rating from 0 (complete blackout) to 5 (perfect recall).
   */
  @IsInt()
  @Min(0)
  @Max(5)
  quality: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  responseTimeMs?: number;

  /**
   * When true, user is doing unlimited free-repeat practice outside the due schedule.
   */
  @IsOptional()
  @IsBoolean()
  practiceMode?: boolean;
}

export class EnrollCardDto {
  @IsString()
  vocabId: string;
}

export class ContextQuizCardInputDto {
  @IsString()
  cardId: string;

  @IsString()
  term: string;

  @IsString()
  translation: string;

  @IsOptional()
  @IsString()
  phonetic?: string;

  @IsOptional()
  @IsString()
  exampleSentence?: string;

  @IsOptional()
  @IsString()
  language?: 'en' | 'zh' | 'ja';
}

export class GenerateContextQuizDto {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(10)
  @ValidateNested({ each: true })
  @Type(() => ContextQuizCardInputDto)
  cards: ContextQuizCardInputDto[];

  @IsOptional()
  @IsBoolean()
  fresh?: boolean;
}
