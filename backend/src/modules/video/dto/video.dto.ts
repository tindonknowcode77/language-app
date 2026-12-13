import {
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export type VideoTranslationStyle = 'natural' | 'casual' | 'formal';

export class FetchYoutubeSubtitlesDto {
  @IsString()
  url: string;

  @IsOptional()
  @IsIn(['auto', 'en', 'zh', 'ja'])
  sourceLanguage?: 'auto' | 'en' | 'zh' | 'ja';

  @IsOptional()
  @IsIn(['natural', 'casual', 'formal'])
  translationStyle?: VideoTranslationStyle;

  @IsOptional()
  @IsBoolean()
  preferAiTranslation?: boolean;
}

export class AnalyzeUniversalVideoUrlDto {
  @IsString()
  url: string;

  @IsOptional()
  @IsIn(['auto', 'en', 'zh', 'ja'])
  sourceLanguage?: 'auto' | 'en' | 'zh' | 'ja';

  @IsOptional()
  @IsIn(['natural', 'casual', 'formal'])
  translationStyle?: VideoTranslationStyle;

  @IsOptional()
  @IsBoolean()
  preferAiTranslation?: boolean;
}

export class TranscribeMediaAudioDto {
  @IsString()
  audioBase64: string;

  @IsOptional()
  @IsString()
  mimeType?: string;

  @IsOptional()
  @IsIn(['auto', 'en', 'zh', 'ja'])
  sourceLanguage?: 'auto' | 'en' | 'zh' | 'ja';

  @IsOptional()
  @IsIn(['natural', 'casual', 'formal'])
  translationStyle?: VideoTranslationStyle;

  @IsOptional()
  @IsString()
  previousContext?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  offsetSeconds?: number;

  @IsOptional()
  @IsIn(['full', 'chunk'])
  mode?: 'full' | 'chunk';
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

  @IsOptional()
  @IsIn(['natural', 'casual', 'formal'])
  translationStyle?: VideoTranslationStyle;

  @IsOptional()
  @IsString()
  videoTitle?: string;

  @IsOptional()
  @IsString()
  previousContext?: string;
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
