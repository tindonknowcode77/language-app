import type { VideoSubtitleCue } from '@/lib/types';

export interface YTPlayerInstance {
  destroy: () => void;
  getCurrentTime: () => number;
  getPlayerState: () => number;
  pauseVideo: () => void;
  playVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  setPlaybackRate: (rate: number) => void;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        element: HTMLElement | string,
        options: {
          videoId: string;
          width?: string | number;
          height?: string | number;
          playerVars?: Record<string, string | number>;
          events?: {
            onReady?: (e: { target: YTPlayerInstance }) => void;
            onStateChange?: (e: { data: number }) => void;
          };
        },
      ) => YTPlayerInstance;
      PlayerState?: {
        PLAYING: number;
        PAUSED: number;
        ENDED: number;
      };
    };
    onYouTubeIframeAPIReady?: () => void;
    documentPictureInPicture?: {
      requestWindow: (options?: {
        width?: number;
        height?: number;
      }) => Promise<Window>;
      window?: Window | null;
    };
  }
}

export interface PresetVideo {
  videoId: string;
  titleVi: string;
  titleEn: string;
  channel: string;
  lang: 'en' | 'zh' | 'ja';
  level: string;
  badge: string;
}

export const PRESET_VIDEOS: PresetVideo[] = [
  {
    videoId: 'arj7oStGLkU',
    titleVi: 'Bên trong tâm trí kẻ trì hoãn (TED Talk siêu vui)',
    titleEn: 'Inside the Mind of a Master Procrastinator',
    channel: 'TED · Tim Urban',
    lang: 'en',
    level: 'B1–B2',
    badge: '🇺🇸 Anh · Có sẵn sub Việt',
  },
  {
    videoId: 'H14bBuluwB8',
    titleVi: 'Grit: Sức mạnh của đam mê & bền bỉ (Nghe rõ, dễ hiểu)',
    titleEn: 'Grit: The Power of Passion and Perseverance',
    channel: 'TED · Angela Lee Duckworth',
    lang: 'en',
    level: 'B1',
    badge: '🇺🇸 Anh · Ngắn 6 phút',
  },
  {
    videoId: 'UF8uR6Z6KLc',
    titleVi: 'Bài phát biểu kinh điển của Steve Jobs tại Stanford',
    titleEn: "Steve Jobs' 2005 Stanford Commencement Address",
    channel: 'Stanford',
    lang: 'en',
    level: 'B1–B2',
    badge: '🇺🇸 Anh · Dịch AI theo ngữ cảnh',
  },
  {
    videoId: 'iG9CE55wbtY',
    titleVi: 'Trường học có đang giết chết sự sáng tạo?',
    titleEn: 'Do schools kill creativity?',
    channel: 'TED · Sir Ken Robinson',
    lang: 'en',
    level: 'B2',
    badge: '🇬🇧 Anh-Anh · Hài hước',
  },
];

export function formatTimestamp(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function parseSrtTimeToSeconds(raw: string): number {
  const cleaned = raw.trim().replace(',', '.');
  const parts = cleaned.split(':').map(Number);
  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  if (parts.length === 2) {
    return parts[0] * 60 + parts[1];
  }
  return Number(cleaned) || 0;
}

export function parseSrtOrVtt(content: string): VideoSubtitleCue[] {
  const normalized = content
    .replace(/^\uFEFF/, '')
    .replace(/\r\n/g, '\n')
    .replace(/^WEBVTT[^\n]*\n*/i, '');

  const blocks = normalized.split(/\n{2,}/);
  const cues: VideoSubtitleCue[] = [];

  for (const block of blocks) {
    const lines = block
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) continue;

    const timeLineIdx = lines.findIndex((l) => l.includes('-->'));
    if (timeLineIdx === -1) continue;

    const [startRaw, endRawWithSettings] = lines[timeLineIdx].split('-->');
    if (!startRaw || !endRawWithSettings) continue;
    const endRaw = endRawWithSettings.trim().split(/\s+/)[0];

    const start = parseSrtTimeToSeconds(startRaw);
    const end = parseSrtTimeToSeconds(endRaw);
    const text = lines
      .slice(timeLineIdx + 1)
      .join(' ')
      .replace(/<[^>]+>/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    if (!text) continue;
    cues.push({
      index: cues.length,
      start: Number(start.toFixed(2)),
      end: Number(Math.max(start + 0.4, end).toFixed(2)),
      text,
    });
  }

  return cues;
}

export function loadYouTubeIframeApi(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (window.YT?.Player) return Promise.resolve();

  return new Promise((resolve) => {
    const existing = document.getElementById('yt-iframe-api-script');
    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (prevCallback) prevCallback();
      resolve();
    };

    if (!existing) {
      const script = document.createElement('script');
      script.id = 'yt-iframe-api-script';
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      document.body.appendChild(script);
    } else {
      const poll = setInterval(() => {
        if (window.YT?.Player) {
          clearInterval(poll);
          resolve();
        }
      }, 100);
      setTimeout(() => clearInterval(poll), 10000);
    }
  });
}
