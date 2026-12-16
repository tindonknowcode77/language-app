import {
  Body,
  Controller,
  Get,
  Header,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import {
  ImportDictionaryToLessonDto,
  QuickLookupDto,
  SyncDictionaryDto,
} from './dto/dictionary.dto';
import { DictionaryService } from './dictionary.service';
import { DictionaryLanguage } from './schemas/dictionary-entry.schema';

function parseLanguage(raw?: string): DictionaryLanguage | undefined {
  if (raw === 'en' || raw === 'zh' || raw === 'ja') return raw;
  return undefined;
}

@Controller('dictionary')
export class DictionaryController {
  constructor(private readonly dictionaryService: DictionaryService) {}

  @Get('stats')
  @Header('Cache-Control', 'public, max-age=120, stale-while-revalidate=300')
  getStats() {
    return this.dictionaryService.getStats();
  }

  @Get('search')
  search(
    @Query('q') q?: string,
    @Query('language') language?: string,
    @Query('level') level?: string,
    @Query('letter') letter?: string,
    @Query('hasDefinition') hasDefinition?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.dictionaryService.search({
      q,
      language: parseLanguage(language),
      level,
      letter,
      hasDefinition: hasDefinition === 'true',
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 24,
    });
  }

  @Get('random')
  random(
    @Query('count') count?: string,
    @Query('hasDefinition') hasDefinition?: string,
    @Query('language') language?: string,
    @Query('level') level?: string,
  ) {
    return this.dictionaryService.getRandomWords(
      count ? Number(count) : 8,
      hasDefinition !== 'false',
      parseLanguage(language),
      level,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Post('quick-lookup')
  quickLookup(@Body() dto: QuickLookupDto) {
    return this.dictionaryService.quickLookup(dto);
  }

  @Get('word/:word')
  getWord(
    @Param('word') word: string,
    @Query('enrich') enrich?: string,
    @Query('translateVi') translateVi?: string,
    @Query('language') language?: string,
  ) {
    return this.dictionaryService.getWord(
      word,
      enrich !== 'false',
      translateVi !== 'false',
      parseLanguage(language),
    );
  }

  @UseGuards(JwtAuthGuard)
  @Post('word/:word/translate-vi')
  retranslateWordToVietnamese(
    @Param('word') word: string,
    @Query('language') language?: string,
  ) {
    return this.dictionaryService.retranslateWordToVietnamese(
      word,
      parseLanguage(language),
    );
  }

  @UseGuards(JwtAuthGuard)
  @Post('word/:word/srs')
  saveWordToSrs(
    @CurrentUser() user: { userId: string },
    @Param('word') word: string,
    @Query('language') language?: string,
  ) {
    return this.dictionaryService.saveWordToSrs(
      user.userId,
      word,
      parseLanguage(language),
    );
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Get('admin/sync-status')
  getSyncStatus() {
    return this.dictionaryService.getStats();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Post('admin/sync')
  startSync(@Body() dto: SyncDictionaryDto) {
    return this.dictionaryService.startSync(dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Post('admin/import-to-lesson')
  importToLesson(@Body() dto: ImportDictionaryToLessonDto) {
    return this.dictionaryService.importToLesson(dto);
  }
}
