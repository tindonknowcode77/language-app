import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  AuthUserPayload,
  CurrentUser,
} from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import {
  EnrollCardDto,
  GenerateContextQuizDto,
  ReviewCardDto,
} from './dto/review-card.dto';
import { SrsService } from './srs.service';

@UseGuards(JwtAuthGuard)
@Controller('srs')
export class SrsController {
  constructor(private readonly srsService: SrsService) {}

  @Get('due')
  getDueCards(
    @CurrentUser() user: AuthUserPayload,
    @Query('limit') limit?: number,
  ) {
    return this.srsService.getDueCards(user.userId, limit ? Number(limit) : 50);
  }

  @Get('cards')
  getAllCards(
    @CurrentUser() user: AuthUserPayload,
    @Query('limit') limit?: number,
  ) {
    return this.srsService.getAllCards(
      user.userId,
      limit ? Number(limit) : 250,
    );
  }

  @Post('enroll')
  enrollCard(
    @CurrentUser() user: AuthUserPayload,
    @Body() dto: EnrollCardDto,
  ) {
    return this.srsService.enrollCard(user.userId, dto.vocabId);
  }

  @Post('cards/:cardId/review')
  reviewCard(
    @CurrentUser() user: AuthUserPayload,
    @Param('cardId') cardId: string,
    @Body() dto: ReviewCardDto,
  ) {
    return this.srsService.reviewCard(user.userId, cardId, dto);
  }

  @Post('cards/:cardId/reset')
  resetCard(
    @CurrentUser() user: AuthUserPayload,
    @Param('cardId') cardId: string,
  ) {
    return this.srsService.resetCard(user.userId, cardId);
  }

  @Delete('cards/:cardId')
  deleteCard(
    @CurrentUser() user: AuthUserPayload,
    @Param('cardId') cardId: string,
  ) {
    return this.srsService.deleteCard(user.userId, cardId);
  }

  @Post('context-quiz')
  generateContextQuiz(@Body() dto: GenerateContextQuizDto) {
    return this.srsService.generateContextQuiz(dto);
  }
}
