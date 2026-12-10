'use client';

import React, { useState } from 'react';
import type { Locale } from '@/lib/types';

export type PigMood =
  | 'idle'
  | 'speaking'
  | 'listening'
  | 'thinking'
  | 'happy'
  | 'encourage';

interface PigCoachMascotProps {
  mood: PigMood;
  locale: Locale;
  audioLevel?: number; // 0..1 live mic energy while listening
  message?: string;
  size?: 'default' | 'hero';
  hideBubble?: boolean;
  hideStatus?: boolean;
}

const POKE_LINES_VI = [
  'Ụt ịt! Nhấn ghi âm rồi đọc to rõ cùng mình nhé! 🎤',
  'Mỗi ngày luyện 5 câu là phát âm lên trình vèo vèo! ✨',
  'Heo Con đang đeo tai nghe sẵn sàng chấm điểm rồi nè! 🎧',
  'Đừng ngại sai, đọc chậm 0.7x trước rồi tăng tốc nha! 🐷',
];

const POKE_LINES_EN = [
  'Oink! Hit record and speak loud and clear with me! 🎤',
  '5 phrases a day keeps your pronunciation sharp! ✨',
  'Piggy Coach has headphones on and is ready to listen! 🎧',
  'Try 0.7x slow playback first, then match the rhythm! 🐷',
];

