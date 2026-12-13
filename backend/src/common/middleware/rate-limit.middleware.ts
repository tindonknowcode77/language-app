import type { NextFunction, Request, Response } from 'express';

interface Bucket {
  timestamps: number[];
}

interface RateLimitRule {
  name: string;
  maxRequests: number;
  windowMs: number;
  match: (path: string, method: string) => boolean;
}

const RULES: RateLimitRule[] = [
  {
    name: 'auth',
    maxRequests: 25,
    windowMs: 15 * 60 * 1000,
    match: (path, method) =>
      method === 'POST' &&
      (path.startsWith('/api/auth/login') ||
        path.startsWith('/api/auth/register') ||
        path.startsWith('/api/auth/admin/') ||
        path.startsWith('/api/auth/google')),
  },
  {
    name: 'ai',
    maxRequests: 60,
    windowMs: 60 * 1000,
    match: (path, method) =>
      method === 'POST' &&
      (path.startsWith('/api/video/') ||
        path.startsWith('/api/roleplay/') ||
        path.startsWith('/api/ai-speech/') ||
        path.startsWith('/api/dictionary/quick-lookup') ||
        path.endsWith('/translate-vi')),
  },
  {
    name: 'general',
    maxRequests: 240,
    windowMs: 60 * 1000,
    match: () => true,
  },
];

function getClientIp(req: Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || 'unknown';
}

export function createRateLimitMiddleware() {
  const buckets = new Map<string, Bucket>();

  // Periodically prune stale buckets to prevent unbounded memory growth
  const cleanupTimer = setInterval(() => {
    const now = Date.now();
    const maxWindow = 15 * 60 * 1000;
    for (const [key, bucket] of buckets.entries()) {
      bucket.timestamps = bucket.timestamps.filter((t) => now - t < maxWindow);
      if (bucket.timestamps.length === 0) {
        buckets.delete(key);
      }
    }
  }, 5 * 60 * 1000);
  cleanupTimer.unref?.();

  return (req: Request, res: Response, next: NextFunction) => {
    if (req.method === 'OPTIONS') {
      return next();
    }

    const path = req.path || req.originalUrl || '';
    const rule = RULES.find((r) => r.match(path, req.method)) ?? RULES[RULES.length - 1];
    const ip = getClientIp(req);
    const key = `${rule.name}:${ip}`;
    const now = Date.now();

    let bucket = buckets.get(key);
    if (!bucket) {
      bucket = { timestamps: [] };
      buckets.set(key, bucket);
    }

    bucket.timestamps = bucket.timestamps.filter((t) => now - t < rule.windowMs);

    if (bucket.timestamps.length >= rule.maxRequests) {
      const oldest = bucket.timestamps[0] ?? now;
      const retryAfterSec = Math.max(
        1,
        Math.ceil((rule.windowMs - (now - oldest)) / 1000),
      );
      res.setHeader('Retry-After', String(retryAfterSec));
      res.status(429).json({
        statusCode: 429,
        message:
          rule.name === 'auth'
            ? 'Bạn đã thao tác đăng nhập/đăng ký quá nhiều lần. Vui lòng thử lại sau ít phút.'
            : 'Bạn gửi yêu cầu quá nhanh. Vui lòng chờ vài giây rồi thử lại.',
      });
      return;
    }

    bucket.timestamps.push(now);
    res.setHeader('X-RateLimit-Limit', String(rule.maxRequests));
    res.setHeader(
      'X-RateLimit-Remaining',
      String(Math.max(0, rule.maxRequests - bucket.timestamps.length)),
    );
    next();
  };
}
