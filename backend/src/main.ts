import 'reflect-metadata';
import * as path from 'path';
import { Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import compression from 'compression';
import { json, urlencoded, type NextFunction, type Request, type Response } from 'express';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { createRateLimitMiddleware } from './common/middleware/rate-limit.middleware';

const LARGE_BODY_ROUTES = new Set([
  '/api/ai-speech/analyze-audio',
  '/api/roleplay/turn',
  '/api/roleplay/reflex-evaluate',
  '/api/roleplay/patterns/practice',
  '/api/video/transcribe-audio',
  '/api/exams/speaking/transcribe',
]);

function isLargeBodyRoute(routePath: string): boolean {
  if (LARGE_BODY_ROUTES.has(routePath)) return true;
  return routePath.startsWith('/api/exams/') && routePath.endsWith('/submit');
}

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

  // Compress JSON responses > 1KB (cuts subtitles, dictionary & roleplay payloads by ~75%)
  app.use(compression({ threshold: 1024 }));

  // Scoped JSON/urlencoded body limits: 15mb ONLY for audio/video uploads, 2mb everywhere else
  const smallJson = json({ limit: '2mb' });
  const largeJson = json({ limit: '15mb' });
  const smallUrlEncoded = urlencoded({ extended: true, limit: '2mb' });
  const largeUrlEncoded = urlencoded({ extended: true, limit: '15mb' });

  app.use((req: Request, res: Response, next: NextFunction) => {
    const parser = isLargeBodyRoute(req.path) ? largeJson : smallJson;
    parser(req, res, next);
  });
  app.use((req: Request, res: Response, next: NextFunction) => {
    const parser = isLargeBodyRoute(req.path)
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

  // Render health-check & root status routes
  const healthPayload = () => ({
    status: 'ok',
    service: 'hungeo-backend',
    apiPrefix: '/api',
    wsLivePath: '/ws/live',
    timestamp: new Date().toISOString(),
  });
  expressApp.get('/', (_req: Request, res: Response) => {
    res.status(200).json(healthPayload());
  });
  expressApp.get('/api/health', (_req: Request, res: Response) => {
    res.status(200).json(healthPayload());
  });

  const port = Number(configService.get<string>('PORT') || 3000);
  await app.listen(port, '0.0.0.0');

  // Attach Gemini Live WebSocket Proxy on the SAME HTTP port (/ws/live) so Render single-port deploy works out of the box!
  try {
    const wsProxyPath = path.resolve(__dirname, '..', 'ws-proxy.js');
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const wsProxyMod = require(wsProxyPath) as {
      attachLiveWsProxy?: (opts: { server: unknown; path: string }) => unknown;
    };
    wsProxyMod.attachLiveWsProxy?.({
      server: app.getHttpServer(),
      path: '/ws/live',
    });
  } catch (err) {
    Logger.warn(
      `Could not attach embedded Gemini Live WS proxy: ${err instanceof Error ? err.message : String(err)}`,
      'Bootstrap',
    );
  }

  Logger.log(
    `Hungeo API running on port ${port} (/api & /ws/live)`,
    'Bootstrap',
  );
}

bootstrap();