export function PigCoachMascot({
  mood,
  locale,
  audioLevel = 0,
  message,
  size = 'default',
  hideBubble = false,
  hideStatus = false,
}: PigCoachMascotProps) {
  const isHero = size === 'hero';
  const [pokeIndex, setPokeIndex] = useState<number | null>(null);
  const [pokeBounce, setPokeBounce] = useState(false);

  const handlePoke = () => {
    const lines = locale === 'vi' ? POKE_LINES_VI : POKE_LINES_EN;
    setPokeIndex((prev) => (prev === null ? 0 : (prev + 1) % lines.length));
    setPokeBounce(true);
    setTimeout(() => setPokeBounce(false), 650);
  };

  const defaultBubble = (() => {
    if (pokeIndex !== null && mood === 'idle') {
      return (locale === 'vi' ? POKE_LINES_VI : POKE_LINES_EN)[pokeIndex];
    }
    if (message) return message;
    switch (mood) {
      case 'speaking':
        return locale === 'vi'
          ? 'Nghe kỹ ngữ điệu và nhịp đọc mẫu nhé! 🎵'
          : 'Listen closely to the rhythm and pronunciation! 🎵';
      case 'listening':
        return locale === 'vi'
          ? 'Heo Con đang lắng nghe bạn nói nè... 👂'
          : 'Piggy is listening carefully... 👂';
      case 'thinking':
        return locale === 'vi'
          ? 'Chờ xíu nha, Gemini AI đang soi từng âm tiết... ✨'
          : 'Hold on, Gemini AI is analyzing every syllable... ✨';
      case 'happy':
        return locale === 'vi'
          ? 'Xuất sắc luôn! Phát âm nghe cực kỳ tự nhiên! 🎉'
          : 'Awesome job! Your pronunciation sounds super natural! 🎉';
      case 'encourage':
        return locale === 'vi'
          ? 'Khá tốt rồi! Bấm vào từng thẻ màu cam bên dưới để sửa nhé! 💪'
          : 'Nice try! Tap the amber word cards below to polish them! 💪';
      default:
        return locale === 'vi'
          ? 'Xin chào! Chạm vào mình hoặc bấm Ghi âm để bắt đầu luyện nói nhé! 🐷'
          : 'Hi there! Tap me or hit Record to start speaking practice! 🐷';
    }
  })();

  const bodyAnimClass = pokeBounce
    ? 'animate-pig-jump'
    : mood === 'happy'
      ? 'animate-pig-jump'
      : mood === 'thinking'
        ? 'animate-pig-think'
        : 'animate-pig-float';

  const earLClass =
    mood === 'listening' || mood === 'happy' || pokeBounce
      ? 'animate-pig-ear-perk-l'
      : 'animate-pig-ear-l';
  const earRClass =
    mood === 'listening' || mood === 'happy' || pokeBounce
      ? 'animate-pig-ear-perk-r'
      : 'animate-pig-ear-r';

  const liveScale =
    mood === 'listening' ? 1 + Math.min(0.08, audioLevel * 0.14) : 1;

  const headphoneGlow =
    mood === 'listening'
      ? '#f43f5e'
      : mood === 'speaking'
        ? '#3b82f6'
        : mood === 'happy'
          ? '#10b981'
          : mood === 'thinking'
            ? '#8b5cf6'
            : '#ec4899';

  return (
    <div className="flex flex-col items-center select-none">
      {/* Speech Bubble */}
      {!hideBubble && (
      <div
        className={`relative mb-3 rounded-2xl bg-white/95 border border-pink-200 text-center shadow-sm ${
          isHero
            ? 'max-w-lg px-5 py-3 shadow-md'
            : 'max-w-[260px] px-3.5 py-2'
        }`}
      >
        <p
          className={`font-semibold text-slate-700 leading-snug ${
            isHero ? 'text-sm sm:text-base' : 'text-xs'
          }`}
        >
          {defaultBubble}
        </p>
        <div className="absolute left-1/2 -bottom-1.5 h-3 w-3 -translate-x-1/2 rotate-45 bg-white border-r border-b border-pink-200" />
      </div>
      )}

      {/* Animated Pig Stage */}
      <button
        type="button"
        onClick={handlePoke}
        title={
          locale === 'vi'
            ? 'Bấm vào Heo Con để tương tác!'
            : 'Click Piggy Coach!'
        }
        className="relative group focus:outline-none cursor-pointer"
        aria-label="Animated Pig AI Coach"
      >
        {/* Sound Ripples when Listening */}
        {mood === 'listening' && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span
              className={`absolute rounded-full bg-rose-400/30 animate-pig-ripple ${
                isHero ? 'h-60 w-60 sm:h-68 sm:w-68' : 'h-32 w-32'
              }`}
            />
            <span
              className={`absolute rounded-full bg-pink-400/25 animate-pig-ripple-delay ${
                isHero ? 'h-60 w-60 sm:h-68 sm:w-68' : 'h-32 w-32'
              }`}
            />
          </div>
        )}

        {/* Happy Sparkles */}
        {(mood === 'happy' || pokeBounce) && (
          <div className="pointer-events-none absolute inset-0">
            <span
              className={`absolute -top-1 left-2 text-amber-400 animate-pig-sparkle ${
                isHero ? 'text-3xl' : 'text-lg'
              }`}
            >
              ✦
            </span>
            <span
              className={`absolute top-4 right-1 text-pink-500 animate-pig-sparkle ${
                isHero ? 'text-2xl' : 'text-base'
              }`}
              style={{ animationDelay: '0.4s' }}
            >
              ★
            </span>
            <span
              className={`absolute bottom-10 -left-1 text-emerald-500 animate-pig-sparkle ${
                isHero ? 'text-xl' : 'text-sm'
              }`}
              style={{ animationDelay: '0.8s' }}
            >
              ✦
            </span>
          </div>
        )}

        {/* Musical Notes when Speaking */}
        {mood === 'speaking' && (
          <div className="pointer-events-none absolute inset-0">
            <span
              className={`absolute top-2 right-2 text-blue-500 font-bold animate-pig-note ${
                isHero ? 'text-3xl' : 'text-base'
              }`}
            >
              ♪
            </span>
            <span
              className={`absolute top-10 -right-1 text-indigo-500 font-bold animate-pig-note ${
                isHero ? 'text-2xl' : 'text-sm'
              }`}
              style={{ animationDelay: '0.6s' }}
            >
              ♫
            </span>
          </div>
        )}

        {/* Thinking Dots */}
        {mood === 'thinking' && (
          <div className="pointer-events-none absolute -top-1 right-0 flex items-center gap-1 rounded-full bg-violet-100 border border-violet-200 px-2.5 py-1 text-xs font-bold text-violet-700 shadow-sm">
            <span className="animate-bounce">●</span>
            <span className="animate-bounce" style={{ animationDelay: '0.15s' }}>
              ●
            </span>
            <span className="animate-bounce" style={{ animationDelay: '0.3s' }}>
              ●
            </span>
          </div>
        )}

        <div
          className="transition-transform duration-100"
          style={{ transform: `scale(${liveScale})` }}
        >
          <svg
            viewBox="0 0 200 195"
            className={`${
              isHero
                ? 'w-64 h-64 sm:w-80 sm:h-80 drop-shadow-xl'
                : 'w-40 h-40 drop-shadow-md'
            } ${bodyAnimClass}`}
            role="img"
            aria-label="Pig AI Pronunciation Coach"
          >
            <defs>
              <radialGradient id="pigHeadGrad" cx="42%" cy="34%" r="65%">
                <stop offset="0%" stopColor="#ffd1e3" />
                <stop offset="60%" stopColor="#ff9ec4" />
                <stop offset="100%" stopColor="#f472a8" />
              </radialGradient>
              <radialGradient id="pigSnoutGrad" cx="45%" cy="35%" r="65%">
                <stop offset="0%" stopColor="#ffb3d1" />
                <stop offset="100%" stopColor="#f472a8" />
              </radialGradient>
              <linearGradient id="headbandGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#334155" />
                <stop offset="50%" stopColor="#475569" />
                <stop offset="100%" stopColor="#1e293b" />
              </linearGradient>
            </defs>

            {/* Cute little body / shoulders */}
            <ellipse cx="100" cy="172" rx="46" ry="22" fill="#f9a8d4" />
            <path
              d="M66 164 Q100 184 134 164 L138 184 Q100 194 62 184 Z"
              fill="#3b82f6"
            />
            {/* Little collar */}
            <path
              d="M84 163 L100 175 L116 163"
              fill="none"
              stroke="#ffffff"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Headphones Band */}
            <path
              d="M36 102 C36 32, 164 32, 164 102"
              fill="none"
              stroke="url(#headbandGrad)"
              strokeWidth="10"
              strokeLinecap="round"
            />

            {/* Left Ear */}
            <g className={earLClass}>
              <path
                d="M54 68 C34 32, 66 22, 82 50 Z"
                fill="#ff9ec4"
                stroke="#ec4899"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <path d="M56 61 C44 40, 64 34, 75 51 Z" fill="#fbcfe8" />
            </g>

            {/* Right Ear */}
            <g className={earRClass}>
              <path
                d="M146 68 C166 32, 134 22, 118 50 Z"
                fill="#ff9ec4"
                stroke="#ec4899"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <path d="M144 61 C156 40, 136 34, 125 51 Z" fill="#fbcfe8" />
            </g>

            {/* Head */}
            <ellipse
              cx="100"
              cy="104"
              rx="62"
              ry="56"
              fill="url(#pigHeadGrad)"
              stroke="#ec4899"
              strokeWidth="2.5"
            />

            {/* Headphone Earcups */}
            <rect
              x="27"
              y="84"
              width="16"
              height="36"
              rx="8"
              fill="#1e293b"
              stroke={headphoneGlow}
              strokeWidth="2.5"
            />
            <rect
              x="157"
              y="84"
              width="16"
              height="36"
              rx="8"
              fill="#1e293b"
              stroke={headphoneGlow}
              strokeWidth="2.5"
            />
            {/* Glowing LED strips on headphones */}
            <rect
              x="31"
              y="93"
              width="4"
              height="18"
              rx="2"
              fill={headphoneGlow}
            />
            <rect
              x="165"
              y="93"
              width="4"
              height="18"
              rx="2"
              fill={headphoneGlow}
            />
            {/* Boom mic arm */}
            <path
              d="M36 116 Q46 140 72 138"
              fill="none"
              stroke="#334155"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <circle cx="74" cy="138" r="5" fill={headphoneGlow} />

            {/* Forehead tuft */}
            <path
              d="M94 50 Q100 38 106 50 Q112 41 114 53"
              fill="none"
              stroke="#ec4899"
              strokeWidth="3"
              strokeLinecap="round"
            />

            {/* Rosy Cheeks */}
            <ellipse
              cx="60"
              cy="116"
              rx="11"
              ry="7"
              fill="#fb7185"
              opacity={mood === 'happy' ? '0.65' : '0.42'}
            />
            <ellipse
              cx="140"
              cy="116"
              rx="11"
              ry="7"
              fill="#fb7185"
              opacity={mood === 'happy' ? '0.65' : '0.42'}
            />

            {/* Eyes */}
            {mood === 'happy' || pokeBounce ? (
              <g
                fill="none"
                stroke="#1e293b"
                strokeWidth="4"
                strokeLinecap="round"
              >
                <path d="M68 92 Q76 82 84 92" />
                <path d="M116 92 Q124 82 132 92" />
              </g>
            ) : (
              <g className="animate-pig-blink">
                <circle cx="75" cy="91" r="8.5" fill="#1e293b" />
                <circle cx="125" cy="91" r="8.5" fill="#1e293b" />
                {/* Eye shine (shifts slightly up when thinking) */}
                <circle
                  cx={mood === 'thinking' ? 77 : 72}
                  cy={mood === 'thinking' ? 87 : 88}
                  r="3"
                  fill="#ffffff"
                />
                <circle
                  cx={mood === 'thinking' ? 127 : 122}
                  cy={mood === 'thinking' ? 87 : 88}
                  r="3"
                  fill="#ffffff"
                />
                <circle cx="78" cy="94" r="1.4" fill="#ffffff" />
                <circle cx="128" cy="94" r="1.4" fill="#ffffff" />
              </g>
            )}

            {/* Eyebrows for expressive states */}
            {mood === 'encourage' && (
              <g stroke="#be185d" strokeWidth="2.5" strokeLinecap="round">
                <line x1="66" y1="77" x2="82" y2="79" />
                <line x1="134" y1="77" x2="118" y2="79" />
              </g>
            )}
            {mood === 'thinking' && (
              <g stroke="#be185d" strokeWidth="2.5" strokeLinecap="round">
                <line x1="66" y1="78" x2="82" y2="76" />
                <line x1="118" y1="74" x2="134" y2="79" />
              </g>
            )}

            {/* Cute Pig Snout */}
            <g className="animate-pig-snout">
              <ellipse
                cx="100"
                cy="115"
                rx="24"
                ry="16"
                fill="url(#pigSnoutGrad)"
                stroke="#db2777"
                strokeWidth="2.2"
              />
              <ellipse cx="91" cy="115" rx="4.5" ry="6.5" fill="#9d174d" />
              <ellipse cx="109" cy="115" rx="4.5" ry="6.5" fill="#9d174d" />
              <ellipse
                cx="93"
                cy="108"
                rx="6"
                ry="2.2"
                fill="#ffffff"
                opacity="0.45"
              />
            </g>

            {/* Mouth */}
            {mood === 'speaking' ? (
              <ellipse
                cx="100"
                cy="141"
                rx="9"
                ry="7"
                fill="#9f1239"
                className="animate-pig-talk"
              />
            ) : mood === 'happy' || pokeBounce ? (
              <path
                d="M86 135 Q100 152 114 135 Z"
                fill="#9f1239"
                stroke="#881337"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            ) : mood === 'listening' ? (
              <circle cx="100" cy="141" r="5" fill="#9f1239" />
            ) : mood === 'thinking' ? (
              <path
                d="M92 141 Q100 138 108 141"
                fill="none"
                stroke="#9f1239"
                strokeWidth="3"
                strokeLinecap="round"
              />
            ) : (
              <path
                d="M88 136 Q100 147 112 136"
                fill="none"
                stroke="#9f1239"
                strokeWidth="3"
                strokeLinecap="round"
              />
            )}

            {/* Cute hooves resting in front */}
            <ellipse
              cx="68"
              cy="178"
              rx="12"
              ry="8"
              fill="#f472a8"
              stroke="#db2777"
              strokeWidth="2"
            />
            <ellipse
              cx="132"
              cy="178"
              rx="12"
              ry="8"
              fill="#f472a8"
              stroke="#db2777"
              strokeWidth="2"
            />
          </svg>
        </div>

        {/* Soft animated floor shadow */}
        <div className="mx-auto -mt-2 h-3 w-28 rounded-full bg-pink-900/20 blur-[2px] animate-pig-shadow" />
      </button>

      {/* Status Badge */}
      {!hideStatus && (
      <span
        className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-[11px] font-bold ${
          mood === 'listening'
            ? 'bg-rose-100 text-rose-700'
            : mood === 'speaking'
              ? 'bg-blue-100 text-blue-700'
              : mood === 'thinking'
                ? 'bg-violet-100 text-violet-700'
                : mood === 'happy'
                  ? 'bg-emerald-100 text-emerald-700'
                  : mood === 'encourage'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-pink-100 text-pink-700'
        }`}
      >
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            mood === 'listening'
              ? 'bg-rose-500 animate-ping'
              : mood === 'thinking'
                ? 'bg-violet-500 animate-pulse'
                : mood === 'speaking'
                  ? 'bg-blue-500 animate-pulse'
                  : mood === 'happy'
                    ? 'bg-emerald-500'
                    : 'bg-pink-500'
          }`}
        />
        {mood === 'listening'
          ? locale === 'vi'
            ? 'Heo AI đang lắng nghe'
            : 'Piggy is listening'
          : mood === 'speaking'
            ? locale === 'vi'
              ? 'Heo AI đang đọc mẫu'
              : 'Piggy is speaking'
            : mood === 'thinking'
              ? locale === 'vi'
                ? 'Heo AI đang chấm điểm'
                : 'Piggy is analyzing'
              : mood === 'happy'
                ? locale === 'vi'
                  ? 'Tuyệt vời! Heo rất vui!'
                  : 'Piggy is super proud!'
                : mood === 'encourage'
                  ? locale === 'vi'
                    ? 'Cố lên, luyện thêm chút nữa!'
                    : 'Keep going, almost there!'
                  : locale === 'vi'
                    ? 'Heo AI Coach · Sẵn sàng'
                    : 'Piggy AI Coach · Ready'}
      </span>
      )}
    </div>
  );
}
