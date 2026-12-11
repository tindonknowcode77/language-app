'use client';

import React, { useEffect, useState } from 'react';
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
  audioLevel?: number; // 0..1 live voice energy
  message?: string;
  size?: 'default' | 'hero';
  hideBubble?: boolean;
  hideStatus?: boolean;
}

const POKE_LINES_VI = [
  'Ụt ịt! Nhấn gọi ngay rồi nói chuyện cùng Heo nhé! 🎤',
  'Mỗi ngày luyện vài phút là giao tiếp lên trình vèo vèo! ✨',
  'Heo đang sẵn sàng lắng nghe bạn rồi nè! 🎧',
  'Đừng ngại sai, cứ nói tự nhiên như ngoài đời nha! 🐷',
];

const POKE_LINES_EN = [
  'Oink! Start the call and chat with Heo right now! 🎤',
  'A few minutes a day keeps your fluency sharp! ✨',
  'Heo is ready to listen and coach you! 🎧',
  'Do not be shy — speak naturally just like real life! 🐷',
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
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });
  const [blink, setBlink] = useState(false);

  // Subtle eye tracking so Heo feels alive & attentive
  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      if (typeof window === 'undefined' || window.innerWidth === 0) return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 6;
      const ny = (e.clientY / window.innerHeight - 0.5) * 4.5;
      setEyeOffset({
        x: Math.max(-3.2, Math.min(3.2, nx)),
        y: Math.max(-2.4, Math.min(2.4, ny)),
      });
    };
    window.addEventListener('mousemove', handleMove);
    return () => window.removeEventListener('mousemove', handleMove);
  }, []);

  // Natural blinking every ~3.6 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setBlink(true);
      setTimeout(() => setBlink(false), 165);
    }, 3600);
    return () => clearInterval(timer);
  }, []);

  const handlePoke = () => {
    const lines = locale === 'vi' ? POKE_LINES_VI : POKE_LINES_EN;
    setPokeIndex((prev) => (prev === null ? 0 : (prev + 1) % lines.length));
    setPokeBounce(true);
    setTimeout(() => setPokeBounce(false), 750);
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
          ? 'Heo đang lắng nghe... cứ nói tự nhiên nha! 🎙️'
          : 'Heo is listening... speak naturally! 🎙️';
      case 'thinking':
        return locale === 'vi'
          ? 'Heo đang lắng nghe và xử lý... ⏳'
          : 'Heo is thinking... ⏳';
      case 'happy':
        return locale === 'vi'
          ? 'Xuất sắc luôn! Phát âm chuẩn lắm bạn ơi! 🎉'
          : 'Amazing! Super natural pronunciation! 🎉';
      case 'encourage':
        return locale === 'vi'
          ? 'Khá tốt rồi! Thử nói lại thêm một nhịp nữa nhé! 💪'
          : 'Nice effort! Try one more time! 💪';
      default:
        return locale === 'vi'
          ? 'Chào bạn! Mình là Heo — cùng luyện giao tiếp nhé! 🐷'
          : 'Hi! I am Heo — let us practice speaking together! 🐷';
    }
  })();

  const bodyAnimClass =
    mood === 'happy' || pokeBounce
      ? 'animate-pig-jump'
      : mood === 'thinking'
        ? 'animate-pig-think'
        : 'animate-pig-float';

  const earLeftClass =
    mood === 'listening' ? 'animate-pig-ear-perk-l' : 'animate-pig-ear-l';
  const earRightClass =
    mood === 'listening' ? 'animate-pig-ear-perk-r' : 'animate-pig-ear-r';

  const liveScale =
    mood === 'listening'
      ? 1 + Math.min(0.08, audioLevel * 0.13)
      : mood === 'speaking'
        ? 1 + Math.min(0.06, audioLevel * 0.08)
        : 1;

  // Dynamic mouth openness while speaking
  const talkMouthRy =
    mood === 'speaking' ? Math.max(7, Math.min(14, 7 + audioLevel * 10)) : 10;

  return (
    <div className="flex flex-col items-center select-none">
      {/* Optional Speech Bubble */}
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

      {/* Redesigned 3D-Plush Vector Heo Stage */}
      <button
        type="button"
        onClick={handlePoke}
        title={
          locale === 'vi'
            ? 'Bấm vào Heo để tương tác!'
            : 'Click Heo to interact!'
        }
        className="relative group focus:outline-none cursor-pointer flex flex-col items-center"
        aria-label="Animated 3D Heo AI Mascot"
      >
        {/* Listening Sound Ripples */}
        {mood === 'listening' && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span
              className={`absolute rounded-full bg-rose-400/25 animate-pig-ripple ${
                isHero ? 'h-64 w-64 sm:h-72 sm:w-72' : 'h-32 w-32'
              }`}
            />
            <span
              className={`absolute rounded-full bg-pink-400/20 animate-pig-ripple-delay ${
                isHero ? 'h-64 w-64 sm:h-72 sm:w-72' : 'h-32 w-32'
              }`}
            />
          </div>
        )}

        {/* Happy Sparkles */}
        {(mood === 'happy' || pokeBounce) && (
          <div className="pointer-events-none absolute inset-0 z-20">
            <span
              className={`absolute top-1 left-3 text-amber-400 animate-pig-sparkle ${
                isHero ? 'text-3xl' : 'text-lg'
              }`}
            >
              ✦
            </span>
            <span
              className={`absolute top-6 right-3 text-pink-500 animate-pig-sparkle ${
                isHero ? 'text-2xl' : 'text-base'
              }`}
              style={{ animationDelay: '0.35s' }}
            >
              ★
            </span>
            <span
              className={`absolute bottom-14 left-1 text-sky-400 animate-pig-sparkle ${
                isHero ? 'text-xl' : 'text-sm'
              }`}
              style={{ animationDelay: '0.7s' }}
            >
              ✦
            </span>
          </div>
        )}

        {/* Speaking Musical Notes */}
        {mood === 'speaking' && (
          <div className="pointer-events-none absolute inset-0 z-20">
            <span
              className={`absolute top-3 right-5 text-sky-500 font-bold animate-pig-note ${
                isHero ? 'text-3xl' : 'text-base'
              }`}
            >
              ♪
            </span>
            <span
              className={`absolute top-12 right-1 text-indigo-500 font-bold animate-pig-note ${
                isHero ? 'text-2xl' : 'text-sm'
              }`}
              style={{ animationDelay: '0.55s' }}
            >
              ♫
            </span>
          </div>
        )}

        {/* Thinking Pill */}
        {mood === 'thinking' && (
          <div className="pointer-events-none absolute top-0 right-4 z-20 flex items-center gap-1 rounded-full bg-white/90 border border-violet-200 px-2.5 py-1 text-xs font-bold text-violet-700 shadow-md">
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
          className="relative z-10 transition-transform duration-100"
          style={{ transform: `scale(${liveScale})` }}
        >
          <svg
            viewBox="0 0 280 285"
            className={`${
              isHero
                ? 'w-72 h-72 sm:w-[340px] sm:h-[340px] drop-shadow-[0_20px_30px_rgba(244,114,182,0.22)]'
                : 'w-40 h-40 drop-shadow-md'
            } ${bodyAnimClass}`}
            role="img"
            aria-label="Heo AI Mascot"
          >
            <defs>
              {/* Soft 3D Pixar-like peach-pink skin */}
              <radialGradient id="heoSkin3d" cx="44%" cy="30%" r="68%">
                <stop offset="0%" stopColor="#fff1e8" />
                <stop offset="48%" stopColor="#ffd7cb" />
                <stop offset="84%" stopColor="#f7b3a8" />
                <stop offset="100%" stopColor="#e8948c" />
              </radialGradient>

              {/* Floppy Ear Outer & Inner Gradients */}
              <linearGradient id="heoEarOuter" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#ffcfc4" />
                <stop offset="100%" stopColor="#e58c86" />
              </linearGradient>
              <radialGradient id="heoEarInner" cx="50%" cy="45%" r="60%">
                <stop offset="0%" stopColor="#d96b78" />
                <stop offset="100%" stopColor="#f29ca2" />
              </radialGradient>

              {/* Rosy Blush */}
              <radialGradient id="heoBlush" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ff6b8b" stopOpacity="0.62" />
                <stop offset="65%" stopColor="#ff8ca4" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#ff8ca4" stopOpacity="0" />
              </radialGradient>

              {/* 3D Glossy Snout */}
              <radialGradient id="heoSnout3d" cx="42%" cy="28%" r="70%">
                <stop offset="0%" stopColor="#ffc5cf" />
                <stop offset="55%" stopColor="#f796a8" />
                <stop offset="100%" stopColor="#dc6d82" />
              </radialGradient>

              {/* Sky-Blue Cozy T-shirt */}
              <radialGradient id="heoShirt3d" cx="42%" cy="25%" r="75%">
                <stop offset="0%" stopColor="#93c5fd" />
                <stop offset="55%" stopColor="#60a5fa" />
                <stop offset="100%" stopColor="#3b82f6" />
              </radialGradient>

              {/* Golden Bell */}
              <radialGradient id="heoBell3d" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="60%" stopColor="#facc15" />
                <stop offset="100%" stopColor="#ca8a04" />
              </radialGradient>

              {/* Charcoal Shorts */}
              <linearGradient id="heoShorts3d" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#4b5563" />
                <stop offset="100%" stopColor="#1f2937" />
              </linearGradient>

              {/* Soft Head-to-Neck Cast Shadow */}
              <radialGradient id="heoNeckShadow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#9d4edd" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#9d4edd" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* ======= LEGS & SNEAKERS ======= */}
            <g>
              {/* Left Leg */}
              <path
                d="M104 238 C102 252, 105 262, 112 266 L124 265 C127 256, 126 246, 124 236 Z"
                fill="url(#heoSkin3d)"
              />
              {/* Right Leg */}
              <path
                d="M156 236 C154 246, 153 256, 156 265 L168 266 C175 262, 178 252, 176 238 Z"
                fill="url(#heoSkin3d)"
              />
              {/* Left Sneaker */}
              <g transform="translate(0, 1)">
                <ellipse cx="114" cy="268" rx="15" ry="9" fill="#cbd5e1" />
                <path
                  d="M100 269 C100 260, 126 260, 128 269 C128 274, 100 274, 100 269 Z"
                  fill="#f8fafc"
                  stroke="#94a3b8"
                  strokeWidth="1.2"
                />
                <path
                  d="M107 264 L118 264 M108 267 L119 267"
                  stroke="#94a3b8"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
              </g>
              {/* Right Sneaker */}
              <g transform="translate(0, 1)">
                <ellipse cx="166" cy="268" rx="15" ry="9" fill="#cbd5e1" />
                <path
                  d="M152 269 C154 260, 180 260, 180 269 C180 274, 152 274, 152 269 Z"
                  fill="#f8fafc"
                  stroke="#94a3b8"
                  strokeWidth="1.2"
                />
                <path
                  d="M161 264 L172 264 M160 267 L171 267"
                  stroke="#94a3b8"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
              </g>
            </g>

            {/* ======= SHORTS & CHUBBY TORSO (BLUE BELL SHIRT) ======= */}
            <g className="animate-heo-breath" style={{ transformOrigin: '140px 205px' }}>
              {/* Charcoal Shorts */}
              <path
                d="M84 216 C82 232, 86 244, 96 247 L126 244 L140 237 L154 244 L184 247 C194 244, 198 232, 196 216 Z"
                fill="url(#heoShorts3d)"
              />

              {/* Left Arm (Cheery Waving / Thumbs-up Arm!) */}
              <g
                className={
                  mood === 'happy' || mood === 'speaking' || pokeBounce
                    ? 'animate-heo-wave'
                    : ''
                }
                style={{ transformOrigin: '88px 176px' }}
              >
                {/* Sleeve */}
                <path
                  d="M90 164 C74 166, 62 174, 58 184 L74 196 C82 190, 90 186, 96 184 Z"
                  fill="url(#heoShirt3d)"
                />
                {/* Cute Chubby Arm + Thumbs-up Hand */}
                <path
                  d="M66 184 C54 176, 46 168, 48 156 C50 148, 59 148, 62 156 L66 162 C70 159, 76 164, 74 172 L72 184 Z"
                  fill="url(#heoSkin3d)"
                />
                {/* Thumb */}
                <ellipse
                  cx="55"
                  cy="148"
                  rx="5.2"
                  ry="9.5"
                  transform="rotate(-10 55 148)"
                  fill="url(#heoSkin3d)"
                />
                {/* Knuckle soft highlight */}
                <circle cx="57" cy="164" r="3.5" fill="#fff2ea" opacity="0.55" />
              </g>

              {/* Right Arm (Relaxed Cute Paw) */}
              <g
                style={{
                  transform:
                    mood === 'happy' || pokeBounce
                      ? 'rotate(-10deg)'
                      : 'rotate(0deg)',
                  transformOrigin: '192px 176px',
                  transition: 'transform 0.3s ease',
                }}
              >
                <path
                  d="M190 164 C206 166, 218 176, 222 188 L204 198 C196 192, 190 186, 184 184 Z"
                  fill="url(#heoShirt3d)"
                />
                <path
                  d="M214 188 C222 194, 218 206, 206 208 C198 209, 190 205, 190 198 C190 192, 200 188, 214 188 Z"
                  fill="url(#heoSkin3d)"
                />
              </g>

              {/* Blue T-Shirt Body */}
              <path
                d="M84 166 C92 152, 188 152, 196 166 C206 186, 205 210, 198 220 C176 230, 104 230, 82 220 C75 210, 74 186, 84 166 Z"
                fill="url(#heoShirt3d)"
              />
              {/* Soft Shirt Specular Rim */}
              <path
                d="M96 170 C114 162, 166 162, 184 170"
                fill="none"
                stroke="#bfdbfe"
                strokeWidth="2.5"
                strokeLinecap="round"
                opacity="0.55"
              />

              {/* Cute White Belly Patch + Pocket */}
              <rect
                x="105"
                y="174"
                width="70"
                height="50"
                rx="18"
                fill="#fafaf9"
                opacity="0.96"
              />
              {/* Pocket Smile Arc */}
              <path
                d="M120 202 L160 202 C160 218, 120 218, 120 202 Z"
                fill="none"
                stroke="#60a5fa"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />

              {/* Golden Jingling Bell on Chest */}
              <g
                className={
                  mood === 'speaking' || mood === 'happy' || pokeBounce
                    ? 'animate-heo-bell'
                    : ''
                }
                style={{ transformOrigin: '140px 180px' }}
              >
                <circle
                  cx="140"
                  cy="189"
                  r="9.5"
                  fill="url(#heoBell3d)"
                  stroke="#713f12"
                  strokeWidth="1.8"
                />
                <path
                  d="M132 187 Q140 183 148 187"
                  fill="none"
                  stroke="#713f12"
                  strokeWidth="1.6"
                />
                <circle cx="140" cy="192.5" r="2" fill="#713f12" />
                <line
                  x1="140"
                  y1="194"
                  x2="140"
                  y2="198"
                  stroke="#713f12"
                  strokeWidth="1.6"
                />
                <circle cx="136.5" cy="185" r="2" fill="#ffffff" opacity="0.7" />
              </g>
            </g>

            {/* Cast shadow under chin onto shirt */}
            <ellipse cx="140" cy="162" rx="46" ry="11" fill="url(#heoNeckShadow)" />

            {/* ======= FLOPPY 3D PIGGY EARS ======= */}
            {/* Left Floppy Ear */}
            <g className={earLeftClass} style={{ transformOrigin: '80px 80px' }}>
              <path
                d="M84 68 C54 64, 34 86, 38 112 C42 122, 56 122, 68 112 C76 104, 82 90, 86 78 Z"
                fill="url(#heoEarOuter)"
              />
              <path
                d="M76 80 C56 80, 44 95, 46 110 C50 116, 62 112, 70 103 Z"
                fill="url(#heoEarInner)"
                opacity="0.78"
              />
            </g>

            {/* Right Floppy Ear */}
            <g className={earRightClass} style={{ transformOrigin: '200px 80px' }}>
              <path
                d="M196 68 C226 64, 246 86, 242 112 C238 122, 224 122, 212 112 C204 104, 198 90, 194 78 Z"
                fill="url(#heoEarOuter)"
              />
              <path
                d="M204 80 C224 80, 236 95, 234 110 C230 116, 218 112, 210 103 Z"
                fill="url(#heoEarInner)"
                opacity="0.78"
              />
            </g>

            {/* ======= CHUBBY 3D PIGGY HEAD ======= */}
            <ellipse cx="140" cy="100" rx="76" ry="64" fill="url(#heoSkin3d)" />

            {/* Soft Top Forehead 3D Gloss Highlight */}
            <ellipse
              cx="136"
              cy="56"
              rx="38"
              ry="14"
              fill="#ffffff"
              opacity="0.28"
            />

            {/* Rosy Glowing Cheeks */}
            <ellipse cx="86" cy="116" rx="22" ry="15" fill="url(#heoBlush)" />
            <ellipse cx="194" cy="116" rx="22" ry="15" fill="url(#heoBlush)" />

            {/* ======= EXPRESSIVE EYEBROWS ======= */}
            <path
              d={
                mood === 'thinking'
                  ? 'M103 65 Q116 58 128 63'
                  : mood === 'happy' || mood === 'speaking'
                    ? 'M102 61 Q115 53 128 59'
                    : 'M103 63 Q115 56 128 61'
              }
              fill="none"
              stroke="#7c3f2c"
              strokeWidth="6.5"
              strokeLinecap="round"
            />
            <path
              d={
                mood === 'thinking'
                  ? 'M152 63 Q164 60 177 67'
                  : mood === 'happy' || mood === 'speaking'
                    ? 'M152 59 Q165 53 178 61'
                    : 'M152 61 Q165 56 177 63'
              }
              fill="none"
              stroke="#7c3f2c"
              strokeWidth="6.5"
              strokeLinecap="round"
            />

            {/* ======= GLOSSY EYES (TRACK CURSOR + BLINK + MOOD) ======= */}
            {[109, 171].map((cx) => (
              <g key={cx}>
                {mood === 'happy' || pokeBounce ? (
                  <path
                    d={`M${cx - 10} 92 Q${cx} 81 ${cx + 10} 92`}
                    fill="none"
                    stroke="#3b1d14"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                  />
                ) : blink ? (
                  <path
                    d={`M${cx - 10} 90 Q${cx} 94 ${cx + 10} 90`}
                    fill="none"
                    stroke="#3b1d14"
                    strokeWidth="3.6"
                    strokeLinecap="round"
                  />
                ) : (
                  <>
                    {/* Eye sclera */}
                    <ellipse cx={cx} cy="89" rx="11.5" ry="12.5" fill="#ffffff" />
                    {/* Moving warm-brown glossy iris & pupil */}
                    <g
                      style={{
                        transform: `translate(${eyeOffset.x}px, ${eyeOffset.y}px)`,
                        transition: 'transform 0.1s ease-out',
                      }}
                    >
                      <circle cx={cx} cy="90" r="8.2" fill="#5c2d16" />
                      <circle cx={cx} cy="90.5" r="5.4" fill="#1c0d08" />
                      {/* Big & small sparkle catchlights */}
                      <circle cx={cx - 2.8} cy="86.8" r="2.8" fill="#ffffff" />
                      <circle cx={cx + 2.6} cy="93" r="1.2" fill="#ffffff" opacity="0.9" />
                    </g>
                  </>
                )}
              </g>
            ))}

            {/* ======= 3D PLUSH SNOUT ======= */}
            <g className="animate-pig-snout" style={{ transformOrigin: '140px 106px' }}>
              {/* Snout soft shadow underneath */}
              <ellipse cx="140" cy="112" rx="26" ry="16" fill="#d97282" opacity="0.28" />
              <ellipse cx="140" cy="105" rx="25" ry="16.5" fill="url(#heoSnout3d)" />
              {/* Top specular sheen on snout */}
              <ellipse
                cx="137"
                cy="96"
                rx="13"
                ry="4.2"
                fill="#ffffff"
                opacity="0.42"
              />
              {/* Cute nostrils */}
              <ellipse
                cx="130.5"
                cy="106"
                rx="4.2"
                ry="6.4"
                transform="rotate(-8 130.5 106)"
                fill="#7f2b3c"
              />
              <ellipse
                cx="149.5"
                cy="106"
                rx="4.2"
                ry="6.4"
                transform="rotate(8 149.5 106)"
                fill="#7f2b3c"
              />
            </g>

            {/* ======= ANIMATED MOUTH (LIP-SYNCS WHILE SPEAKING!) ======= */}
            {mood === 'speaking' ? (
              <g className="animate-pig-talk" style={{ transformOrigin: '140px 134px' }}>
                <ellipse cx="140" cy="135" rx="18" ry={talkMouthRy} fill="#5e1627" />
                <ellipse
                  cx="140"
                  cy={135 + talkMouthRy * 0.45}
                  rx="11"
                  ry={Math.max(3.5, talkMouthRy * 0.45)}
                  fill="#fb7185"
                />
                {/* Cute top teeth gleam */}
                <path
                  d="M128 128 Q140 130 152 128 L150 131 Q140 133 130 131 Z"
                  fill="#ffffff"
                  opacity="0.92"
                />
              </g>
            ) : mood === 'listening' ? (
              <g>
                <ellipse cx="140" cy="136" rx="9" ry="8" fill="#6b1d2f" />
                <ellipse cx="140" cy="139" rx="5.5" ry="3.5" fill="#fb7185" />
              </g>
            ) : mood === 'thinking' ? (
              <path
                d="M128 135 Q140 131 152 136"
                fill="none"
                stroke="#7f2b3c"
                strokeWidth="3.6"
                strokeLinecap="round"
              />
            ) : (
              /* Big joyful 3D open smile matching the cute piggy! */
              <g>
                <path
                  d="M120 127 Q140 133 160 127 C158 145, 148 148, 140 148 C132 148, 122 145, 120 127 Z"
                  fill="#5e1627"
                />
                <ellipse cx="140" cy="143" rx="11" ry="4.8" fill="#fb7185" />
                <path
                  d="M129 144 Q140 148 151 144"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  opacity="0.88"
                />
              </g>
            )}
          </svg>
        </div>

        {/* Soft breathing shadow below Heo */}
        <div
          className={`-mt-3 rounded-full bg-slate-900/15 blur-md animate-pig-shadow ${
            isHero ? 'h-4 w-44 sm:w-52' : 'h-2.5 w-24'
          }`}
        />
      </button>

      {/* Optional Status Badge */}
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
              ? 'Heo đang lắng nghe'
              : 'Heo is listening'
            : mood === 'speaking'
              ? locale === 'vi'
                ? 'Heo đang nói'
                : 'Heo is speaking'
              : mood === 'thinking'
                ? locale === 'vi'
                  ? 'Heo đang suy nghĩ'
                  : 'Heo is thinking'
                : mood === 'happy'
                  ? locale === 'vi'
                    ? 'Tuyệt vời! Heo rất vui!'
                    : 'Heo is super proud!'
                  : mood === 'encourage'
                    ? locale === 'vi'
                      ? 'Cố lên, thử lại nhé!'
                      : 'Keep going!'
                    : locale === 'vi'
                      ? 'Heo AI · Sẵn sàng'
                      : 'Heo AI · Ready'}
        </span>
      )}
    </div>
  );
}
