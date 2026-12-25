import * as dns from 'dns';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { GeminiModule } from './common/ai/gemini.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { CurriculumModule } from './modules/curriculum/curriculum.module';
import { SrsModule } from './modules/srs/srs.module';
import { ProgressModule } from './modules/progress/progress.module';
import { AiSpeechModule } from './modules/ai-speech/ai-speech.module';
import { DictionaryModule } from './modules/dictionary/dictionary.module';
import { RoleplayModule } from './modules/roleplay/roleplay.module';
import { VideoModule } from './modules/video/video.module';
import { ExamsModule } from './modules/exams/exams.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '.env.local'],
    }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const dnsServers = configService.get<string>('DNS_SERVERS');
        if (dnsServers) {
          const parsed = dnsServers
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
          if (parsed.length > 0) {
            dns.setServers(parsed);
          }
        }
        return {
          uri: configService.getOrThrow<string>('MONGODB_URI'),
        };
      },
    }),
    GeminiModule,
    AuthModule,
    UsersModule,
    CurriculumModule,
    SrsModule,
    ProgressModule,
    AiSpeechModule,
    DictionaryModule,
    RoleplayModule,
    VideoModule,
    ExamsModule,
  ],
})
export class AppModule {}
