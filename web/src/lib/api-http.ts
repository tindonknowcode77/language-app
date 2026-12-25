/**
 * Shared HTTP fetch & GET cache helpers used across all API modules.
 */

const DEFAULT_PROD_API_URL = 'https://language-app-qb9g.onrender.com/api';

function normalizeSingleApiUrl(raw: string): string {
  const cleaned = raw.trim().replace(/\/+$/, '');
  if (!cleaned) return '';
  return cleaned.endsWith('/api') ? cleaned : `${cleaned}/api`;
}

export function getApiBaseUrl(): string {
  const rawEnv = process.env.NEXT_PUBLIC_API_URL?.trim() || '';
  const candidates = rawEnv
    .split(',')
    .map((part) => normalizeSingleApiUrl(part))
    .filter(Boolean);

  const isLocalUrl = (u: string) =>
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(u);

  const isBrowserProd =
    typeof window !== 'undefined' &&
    window.location.hostname !== 'localhost' &&
    window.location.hostname !== '127.0.0.1';

  if (isBrowserProd) {
    const prodCandidate = candidates.find((u) => !isLocalUrl(u));
    return prodCandidate || DEFAULT_PROD_API_URL;
  }

  return candidates[0] || 'http://localhost:3000/api';
}

interface ApiEnvelope<T> {
  success?: boolean;
  data?: T;
  message?: string | string[];
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  token?: string,
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    ...options,
    headers,
  });

  const payload = (await response.json().catch(() => ({}))) as ApiEnvelope<T> & T;

  if (!response.ok) {
    const rawMsg = payload.message;
    const message = Array.isArray(rawMsg)
      ? rawMsg.join(', ')
      : rawMsg || `Request failed (${response.status})`;
    throw new Error(message);
  }

  return (payload.data !== undefined ? payload.data : payload) as T;
}

const GET_CACHE_TTL_MS = 5 * 60 * 1000;
const getCache = new Map<string, { value: unknown; expiresAt: number }>();
const inflightGets = new Map<string, Promise<unknown>>();

export async function cachedGet<T>(
  path: string,
  ttlMs = GET_CACHE_TTL_MS,
): Promise<T> {
  const now = Date.now();
  const hit = getCache.get(path);
  if (hit && hit.expiresAt > now) {
    return hit.value as T;
  }

  const inflight = inflightGets.get(path);
  if (inflight) {
    return inflight as Promise<T>;
  }

  const promise = apiRequest<T>(path)
    .then((val) => {
      getCache.set(path, { value: val, expiresAt: Date.now() + ttlMs });
      return val;
    })
    .finally(() => {
      inflightGets.delete(path);
    });

  inflightGets.set(path, promise);
  return promise;
}
