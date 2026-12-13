import 'reflect-metadata';
import { Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { json, urlencoded, type NextFunction, type Request, type Response } from 'express';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { createRateLimitMiddleware } from './common/middleware/rate-limit.middleware';

const LARGE_BODY_ROUTES = new Set([
  '/api/ai-speech/analyze-audio',
  '/api/roleplay/turn',
  '/api/roleplay/reflex-evaluate',
  '/api/video/transcribe-audio',
]);

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bodyParser: false });
  const configService = app.get(ConfigService);

  const expressApp = app.getHttpAdapter().getInstance();
  expressApp.set('trust proxy', 1);
  expressApp.disable('x-powered-by');

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );

  // Scoped JSON/urlencoded body limits: 15mb ONLY for audio/video uploads, 2mb everywhere else
  const smallJson = json({ limit: '2mb' });
  const largeJson = json({ limit: '15mb' });
  const smallUrlEncoded = urlencoded({ extended: true, limit: '2mb' });
  const largeUrlEncoded = urlencoded({ extended: true, limit: '15mb' });

  app.use((req: Request, res: Response, next: NextFunction) => {
    const parser = LARGE_BODY_ROUTES.has(req.path) ? largeJson : smallJson;
    parser(req, res, next);
  });
  app.use((req: Request, res: Response, next: NextFunction) => {
    const parser = LARGE_BODY_ROUTES.has(req.path)
      ? largeUrlEncoded
      : smallUrlEncoded;
    parser(req, res, next);
  });

  app.setGlobalPrefix('api');

  const rawCorsOrigin =
    configService.get<string>('CORS_ORIGIN') || 'http://localhost:3001';
  const corsOrigins = rawCorsOrigin
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  app.enableCors({
    origin: corsOrigins.length === 1 ? corsOrigins[0] : corsOrigins,
    credentials: true,
  });

  app.use(createRateLimitMiddleware());

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  app.useGlobalInterceptors(new TransformInterceptor());

  const port = Number(configService.get<string>('PORT') || 3000);
  await app.listen(port, '0.0.0.0');
  Logger.log(`Language App API running on port ${port} (/api)`, 'Bootstrap');
}

bootstrap();
