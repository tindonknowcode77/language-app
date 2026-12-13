import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import {
  AnalyzeUniversalVideoUrlDto,
  ExplainVideoLineDto,
  FetchYoutubeSubtitlesDto,
  TranscribeMediaAudioDto,
  TranslateSubtitlesDto,
} from './dto/video.dto';
import { VideoService } from './video.service';

@UseGuards(JwtAuthGuard)
@Controller('video')
export class VideoController {
  constructor(private readonly videoService: VideoService) {}

  @Post('youtube')
  fetchYoutube(@Body() dto: FetchYoutubeSubtitlesDto) {
    return this.videoService.fetchYoutubeSubtitles(dto);
  }

  @Post('analyze-url')
  analyzeUrl(@Body() dto: AnalyzeUniversalVideoUrlDto) {
    return this.videoService.analyzeUniversalUrl(dto);
  }

  @Post('transcribe-audio')
  transcribeAudio(@Body() dto: TranscribeMediaAudioDto) {
    return this.videoService.transcribeMediaAudio(dto);
  }

  @Post('translate-batch')
  translateBatch(@Body() dto: TranslateSubtitlesDto) {
    return this.videoService.translateSubtitleBatch(dto);
  }

  @Post('explain-line')
  explainLine(@Body() dto: ExplainVideoLineDto) {
    return this.videoService.explainVideoLine(dto);
  }
}
