import { Module } from '@nestjs/common';
import { AiSpeechController } from './ai-speech.controller';
import { AiSpeechService } from './ai-speech.service';

@Module({
  controllers: [AiSpeechController],
  providers: [AiSpeechService],
  exports: [AiSpeechService],
})
export class AiSpeechModule {}
