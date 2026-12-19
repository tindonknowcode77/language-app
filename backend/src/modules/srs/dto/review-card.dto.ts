import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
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
