import { Body, Controller, Post } from '@nestjs/common';
import {
  ExplainVideoLineDto,
  FetchYoutubeSubtitlesDto,
  TranslateSubtitlesDto,
} from './dto/video.dto';
import { VideoService } from './video.service';

@Controller('video')
export class VideoController {
  constructor(private readonly videoService: VideoService) {}

  @Post('youtube')
  fetchYoutube(@Body() dto: FetchYoutubeSubtitlesDto) {
    return this.videoService.fetchYoutubeSubtitles(dto);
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
