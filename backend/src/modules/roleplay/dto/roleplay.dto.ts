import {
  IsArray,
  IsBoolean,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class RoleplayHistoryMessageDto {
  @IsIn(['ai', 'user'])
  role: 'ai' | 'user';

  @IsString()
  text: string;
}

export class RoleplayTurnDto {
  @IsOptional()
  @IsString()
  scenarioId?: string;

  @IsString()
  scenarioTitle: string;

  @IsString()
  aiRole: string;

  @IsString()
  userRole: string;

  @IsString()
  goal: string;

  @IsIn(['en', 'zh', 'ja'])
  language: 'en' | 'zh' | 'ja';

  @IsOptional()
  @IsIn(['vi', 'en'])
  feedbackLanguage?: 'vi' | 'en';

  @IsOptional()
  @IsIn(['natural', 'teasing', 'excited', 'serious', 'playful'])
  personality?: 'natural' | 'teasing' | 'excited' | 'serious' | 'playful';

  @IsOptional()
  @IsBoolean()
  directVietnameseCoach?: boolean;

  @IsOptional()
  @IsString()
  userText?: string;

  @IsOptional()
  @IsString()
  audioBase64?: string;

  @IsOptional()
  @IsString()
  mimeType?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RoleplayHistoryMessageDto)
  history?: RoleplayHistoryMessageDto[];
}

export class GenerateCustomScenarioDto {
  @IsString()
  topic: string;

  @IsIn(['en', 'zh', 'ja'])
  language: 'en' | 'zh' | 'ja';

  @IsOptional()
  @IsString()
  level?: string;

  @IsOptional()
  @IsString()
  category?: string;
}

export class ReflexEvaluateDto {
  @IsString()
  question: string;

  @IsOptional()
  @IsString()
  sampleAnswer?: string;

  @IsIn(['en', 'zh', 'ja'])
  language: 'en' | 'zh' | 'ja';

  @IsOptional()
  @IsIn(['vi', 'en'])
  feedbackLanguage?: 'vi' | 'en';

  @IsOptional()
  @IsIn(['natural', 'teasing', 'excited', 'serious', 'playful'])
  personality?: 'natural' | 'teasing' | 'excited' | 'serious' | 'playful';

  @IsOptional()
  @IsBoolean()
  directVietnameseCoach?: boolean;

  @IsOptional()
  @IsString()
  userText?: string;

  @IsOptional()
  @IsString()
  audioBase64?: string;

  @IsOptional()
  @IsString()
  mimeType?: string;
}

export class SavePhraseToSrsDto {
  @IsString()
  phrase: string;

  @IsOptional()
  @IsString()
  phonetic?: string;

  @IsString()
  translationVi: string;

  @IsOptional()
  @IsString()
  usageNoteVi?: string;

  @IsOptional()
  @IsString()
  scenarioId?: string;
}

export class CompleteDrillDto {
  @IsIn(['shadowing', 'reflex', 'roleplay'])
  mode: 'shadowing' | 'reflex' | 'roleplay';

  @IsOptional()
  @IsString()
  scenarioId?: string;
}

export class LiveSessionMessageDto {
  @IsIn(['user', 'ai', 'system'])
  role: 'user' | 'ai' | 'system';

  @IsString()
  text: string;

  @IsOptional()
  @IsString()
  personaName?: string;

  @IsOptional()
  @IsString()
  voiceName?: string;
}

export class SaveLiveSessionDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  personaId?: string;

  @IsOptional()
  @IsString()
  personaName?: string;

  @IsOptional()
  @IsString()
  voiceName?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  durationSeconds?: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LiveSessionMessageDto)
  messages: LiveSessionMessageDto[];
}

export class GenerateSessionSummaryDto {
  @IsOptional()
  @IsString()
  sessionId?: string;

  @IsOptional()
  @IsString()
  scenarioTitle?: string;

  @IsOptional()
  @IsIn(['en', 'zh', 'ja'])
  language?: 'en' | 'zh' | 'ja';

  @IsOptional()
  @IsIn(['vi', 'en'])
  feedbackLanguage?: 'vi' | 'en';

  @IsOptional()
  @IsNumber()
  @Min(0)
  durationSeconds?: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LiveSessionMessageDto)
  messages: LiveSessionMessageDto[];
}

export class BulkSavePhrasesToSrsDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SavePhraseToSrsDto)
  items: SavePhraseToSrsDto[];
}

export class PracticePatternDto {
  @IsString()
  pattern: string;

  @IsString()
  meaningVi: string;

  @IsString()
  applyPromptVi: string;

  @IsIn(['en', 'zh', 'ja'])
  language: 'en' | 'zh' | 'ja';

  @IsOptional()
  @IsIn(['vi', 'en'])
  feedbackLanguage?: 'vi' | 'en';

  @IsOptional()
  @IsString()
  userText?: string;

  @IsOptional()
  @IsString()
  audioBase64?: string;

  @IsOptional()
  @IsString()
  mimeType?: string;
}

export class GenerateCustomPatternsDto {
  @IsString()
  topic: string;

  @IsIn(['en', 'zh', 'ja'])
  language: 'en' | 'zh' | 'ja';

  @IsOptional()
  @IsString()
  level?: string;
}
