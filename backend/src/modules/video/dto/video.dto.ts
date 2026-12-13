import {
  IsArray,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class FetchYoutubeSubtitlesDto {
  @IsString()
  url: string;

  @IsOptional()
  @IsIn(['auto', 'en', 'zh', 'ja'])
  sourceLanguage?: 'auto' | 'en' | 'zh' | 'ja';
}

export class SubtitleLineInputDto {
  @IsInt()
  @Min(0)
  index: number;

  @IsString()
  text: string;
}

export class TranslateSubtitlesDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SubtitleLineInputDto)
  lines: SubtitleLineInputDto[];

  @IsOptional()
  @IsIn(['en', 'zh', 'ja'])
  sourceLanguage?: 'en' | 'zh' | 'ja';

  @IsOptional()
  @IsIn(['vi', 'en'])
  targetLanguage?: 'vi' | 'en';
}

export class ExplainVideoLineDto {
  @IsString()
  sentence: string;

  @IsOptional()
  @IsString()
  prevSentence?: string;

  @IsOptional()
  @IsString()
  nextSentence?: string;

  @IsOptional()
  @IsIn(['en', 'zh', 'ja'])
  sourceLanguage?: 'en' | 'zh' | 'ja';

  @IsOptional()
  @IsIn(['vi', 'en'])
  feedbackLanguage?: 'vi' | 'en';
}
