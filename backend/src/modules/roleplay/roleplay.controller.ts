import {
  Body,
  Controller,
  Delete,
  Get,
  Header,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import {
  BulkSavePhrasesToSrsDto,
  CompleteDrillDto,
  GenerateCustomPatternsDto,
  GenerateCustomScenarioDto,
  GenerateSessionSummaryDto,
  PracticePatternDto,
  ReflexEvaluateDto,
  RoleplayTurnDto,
  SaveLiveSessionDto,
  SavePhraseToSrsDto,
} from './dto/roleplay.dto';
import { PatternCategory } from './sentence-patterns.data';
import {
  RoleplayCategory,
  RoleplayLanguage,
} from './roleplay-scenarios.data';
import { RoleplayService } from './roleplay.service';

@Controller('roleplay')
export class RoleplayController {
  constructor(private readonly roleplayService: RoleplayService) {}

  @Get('scenarios')
  @Header('Cache-Control', 'public, max-age=300, stale-while-revalidate=600')
  listScenarios(
    @Query('language') language?: string,
    @Query('category') category?: string,
    @Query('q') q?: string,
  ) {
    const lang: RoleplayLanguage | undefined =
      language === 'en' || language === 'zh' || language === 'ja'
        ? language
        : undefined;
    return this.roleplayService.listScenarios({
      language: lang,
      category: category as RoleplayCategory | undefined,
      q,
    });
  }

  @Get('scenarios/:id')
  getScenario(@Param('id') id: string) {
    return this.roleplayService.getScenarioById(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('custom-scenario')
  generateCustomScenario(@Body() dto: GenerateCustomScenarioDto) {
    return this.roleplayService.generateCustomScenario(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post('turn')
  processTurn(
    @CurrentUser() user: { userId: string },
    @Body() dto: RoleplayTurnDto,
  ) {
    return this.roleplayService.processRoleplayTurn(user.userId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post('reflex-evaluate')
  evaluateReflex(
    @CurrentUser() user: { userId: string },
    @Body() dto: ReflexEvaluateDto,
  ) {
    return this.roleplayService.evaluateReflex(user.userId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post('phrase-to-srs')
  savePhraseToSrs(
    @CurrentUser() user: { userId: string },
    @Body() dto: SavePhraseToSrsDto,
  ) {
    return this.roleplayService.savePhraseToSrs(user.userId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post('phrases-to-srs/bulk')
  savePhrasesToSrsBulk(
    @CurrentUser() user: { userId: string },
    @Body() dto: BulkSavePhrasesToSrsDto,
  ) {
    return this.roleplayService.savePhrasesToSrsBulk(user.userId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post('session-summary')
  generateSessionSummary(
    @CurrentUser() user: { userId: string },
    @Body() dto: GenerateSessionSummaryDto,
  ) {
    return this.roleplayService.generateSessionSummary(user.userId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post('complete-drill')
  completeDrill(
    @CurrentUser() user: { userId: string },
    @Body() dto: CompleteDrillDto,
  ) {
    return this.roleplayService.completeDrill(user.userId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('live-sessions')
  listLiveSessions(@CurrentUser() user: { userId: string }) {
    return this.roleplayService.listLiveSessions(user.userId);
  }

  @UseGuards(JwtAuthGuard)
  @Post('live-sessions')
  saveLiveSession(
    @CurrentUser() user: { userId: string },
    @Body() dto: SaveLiveSessionDto,
  ) {
    return this.roleplayService.saveLiveSession(user.userId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('live-sessions/:id')
  deleteLiveSession(
    @CurrentUser() user: { userId: string },
    @Param('id') id: string,
  ) {
    return this.roleplayService.deleteLiveSession(user.userId, id);
  }

  @Get('patterns')
  @Header('Cache-Control', 'public, max-age=300, stale-while-revalidate=600')
  listPatterns(
    @Query('language') language?: string,
    @Query('category') category?: string,
    @Query('q') q?: string,
  ) {
    const lang: RoleplayLanguage | undefined =
      language === 'en' || language === 'zh' || language === 'ja'
        ? language
        : undefined;
    return this.roleplayService.listSentencePatterns({
      language: lang,
      category: category as PatternCategory | undefined,
      q,
    });
  }

  @UseGuards(JwtAuthGuard)
  @Post('patterns/practice')
  practicePattern(
    @CurrentUser() user: { userId: string },
    @Body() dto: PracticePatternDto,
  ) {
    return this.roleplayService.practiceSentencePattern(user.userId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post('patterns/generate')
  generateCustomPatterns(@Body() dto: GenerateCustomPatternsDto) {
    return this.roleplayService.generateCustomSentencePatterns(dto);
  }
}
