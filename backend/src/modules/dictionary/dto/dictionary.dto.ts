import {
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

export class SyncDictionaryDto {
  @IsIn(['webster', 'wordlist', 'hsk', 'jlpt', 'both', 'all', 'custom'])
  source: 'webster' | 'wordlist' | 'hsk' | 'jlpt' | 'both' | 'all' | 'custom';

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(10)
  @Max(500000)
  limit?: number;

  @IsOptional()
  @IsString()
  customUrl?: string;
}

export class ImportDictionaryToLessonDto {
  @IsString()
  lessonId: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  words?: string[];

  @IsOptional()
  @IsIn(['en', 'zh', 'ja'])
  language?: 'en' | 'zh' | 'ja';

  @IsOptional()
  @IsString()
  level?: string;

  @IsOptional()
  @IsString()
  query?: string;

  @IsOptional()
  @IsString()
  letter?: string;

  @IsOptional()
  @IsBoolean()
  hasDefinitionOnly?: boolean;

  @IsOptional()
  @IsBoolean()
  random?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;

  @IsOptional()
  @IsBoolean()
  autoEnrichAudio?: boolean;

  @IsOptional()
  @IsBoolean()
  autoTranslateVi?: boolean;
}

export class QuickLookupDto {
  @IsString()
  word: string;

  @IsOptional()
  @IsString()
  contextSentence?: string;

  @IsOptional()
  @IsIn(['en', 'zh', 'ja'])
  language?: 'en' | 'zh' | 'ja';
}
