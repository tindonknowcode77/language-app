'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookmarkCheck,
  BookmarkPlus,
  Brain,
  Check,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Eye,
  EyeOff,
  FileText,
  Gauge,
  Languages,
  Loader2,
  Mic,
  Pause,
  Play,
  Repeat,
  Search,
  Sparkles,
  Upload,
  Volume2,
  X,
  Youtube,
} from 'lucide-react';
import { ClickableText } from '@/components/WordLookupProvider';
import { api } from '@/lib/api';
import type {
  Locale,
  RoleplayLanguage,
  VideoLineExplanation,
  VideoSubtitleCue,
} from '@/lib/types';

interface VideoLearnViewProps {
  locale: Locale;
  token: string;
  onWordSavedToSrs: () => Promise<void> | void;
  onPracticeSpeech: (phrase: string) => void;
}

interface YTPlayerInstance {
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
  }
}

interface PresetVideo {
  videoId: string;
  titleVi: string;
  titleEn: string;
  channel: string;
  lang: 'en' | 'zh' | 'ja';
  level: string;
  badge: string;
}

const PRESET_VIDEOS: PresetVideo[] = [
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

function formatTimestamp(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function parseSrtTimeToSeconds(raw: string): number {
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

function parseSrtOrVtt(content: string): VideoSubtitleCue[] {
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

function loadYouTubeIframeApi(): Promise<void> {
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

export function VideoLearnView({
  locale,
  token,
  onWordSavedToSrs,
  onPracticeSpeech,
}: VideoLearnViewProps) {
  const [sourceMode, setSourceMode] = useState<'youtube' | 'local'>('youtube');
  const [urlInput, setUrlInput] = useState('');
  const [sourceLang, setSourceLang] = useState<'auto' | 'en' | 'zh' | 'ja'>(
    'auto',
  );

  // Active loaded video state
  const [activeMode, setActiveMode] = useState<'youtube' | 'local' | null>(null);
  const [videoId, setVideoId] = useState<string | null>(null);
  const [localVideoUrl, setLocalVideoUrl] = useState<string | null>(null);
  const [videoTitle, setVideoTitle] = useState('');
  const [videoAuthor, setVideoAuthor] = useState('');
  const [detectedLang, setDetectedLang] = useState<RoleplayLanguage>('en');
  const [cues, setCues] = useState<VideoSubtitleCue[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [loadingVideo, setLoadingVideo] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Playback & dual-subtitle controls
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [showViSub, setShowViSub] = useState(true);
  const [loopSentence, setLoopSentence] = useState(false);
  const [autoPauseOnWord, setAutoPauseOnWord] = useState(true);
  const [transcriptSearch, setTranscriptSearch] = useState('');
  const [translatingChunk, setTranslatingChunk] = useState(false);

  // Sentence deep explanation state
  const [explanation, setExplanation] = useState<VideoLineExplanation | null>(
    null,
  );
  const [loadingExplain, setLoadingExplain] = useState(false);
  const [explainError, setExplainError] = useState<string | null>(null);

  // SRS save state
  const [savedKeys, setSavedKeys] = useState<Record<string, boolean>>({});
  const [savingKey, setSavingKey] = useState<string | null>(null);

  // Player refs
  const ytContainerRef = useRef<HTMLDivElement | null>(null);
  const ytPlayerRef = useRef<YTPlayerInstance | null>(null);
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const transcriptContainerRef = useRef<HTMLDivElement | null>(null);
  const activeLineRef = useRef<HTMLButtonElement | null>(null);
  const translatingIndicesRef = useRef<Set<number>>(new Set());
  const loopSentenceRef = useRef(false);
  const activeCueRef = useRef<VideoSubtitleCue | null>(null);

  useEffect(() => {
    loopSentenceRef.current = loopSentence;
  }, [loopSentence]);

  // Cleanup local object URL on unmount
  useEffect(() => {
    return () => {
      if (localVideoUrl) URL.revokeObjectURL(localVideoUrl);
    };
  }, [localVideoUrl]);

  // Find currently active subtitle cue
  const activeCueIndex = useMemo(() => {
    if (cues.length === 0) return -1;
    for (let i = 0; i < cues.length; i++) {
      if (currentTime >= cues[i].start - 0.08 && currentTime <= cues[i].end + 0.12) {
        return i;
      }
    }
    // Keep last spoken cue slightly visible if in a tiny gap (< 1.5s)
    for (let i = cues.length - 1; i >= 0; i--) {
      if (currentTime > cues[i].end && currentTime - cues[i].end < 1.5) {
        return i;
      }
    }
    return -1;
  }, [cues, currentTime]);

  const activeCue = activeCueIndex >= 0 ? cues[activeCueIndex] : null;

  useEffect(() => {
    activeCueRef.current = activeCue;
  }, [activeCue]);

  // Smoothly auto-scroll transcript list ONLY inside its own scroll box
  useEffect(() => {
    if (
      activeLineRef.current &&
      transcriptContainerRef.current &&
      !transcriptSearch.trim()
    ) {
      const container = transcriptContainerRef.current;
      const item = activeLineRef.current;
      const itemTop = item.offsetTop;
      const itemBottom = itemTop + item.offsetHeight;
      const viewTop = container.scrollTop;
      const viewBottom = viewTop + container.clientHeight;
      if (itemTop < viewTop + 20 || itemBottom > viewBottom - 20) {
        container.scrollTo({
          top: Math.max(0, itemTop - container.clientHeight / 3),
          behavior: 'smooth',
        });
      }
    }
  }, [activeCueIndex, transcriptSearch]);

  // Progressive batch Vietnamese translation around the current playback position
  const translateMissingAround = useCallback(
    async (
      allCues: VideoSubtitleCue[],
      startIdx: number,
      lang: RoleplayLanguage,
    ) => {
      const windowSlice = allCues
        .slice(Math.max(0, startIdx), Math.min(allCues.length, startIdx + 30))
        .filter(
          (c) =>
            !c.translationVi?.trim() && !translatingIndicesRef.current.has(c.index),
        );

      if (windowSlice.length === 0) return;

      for (const c of windowSlice) {
        translatingIndicesRef.current.add(c.index);
      }
      setTranslatingChunk(true);
      try {
        const res = await api.translateVideoSubtitles({
          lines: windowSlice.map((c) => ({ index: c.index, text: c.text })),
          sourceLanguage: lang,
          targetLanguage: 'vi',
        });
        if (Object.keys(res.translations).length > 0) {
          setCues((prev) =>
            prev.map((c) =>
              res.translations[c.index]
                ? { ...c, translationVi: res.translations[c.index] }
                : c,
            ),
          );
        }
      } catch {
        // Release indices so user can retry
        for (const c of windowSlice) {
          translatingIndicesRef.current.delete(c.index);
        }
      } finally {
        setTranslatingChunk(false);
      }
    },
    [],
  );

  // Trigger progressive translation automatically when playback nears untranslated lines
  useEffect(() => {
    if (cues.length === 0) return;
    const baseIdx = activeCueIndex >= 0 ? activeCueIndex : 0;
    const hasMissingAhead = cues
      .slice(baseIdx, baseIdx + 15)
      .some(
        (c) =>
          !c.translationVi?.trim() && !translatingIndicesRef.current.has(c.index),
      );
    if (hasMissingAhead) {
      void translateMissingAround(cues, baseIdx, detectedLang);
    }
  }, [activeCueIndex, cues, detectedLang, translateMissingAround]);

  // Mount & sync YouTube IFrame Player whenever videoId changes
  useEffect(() => {
    if (activeMode !== 'youtube' || !videoId) return;

    let cancelled = false;
    let pollTimer: ReturnType<typeof setInterval> | null = null;

    void loadYouTubeIframeApi().then(() => {
      if (cancelled || !ytContainerRef.current || !window.YT?.Player) return;

      if (ytPlayerRef.current) {
        try {
          ytPlayerRef.current.destroy();
        } catch {
          // ignore
        }
        ytPlayerRef.current = null;
      }

      ytContainerRef.current.innerHTML = '';
      const hostEl = document.createElement('div');
      ytContainerRef.current.appendChild(hostEl);

      ytPlayerRef.current = new window.YT.Player(hostEl, {
        videoId,
        width: '100%',
        height: '100%',
        playerVars: {
          rel: 0,
          modestbranding: 1,
          cc_load_policy: 0,
          playsinline: 1,
        },
        events: {
          onReady: (e) => {
            e.target.setPlaybackRate(playbackRate);
          },
          onStateChange: (e) => {
            const playingState = window.YT?.PlayerState?.PLAYING ?? 1;
            setIsPlaying(e.data === playingState);
          },
        },
      });

      pollTimer = setInterval(() => {
        const player = ytPlayerRef.current;
        if (!player || typeof player.getCurrentTime !== 'function') return;
        const t = player.getCurrentTime();
        if (Number.isFinite(t)) {
          setCurrentTime(t);
          if (
            loopSentenceRef.current &&
            activeCueRef.current &&
            t >= activeCueRef.current.end - 0.05
          ) {
            player.seekTo(activeCueRef.current.start, true);
          }
        }
      }, 150);
    });

    return () => {
      cancelled = true;
      if (pollTimer) clearInterval(pollTimer);
      if (ytPlayerRef.current) {
        try {
          ytPlayerRef.current.destroy();
        } catch {
          // ignore
        }
        ytPlayerRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeMode, videoId]);

  const seekToTime = useCallback(
    (sec: number, autoPlay = true) => {
      const target = Math.max(0, sec);
      setCurrentTime(target);
      if (activeMode === 'youtube' && ytPlayerRef.current) {
        ytPlayerRef.current.seekTo(target, true);
        if (autoPlay) ytPlayerRef.current.playVideo();
      } else if (activeMode === 'local' && localVideoRef.current) {
        localVideoRef.current.currentTime = target;
        if (autoPlay) void localVideoRef.current.play();
      }
    },
    [activeMode],
  );

  const pausePlayback = useCallback(() => {
    if (activeMode === 'youtube' && ytPlayerRef.current) {
      ytPlayerRef.current.pauseVideo();
    } else if (activeMode === 'local' && localVideoRef.current) {
      localVideoRef.current.pause();
    }
    setIsPlaying(false);
  }, [activeMode]);

  const togglePlayPause = useCallback(() => {
    if (activeMode === 'youtube' && ytPlayerRef.current) {
      if (isPlaying) ytPlayerRef.current.pauseVideo();
      else ytPlayerRef.current.playVideo();
    } else if (activeMode === 'local' && localVideoRef.current) {
      if (localVideoRef.current.paused) void localVideoRef.current.play();
      else localVideoRef.current.pause();
    }
  }, [activeMode, isPlaying]);

  const handleChangeSpeed = (nextRate: number) => {
    setPlaybackRate(nextRate);
    if (activeMode === 'youtube' && ytPlayerRef.current) {
      ytPlayerRef.current.setPlaybackRate(nextRate);
    } else if (activeMode === 'local' && localVideoRef.current) {
      localVideoRef.current.playbackRate = nextRate;
    }
  };

  const handleLoadYoutube = async (
    rawUrl: string,
    langOverride?: 'auto' | 'en' | 'zh' | 'ja',
  ) => {
    const trimmed = rawUrl.trim();
    if (!trimmed) return;
    setLoadingVideo(true);
    setError(null);
    setNotice(null);
    setExplanation(null);
    setExplainError(null);
    translatingIndicesRef.current.clear();

    try {
      const res = await api.fetchYoutubeVideo({
        url: trimmed,
        sourceLanguage: langOverride ?? sourceLang,
      });
      setActiveMode('youtube');
      setVideoId(res.videoId);
      setVideoTitle(res.title);
      setVideoAuthor(res.author);
      setDetectedLang(res.detectedLanguage);
      setCues(res.cues);
      setNotice(res.notice || null);
      setCurrentTime(0);
      setLoopSentence(false);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : locale === 'vi'
            ? 'Không tải được video YouTube này.'
            : 'Failed to load YouTube video.',
      );
    } finally {
      setLoadingVideo(false);
    }
  };

  const handleLocalVideoFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (localVideoUrl) URL.revokeObjectURL(localVideoUrl);
    const nextUrl = URL.createObjectURL(file);
    setLocalVideoUrl(nextUrl);
    setActiveMode('local');
    setVideoId(null);
    setVideoTitle(file.name);
    setVideoAuthor(locale === 'vi' ? 'Video trên máy của bạn' : 'Local Video');
    setCurrentTime(0);
    setError(null);
    setExplanation(null);
  };

  const handleLocalSubtitleFile = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const parsed = parseSrtOrVtt(text);
    if (parsed.length === 0) {
      setError(
        locale === 'vi'
          ? 'Không đọc được phụ đề từ file này. Hãy chọn file .srt hoặc .vtt hợp lệ.'
          : 'Could not parse subtitles from this file (.srt / .vtt).',
      );
      return;
    }
    setError(null);
    setNotice(null);
    translatingIndicesRef.current.clear();
    const lang: RoleplayLanguage =
      sourceLang === 'auto'
        ? /[\u3040-\u30ff]/.test(parsed[0].text)
          ? 'ja'
          : /[\u4e00-\u9fff]/.test(parsed[0].text)
            ? 'zh'
            : 'en'
        : sourceLang;
    setDetectedLang(lang);
    setCues(parsed);
    void translateMissingAround(parsed, 0, lang);
  };

  const handleExplainCurrentCue = async (cue: VideoSubtitleCue) => {
    pausePlayback();
    setLoadingExplain(true);
    setExplainError(null);
    setExplanation(null);
    try {
      const prevCue = cues[cue.index - 1]?.text;
      const nextCue = cues[cue.index + 1]?.text;
      const res = await api.explainVideoLine({
        sentence: cue.text,
        prevSentence: prevCue,
        nextSentence: nextCue,
        sourceLanguage: detectedLang,
        feedbackLanguage: locale,
      });
      setExplanation(res);
    } catch (err) {
      setExplainError(
        err instanceof Error
          ? err.message
          : locale === 'vi'
            ? 'Không phân tích được câu này lúc này.'
            : 'Failed to explain this line.',
      );
    } finally {
      setLoadingExplain(false);
    }
  };

  const handleSavePhraseToSrs = async (payload: {
    phrase: string;
    phonetic?: string;
    translationVi: string;
    usageNoteVi?: string;
  }) => {
    const key = payload.phrase.trim().toLowerCase();
    if (!key || savingKey) return;
    setSavingKey(key);
    try {
      await api.saveRoleplayPhraseToSrs(token, {
        phrase: payload.phrase.trim(),
        phonetic: payload.phonetic,
        translationVi: payload.translationVi.trim() || payload.phrase.trim(),
        usageNoteVi: payload.usageNoteVi || videoTitle,
        scenarioId: videoId ? `video-${videoId}` : 'video-learn',
      });
      setSavedKeys((prev) => ({ ...prev, [key]: true }));
      await onWordSavedToSrs();
    } catch {
      // ignore transient error
    } finally {
      setSavingKey(null);
    }
  };

  const speakSentence = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang =
      detectedLang === 'zh'
        ? 'zh-CN'
        : detectedLang === 'ja'
          ? 'ja-JP'
          : 'en-US';
    u.rate = 0.92;
    window.speechSynthesis.speak(u);
  };

  const handleJumpRelativeCue = (delta: -1 | 1) => {
    if (cues.length === 0) return;
    const base = activeCueIndex >= 0 ? activeCueIndex : 0;
    const nextIdx = Math.max(0, Math.min(cues.length - 1, base + delta));
    seekToTime(cues[nextIdx].start, true);
  };

  const filteredCues = useMemo(() => {
    const q = transcriptSearch.trim().toLowerCase();
    if (!q) return cues;
    return cues.filter(
      (c) =>
        c.text.toLowerCase().includes(q) ||
        (c.translationVi || '').toLowerCase().includes(q),
    );
  }, [cues, transcriptSearch]);

  const translatedCount = useMemo(
    () => cues.filter((c) => Boolean(c.translationVi?.trim())).length,
    [cues],
  );

  return (
    <div className="space-y-5">
      {/* Top Input Studio Bar */}
      <div className="rounded-3xl bg-white border border-slate-200 shadow-sm p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-pink-500 to-indigo-600 text-white flex items-center justify-center shadow-sm">
              <Clapperboard className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                {locale === 'vi'
                  ? 'Học qua Video — Phụ đề Song ngữ & Dịch tức thì'
                  : 'Learn with Videos — Dual Subtitles & Instant Lookup'}
              </h2>
              <p className="text-xs text-slate-500">
                {locale === 'vi'
                  ? 'Dán link YouTube hoặc mở video từ máy · Nhấn vào bất kỳ từ nào để xem nghĩa & tự tạm dừng · Lặp câu luyện nghe'
                  : 'Paste any YouTube URL or open a local video · Tap any word for instant meaning · Loop sentences'}
              </p>
            </div>
          </div>

          <div className="inline-flex rounded-full bg-slate-100 p-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => setSourceMode('youtube')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 transition ${
                sourceMode === 'youtube'
                  ? 'bg-white text-rose-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Youtube className="h-3.5 w-3.5" />
              YouTube
            </button>
            <button
              type="button"
              onClick={() => setSourceMode('local')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 transition ${
                sourceMode === 'local'
                  ? 'bg-white text-indigo-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Upload className="h-3.5 w-3.5" />
              {locale === 'vi' ? 'Video trên máy' : 'Local Video'}
            </button>
          </div>
        </div>

        {sourceMode === 'youtube' ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleLoadYoutube(urlInput);
            }}
            className="flex flex-col sm:flex-row gap-2.5"
          >
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder={
                locale === 'vi'
                  ? 'Dán link YouTube vào đây (VD: https://www.youtube.com/watch?v=...)'
                  : 'Paste a YouTube link here...'
              }
              className="flex-1 rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-pink-400 focus:outline-none"
            />
            <select
              value={sourceLang}
              onChange={(e) =>
                setSourceLang(e.target.value as 'auto' | 'en' | 'zh' | 'ja')
              }
              className="rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 focus:border-pink-400 focus:outline-none"
            >
              <option value="auto">
                {locale === 'vi' ? '🌐 Tự nhận ngôn ngữ' : '🌐 Auto language'}
              </option>
              <option value="en">🇺🇸 English</option>
              <option value="zh">🇨🇳 Tiếng Trung</option>
              <option value="ja">🇯🇵 Tiếng Nhật</option>
            </select>
            <button
              type="submit"
              disabled={loadingVideo || !urlInput.trim()}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-pink-600 to-indigo-600 hover:from-pink-700 hover:to-indigo-700 disabled:opacity-50 text-white px-5 py-2.5 text-xs font-extrabold shadow-md transition shrink-0"
            >
              {loadingVideo ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Languages className="h-4 w-4" />
              )}
              {locale === 'vi' ? 'Mở & Dịch phụ đề' : 'Load & Translate'}
            </button>
          </form>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex items-center gap-3 rounded-2xl border border-dashed border-indigo-300 bg-indigo-50/40 hover:bg-indigo-50 px-4 py-3 cursor-pointer transition">
              <Upload className="h-5 w-5 text-indigo-600 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-indigo-900">
                  {locale === 'vi'
                    ? '1. Chọn file Video (.mp4, .webm, .mov)'
                    : '1. Select Video File (.mp4, .webm)'}
                </p>
                <p className="text-[11px] text-indigo-700/80 truncate">
                  {activeMode === 'local' && videoTitle
                    ? videoTitle
                    : locale === 'vi'
                      ? 'Phát trực tiếp trên trình duyệt, không cần upload lên server'
                      : 'Plays locally in browser'}
                </p>
              </div>
              <input
                type="file"
                accept="video/*"
                onChange={handleLocalVideoFile}
                className="hidden"
              />
            </label>

            <label className="flex items-center gap-3 rounded-2xl border border-dashed border-pink-300 bg-pink-50/40 hover:bg-pink-50 px-4 py-3 cursor-pointer transition">
              <FileText className="h-5 w-5 text-pink-600 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-pink-900">
                  {locale === 'vi'
                    ? '2. Chọn file phụ đề (.srt / .vtt)'
                    : '2. Select Subtitle File (.srt / .vtt)'}
                </p>
                <p className="text-[11px] text-pink-700/80 truncate">
                  {cues.length > 0 && activeMode === 'local'
                    ? `${cues.length} ${locale === 'vi' ? 'dòng phụ đề đã nạp' : 'lines loaded'}`
                    : locale === 'vi'
                      ? 'AI sẽ tự dịch sang tiếng Việt đồng bộ theo từng giây'
                      : 'AI auto-translates into synced dual subtitles'}
                </p>
              </div>
              <input
                type="file"
                accept=".srt,.vtt,text/vtt"
                onChange={(e) => void handleLocalSubtitleFile(e)}
                className="hidden"
              />
            </label>
          </div>
        )}

        {error && (
          <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs font-semibold text-rose-700">
            {error}
          </div>
        )}

        {/* Quick Preset Videos (when no video loaded yet, or compact chips) */}
        {!activeMode && sourceMode === 'youtube' && (
          <div className="space-y-2.5 pt-1">
            <p className="text-xs font-extrabold uppercase tracking-wide text-slate-500 flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-pink-500" />
              {locale === 'vi'
                ? 'Hoặc bấm chọn ngay video mẫu tuyển chọn (có sẵn phụ đề chuẩn)'
                : 'Or try a curated video with verified captions'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PRESET_VIDEOS.map((p) => (
                <button
                  key={p.videoId}
                  type="button"
                  disabled={loadingVideo}
                  onClick={() => {
                    const url = `https://www.youtube.com/watch?v=${p.videoId}`;
                    setUrlInput(url);
                    void handleLoadYoutube(url, p.lang);
                  }}
                  className="group flex items-center gap-3 rounded-2xl border border-slate-200 hover:border-pink-300 hover:shadow-md bg-white p-2.5 text-left transition"
                >
                  <div className="relative h-16 w-28 shrink-0 rounded-xl overflow-hidden bg-slate-900">
                    <img
                      src={`https://i.ytimg.com/vi/${p.videoId}/mqdefault.jpg`}
                      alt={p.titleEn}
                      className="h-full w-full object-cover group-hover:scale-105 transition"
                    />
                    <span className="absolute inset-0 bg-black/20 flex items-center justify-center">
                      <Play className="h-5 w-5 text-white fill-white/90" />
                    </span>
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full bg-pink-50 border border-pink-200 px-2 py-0.5 text-[10px] font-bold text-pink-700">
                        {p.badge}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                        {p.level}
                      </span>
                    </div>
                    <p className="text-xs font-extrabold text-slate-900 line-clamp-2 leading-snug">
                      {locale === 'vi' ? p.titleVi : p.titleEn}
                    </p>
                    <p className="text-[11px] text-slate-500">{p.channel}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Main Active Dual-Subtitle Player Layout */}
      {activeMode && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Column: Video Player + Dual Subtitle Stage + Deep AI Explanation */}
          <div className="lg:col-span-7 space-y-4">
            {/* Video Frame */}
            <div className="rounded-3xl bg-slate-950 overflow-hidden shadow-xl border border-slate-800">
              <div className="aspect-video w-full relative bg-black">
                {activeMode === 'youtube' ? (
                  <div
                    ref={ytContainerRef}
                    className="absolute inset-0 w-full h-full"
                  />
                ) : (
                  localVideoUrl && (
                    <video
                      ref={localVideoRef}
                      src={localVideoUrl}
                      controls
                      onPlay={() => setIsPlaying(true)}
                      onPause={() => setIsPlaying(false)}
                      onTimeUpdate={(e) => {
                        const t = e.currentTarget.currentTime;
                        setCurrentTime(t);
                        if (
                          loopSentenceRef.current &&
                          activeCueRef.current &&
                          t >= activeCueRef.current.end - 0.05
                        ) {
                          e.currentTarget.currentTime =
                            activeCueRef.current.start;
                        }
                      }}
                      className="w-full h-full object-contain"
                    />
                  )
                )}
              </div>

              {/* Dual Subtitle Overlay Stage right below video */}
              <div
                onMouseDownCapture={(e) => {
                  const target = e.target as HTMLElement | null;
                  if (
                    autoPauseOnWord &&
                    target?.closest('[data-clickable-word="true"]')
                  ) {
                    pausePlayback();
                  }
                }}
                className="bg-slate-950 px-5 py-4 min-h-[112px] flex flex-col items-center justify-center text-center gap-2 border-t border-slate-800"
              >
                {activeCue ? (
                  <>
                    <p className="text-base sm:text-lg font-extrabold text-white leading-relaxed">
                      <ClickableText
                        text={activeCue.text}
                        language={detectedLang}
                        contextSentence={activeCue.text}
                        wordClassName="hover:bg-pink-500/35 hover:text-pink-200"
                      />
                    </p>
                    {showViSub && (
                      <p className="text-sm font-medium text-amber-300/95 leading-snug">
                        {activeCue.translationVi ? (
                          activeCue.translationVi
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                            <Loader2 className="h-3 w-3 animate-spin" />
                            {locale === 'vi'
                              ? 'Đang dịch câu này...'
                              : 'Translating...'}
                          </span>
                        )}
                      </p>
                    )}
                  </>
                ) : (
                  <p className="text-xs text-slate-400">
                    {cues.length > 0
                      ? locale === 'vi'
                        ? 'Bấm Phát video — phụ đề song ngữ sẽ chạy đồng bộ ở đây (nhấn vào bất kỳ từ nào để tra nghĩa ngay!)'
                        : 'Press Play — dual subtitles will sync here (tap any word for instant meaning!)'
                      : notice ||
                        (locale === 'vi'
                          ? 'Chưa có phụ đề cho video này.'
                          : 'No subtitles loaded yet.')}
                  </p>
                )}
              </div>

              {/* Learning Controls Toolbar */}
              <div className="bg-slate-900 px-4 py-2.5 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={togglePlayPause}
                    className="inline-flex items-center gap-1 rounded-full bg-white text-slate-900 hover:bg-slate-200 px-3 py-1.5 font-extrabold transition"
                  >
                    {isPlaying ? (
                      <Pause className="h-3.5 w-3.5" />
                    ) : (
                      <Play className="h-3.5 w-3.5" />
                    )}
                    {isPlaying
                      ? locale === 'vi'
                        ? 'Tạm dừng'
                        : 'Pause'
                      : locale === 'vi'
                        ? 'Phát'
                        : 'Play'}
                  </button>

                  {cues.length > 0 && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleJumpRelativeCue(-1)}
                        title={locale === 'vi' ? 'Câu trước' : 'Previous line'}
                        className="rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 p-1.5 transition"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleJumpRelativeCue(1)}
                        title={locale === 'vi' ? 'Câu sau' : 'Next line'}
                        className="rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 p-1.5 transition"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setLoopSentence((v) => !v)}
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 font-bold transition ${
                          loopSentence
                            ? 'bg-pink-600 text-white'
                            : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        <Repeat className="h-3.5 w-3.5" />
                        {locale === 'vi' ? 'Lặp câu' : 'Loop'}
                      </button>
                    </>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowViSub((v) => !v)}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 font-bold transition ${
                      showViSub
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-400/30'
                        : 'bg-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {showViSub ? (
                      <Eye className="h-3.5 w-3.5" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5" />
                    )}
                    {locale === 'vi' ? 'Dịch Việt' : 'VI Sub'}
                  </button>

                  <div className="inline-flex items-center gap-0.5 rounded-full bg-slate-800 p-0.5 text-[11px] font-bold">
                    <Gauge className="h-3 w-3 text-slate-400 ml-1.5 mr-0.5" />
                    {[0.75, 1, 1.25].map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => handleChangeSpeed(r)}
                        className={`rounded-full px-2 py-0.5 transition ${
                          playbackRate === r
                            ? 'bg-indigo-500 text-white'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        {r}x
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Action Strip for Active Sentence */}
            {activeCue && (
              <div className="rounded-2xl bg-white border border-slate-200 p-3.5 shadow-sm flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={loadingExplain}
                    onClick={() => void handleExplainCurrentCue(activeCue)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white px-3.5 py-2 text-xs font-extrabold shadow-sm transition disabled:opacity-50"
                  >
                    {loadingExplain ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Brain className="h-3.5 w-3.5" />
                    )}
                    {locale === 'vi'
                      ? 'Giải thích câu & thành ngữ'
                      : 'Explain Sentence'}
                  </button>

                  <button
                    type="button"
                    disabled={
                      Boolean(savedKeys[activeCue.text.trim().toLowerCase()]) ||
                      savingKey === activeCue.text.trim().toLowerCase()
                    }
                    onClick={() =>
                      void handleSavePhraseToSrs({
                        phrase: activeCue.text,
                        translationVi: activeCue.translationVi || activeCue.text,
                        usageNoteVi: videoTitle,
                      })
                    }
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold transition ${
                      savedKeys[activeCue.text.trim().toLowerCase()]
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                    }`}
                  >
                    {savedKeys[activeCue.text.trim().toLowerCase()] ? (
                      <BookmarkCheck className="h-3.5 w-3.5" />
                    ) : (
                      <BookmarkPlus className="h-3.5 w-3.5" />
                    )}
                    {savedKeys[activeCue.text.trim().toLowerCase()]
                      ? locale === 'vi'
                        ? 'Đã lưu SRS'
                        : 'Saved'
                      : locale === 'vi'
                        ? 'Lưu câu vào SRS'
                        : 'Save to SRS'}
                  </button>

                  <button
                    type="button"
                    onClick={() => onPracticeSpeech(activeCue.text)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-pink-50 text-pink-700 hover:bg-pink-100 px-3.5 py-2 text-xs font-bold transition"
                  >
                    <Mic className="h-3.5 w-3.5" />
                    {locale === 'vi' ? 'Luyện nói câu này' : 'Practice Speaking'}
                  </button>
                </div>

                <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoPauseOnWord}
                    onChange={(e) => setAutoPauseOnWord(e.target.checked)}
                    className="rounded border-slate-300 text-pink-600 focus:ring-pink-500"
                  />
                  {locale === 'vi'
                    ? 'Tự dừng khi bấm tra từ'
                    : 'Auto-pause on word tap'}
                </label>
              </div>
            )}

            {/* Deep AI Sentence Breakdown Card */}
            {(loadingExplain || explanation || explainError) && (
              <div className="rounded-3xl bg-white border border-indigo-200 shadow-md p-5 space-y-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Brain className="h-4 w-4 text-indigo-600" />
                    <h3 className="text-sm font-extrabold text-slate-900">
                      {locale === 'vi'
                        ? 'Phân tích câu theo ngữ cảnh video'
                        : 'AI Context Breakdown'}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setExplanation(null);
                      setExplainError(null);
                    }}
                    className="rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {loadingExplain ? (
                  <div className="py-4 flex items-center justify-center gap-2 text-xs font-semibold text-indigo-600">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {locale === 'vi'
                      ? 'AI đang phân tích ngữ pháp, thành ngữ và cụm từ hay...'
                      : 'Analyzing idioms, grammar & key expressions...'}
                  </div>
                ) : explainError ? (
                  <p className="text-xs text-rose-600">{explainError}</p>
                ) : explanation ? (
                  <div className="space-y-3">
                    <div className="rounded-2xl bg-indigo-50/70 border border-indigo-100 p-3.5 space-y-1">
                      <p className="text-sm font-extrabold text-slate-900">
                        <ClickableText
                          text={explanation.sentence}
                          language={detectedLang}
                          contextSentence={explanation.sentence}
                        />
                      </p>
                      <p className="text-xs font-bold text-indigo-800">
                        🇻🇳 {explanation.naturalTranslationVi}
                      </p>
                      {explanation.literalMeaningVi && (
                        <p className="text-[11px] text-slate-500">
                          ({locale === 'vi' ? 'Nghĩa đen: ' : 'Literal: '}
                          {explanation.literalMeaningVi})
                        </p>
                      )}
                    </div>

                    {explanation.grammarNoteVi && (
                      <p className="text-xs text-slate-700 leading-relaxed bg-amber-50/70 border border-amber-200/70 rounded-xl px-3 py-2">
                        💡 {explanation.grammarNoteVi}
                      </p>
                    )}

                    {explanation.keyVocab.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-[11px] font-extrabold uppercase tracking-wide text-slate-500">
                          {locale === 'vi'
                            ? 'Cụm từ & thành ngữ đắt giá trong câu'
                            : 'Key Expressions'}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {explanation.keyVocab.map((kv, idx) => {
                            const key = kv.phrase.trim().toLowerCase();
                            const saved = Boolean(savedKeys[key]);
                            return (
                              <div
                                key={idx}
                                className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 space-y-1 flex flex-col justify-between"
                              >
                                <div className="space-y-0.5">
                                  <div className="flex items-center justify-between gap-1">
                                    <span className="text-xs font-extrabold text-slate-900">
                                      {kv.phrase}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => speakSentence(kv.phrase)}
                                      className="text-indigo-600 hover:text-indigo-800 p-0.5"
                                    >
                                      <Volume2 className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                  {kv.phonetic && (
                                    <p className="text-[11px] font-mono text-indigo-600">
                                      {kv.phonetic}
                                    </p>
                                  )}
                                  <p className="text-xs font-semibold text-slate-700">
                                    {kv.meaningVi}
                                  </p>
                                  {kv.usageTipVi && (
                                    <p className="text-[11px] text-slate-500">
                                      📌 {kv.usageTipVi}
                                    </p>
                                  )}
                                </div>
                                <div className="pt-1.5">
                                  <button
                                    type="button"
                                    disabled={saved || savingKey === key}
                                    onClick={() =>
                                      void handleSavePhraseToSrs({
                                        phrase: kv.phrase,
                                        phonetic: kv.phonetic,
                                        translationVi: kv.meaningVi,
                                        usageNoteVi: kv.usageTipVi,
                                      })
                                    }
                                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                                      saved
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : 'bg-indigo-600 text-white hover:bg-indigo-700'
                                    }`}
                                  >
                                    {saved ? (
                                      <Check className="h-3 w-3" />
                                    ) : (
                                      <BookmarkPlus className="h-3 w-3" />
                                    )}
                                    {saved ? 'Đã lưu SRS' : '+ Lưu SRS'}
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                ) : null}
              </div>
            )}

            {/* Video Metadata */}
            <div className="rounded-2xl bg-white border border-slate-200 px-4 py-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-sm font-extrabold text-slate-900 truncate">
                  {videoTitle}
                </h3>
                {videoAuthor && (
                  <p className="text-xs text-slate-500 truncate">{videoAuthor}</p>
                )}
              </div>
              {cues.length > 0 && (
                <span className="shrink-0 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                  🇻🇳 {translatedCount}/{cues.length}
                </span>
              )}
            </div>
          </div>

          {/* Right Column: Interactive Synced Dual-Subtitle Transcript */}
          <div className="lg:col-span-5 rounded-3xl bg-white border border-slate-200 shadow-sm overflow-hidden flex flex-col max-h-[640px]">
            <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/70 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
                  <Languages className="h-4 w-4 text-pink-600" />
                  {locale === 'vi'
                    ? `Phụ đề song ngữ (${cues.length} câu)`
                    : `Interactive Transcript (${cues.length})`}
                </p>
                {translatingChunk && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    {locale === 'vi' ? 'Đang dịch thêm...' : 'Translating...'}
                  </span>
                )}
              </div>

              <div className="relative">
                <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={transcriptSearch}
                  onChange={(e) => setTranscriptSearch(e.target.value)}
                  placeholder={
                    locale === 'vi'
                      ? 'Tìm câu hoặc từ trong video...'
                      : 'Search in transcript...'
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white pl-8 pr-3 py-1.5 text-xs text-slate-800 focus:border-pink-400 focus:outline-none"
                />
              </div>
            </div>

            <div
              ref={transcriptContainerRef}
              onMouseDownCapture={(e) => {
                const target = e.target as HTMLElement | null;
                if (
                  autoPauseOnWord &&
                  target?.closest('[data-clickable-word="true"]')
                ) {
                  pausePlayback();
                }
              }}
              className="flex-1 overflow-y-auto divide-y divide-slate-100 p-2 space-y-1"
            >
              {cues.length === 0 ? (
                <div className="py-12 px-4 text-center space-y-3">
                  <p className="text-xs text-slate-500">
                    {notice ||
                      (locale === 'vi'
                        ? 'Video này chưa có phụ đề. Bạn có thể tải thêm file .srt/.vtt từ máy vào ngay bên dưới!'
                        : 'No subtitles yet. Upload a .srt/.vtt file below!')}
                  </p>
                  <label className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 text-xs font-bold cursor-pointer">
                    <FileText className="h-3.5 w-3.5" />
                    {locale === 'vi'
                      ? 'Tải file .srt / .vtt vào video này'
                      : 'Attach .srt / .vtt file'}
                    <input
                      type="file"
                      accept=".srt,.vtt,text/vtt"
                      onChange={(e) => void handleLocalSubtitleFile(e)}
                      className="hidden"
                    />
                  </label>
                </div>
              ) : filteredCues.length === 0 ? (
                <p className="py-8 text-center text-xs text-slate-400">
                  {locale === 'vi'
                    ? 'Không tìm thấy câu nào khớp.'
                    : 'No matching lines.'}
                </p>
              ) : (
                filteredCues.map((cue) => {
                  const isActive = cue.index === activeCueIndex;
                  return (
                    <button
                      key={cue.index}
                      ref={isActive ? activeLineRef : undefined}
                      type="button"
                      onClick={() => seekToTime(cue.start, true)}
                      className={`w-full text-left rounded-2xl px-3 py-2.5 transition flex items-start gap-2.5 ${
                        isActive
                          ? 'bg-gradient-to-r from-pink-50 to-indigo-50 border border-pink-200 shadow-sm'
                          : 'hover:bg-slate-50 border border-transparent'
                      }`}
                    >
                      <span
                        className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-mono font-bold mt-0.5 ${
                          isActive
                            ? 'bg-pink-600 text-white'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {formatTimestamp(cue.start)}
                      </span>
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <p
                          className={`text-xs sm:text-sm leading-snug ${
                            isActive
                              ? 'font-extrabold text-slate-900'
                              : 'font-semibold text-slate-800'
                          }`}
                        >
                          <ClickableText
                            text={cue.text}
                            language={detectedLang}
                            contextSentence={cue.text}
                          />
                        </p>
                        {showViSub && cue.translationVi && (
                          <p className="text-xs text-slate-500 leading-snug">
                            {cue.translationVi}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
