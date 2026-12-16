'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export interface CloudWatchFaceProps {
  isTypingPassword?: boolean;
  isPeeking?: boolean;
}

export const CloudWatchFace = React.memo(function CloudWatchFace({
  isTypingPassword = false,
  isPeeking = false,
}: CloudWatchFaceProps) {
  const [blink, setBlink] = useState(false);
  const leftPupilRef = useRef<SVGGElement | null>(null);
  const rightPupilRef = useRef<SVGGElement | null>(null);

  // Zero-re-render mouse tracking using direct DOM refs + requestAnimationFrame
  useEffect(() => {
    let rafId = 0;
    let lastX = 0;
    let lastY = 0;

    const updatePupils = () => {
      rafId = 0;
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      const rawX = (lastX / w - 0.5) * 14;
      const rawY = (lastY / h - 0.5) * 10;
      const x = Math.max(-5.5, Math.min(5.5, rawX));
      const y = Math.max(-4.5, Math.min(4.5, rawY));
      const transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`;
      if (leftPupilRef.current) leftPupilRef.current.style.transform = transform;
      if (rightPupilRef.current) rightPupilRef.current.style.transform = transform;
    };

    const handleMouse = (e: MouseEvent) => {
      lastX = e.clientX;
      lastY = e.clientY;
      if (!rafId) {
        rafId = window.requestAnimationFrame(updatePupils);
      }
    };

    window.addEventListener('mousemove', handleMouse, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMouse);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Blinking every 3.5 seconds
  useEffect(() => {
    let blinkTimeout: ReturnType<typeof setTimeout> | null = null;
    const interval = setInterval(() => {
      setBlink(true);
      blinkTimeout = setTimeout(() => setBlink(false), 160);
    }, 3500);
    return () => {
      clearInterval(interval);
      if (blinkTimeout) clearTimeout(blinkTimeout);
    };
  }, []);

  const eyesClosed = isTypingPassword && !isPeeking;
  const leftPawRaised = isTypingPassword;
  const rightPawRaised = isTypingPassword && !isPeeking;

  return (
    <div className="relative w-[220px] h-[145px] select-none flex items-center justify-center">
      <svg
        viewBox="0 0 240 165"
        className="w-full h-full drop-shadow-md"
        role="img"
        aria-label="Interactive Piggy Watch Mascot"
      >
        <defs>
          <radialGradient id="authPigHead" cx="42%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#ffd7e7" />
            <stop offset="60%" stopColor="#ffa3c7" />
            <stop offset="100%" stopColor="#f472a8" />
          </radialGradient>
          <radialGradient id="authPigSnout" cx="45%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#ffbed7" />
            <stop offset="100%" stopColor="#ec659b" />
          </radialGradient>
          <linearGradient id="authPigEar" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ff8cb9" />
            <stop offset="100%" stopColor="#db4d88" />
          </linearGradient>
        </defs>

        {/* Soft shadow */}
        <ellipse cx="120" cy="154" rx="54" ry="8" fill="#ec4899" opacity="0.16" />

        {/* Shoulders / collar */}
        <path
          d="M72 152 C74 128, 92 122, 120 122 C148 122, 166 128, 168 152 Z"
          fill="#4f46e5"
        />
        <path d="M104 123 L120 137 L136 123 Z" fill="#ffffff" />

        {/* Left Ear */}
        <g
          className="animate-pig-ear-l"
          style={{ transformOrigin: '78px 50px' }}
        >
          <path
            d="M74 58 C56 34, 62 14, 86 24 C95 28, 97 42, 92 52 Z"
            fill="url(#authPigEar)"
            stroke="#d94680"
            strokeWidth="2.2"
          />
          <path
            d="M76 50 C67 36, 70 25, 84 31 C89 33, 90 42, 87 48 Z"
            fill="#ffc4dc"
          />
        </g>

        {/* Right Ear */}
        <g
          className="animate-pig-ear-r"
          style={{ transformOrigin: '162px 50px' }}
        >
          <path
            d="M166 58 C184 34, 178 14, 154 24 C145 28, 143 42, 148 52 Z"
            fill="url(#authPigEar)"
            stroke="#d94680"
            strokeWidth="2.2"
          />
          <path
            d="M164 50 C173 36, 170 25, 156 31 C151 33, 150 42, 153 48 Z"
            fill="#ffc4dc"
          />
        </g>

        {/* Piggy Head */}
        <ellipse
          cx="120"
          cy="86"
          rx="58"
          ry="52"
          fill="url(#authPigHead)"
          stroke="#e1528c"
          strokeWidth="2.2"
        />

        {/* Rosy Cheeks */}
        <ellipse cx="78" cy="96" rx="10" ry="6" fill="#fb7185" opacity="0.45" />
        <ellipse cx="162" cy="96" rx="10" ry="6" fill="#fb7185" opacity="0.45" />

        {/* Left & Right Eyes (track cursor, blink every 3s, close on password!) */}
        {[94, 146].map((cx, idx) => {
          const isLeft = idx === 0;
          const closed = eyesClosed || (isPeeking && isLeft);
          return (
            <g key={cx}>
              {closed ? (
                <path
                  d={`M ${cx - 10} 74 Q ${cx} 81 ${cx + 10} 74`}
                  fill="none"
                  stroke="#1e1b4b"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
              ) : blink ? (
                <line
                  x1={cx - 10}
                  y1={74}
                  x2={cx + 10}
                  y2={74}
                  stroke="#1e1b4b"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
              ) : (
                <>
                  {/* White sclera */}
                  <ellipse
                    cx={cx}
                    cy="73"
                    rx="12.5"
                    ry={isPeeking ? 9.5 : 13.5}
                    fill="#ffffff"
                    stroke="#e1528c"
                    strokeWidth="1.5"
                  />
                  {/* Moving pupil (direct ref transform = 0 React re-renders) */}
                  <g
                    ref={isLeft ? leftPupilRef : rightPupilRef}
                    style={{
                      willChange: 'transform',
                      transition: 'transform 0.08s ease-out',
                    }}
                  >
                    <circle cx={cx} cy="74" r="6.5" fill="#0f172a" />
                    <circle cx={cx - 2.3} cy="71.5" r="2.2" fill="#ffffff" />
                    <circle cx={cx + 2.2} cy="76" r="1.1" fill="#ffffff" />
                  </g>
                </>
              )}
            </g>
          );
        })}

        {/* Cute Piggy Snout */}
        <ellipse
          cx="120"
          cy="97"
          rx="21"
          ry="14.5"
          fill="url(#authPigSnout)"
          stroke="#d94680"
          strokeWidth="1.8"
        />
        <ellipse cx="113" cy="97" rx="3.4" ry="5" fill="#9d174d" />
        <ellipse cx="127" cy="97" rx="3.4" ry="5" fill="#9d174d" />

        {/* Cute Smile (turns into shy 'o' when covering eyes) */}
        {eyesClosed ? (
          <circle
            cx="120"
            cy="118"
            r="3.5"
            fill="#9d174d"
          />
        ) : isPeeking ? (
          <path
            d="M111 116 Q120 123 130 115"
            fill="none"
            stroke="#9d174d"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        ) : (
          <path
            d="M108 115 Q120 126 132 115"
            fill="none"
            stroke="#9d174d"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        )}

        {/* Left Piggy Paw (slides up over left eye when typing password!) */}
        <g
          style={{
            transform: leftPawRaised
              ? 'translate(14px, -68px) rotate(14deg)'
              : 'translate(0px, 0px) rotate(0deg)',
            transformOrigin: '82px 142px',
            transition: 'transform 0.28s cubic-bezier(0.34, 1.56, 0.64, 1)',
          }}
        >
          <ellipse
            cx="80"
            cy="142"
            rx="17"
            ry="13"
            fill="#ff9ec4"
            stroke="#d94680"
            strokeWidth="2"
          />
          <path
            d="M73 135 Q80 142 80 148 M87 135 Q80 142 80 148"
            fill="none"
            stroke="#db4d88"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </g>

        {/* Right Piggy Paw (covers right eye, drops down to peek when showing password!) */}
        <g
          style={{
            transform: rightPawRaised
              ? 'translate(-14px, -68px) rotate(-14deg)'
              : isPeeking
                ? 'translate(-6px, -24px) rotate(-6deg)'
                : 'translate(0px, 0px) rotate(0deg)',
            transformOrigin: '158px 142px',
            transition: 'transform 0.28s cubic-bezier(0.34, 1.56, 0.64, 1)',
          }}
        >
          <ellipse
            cx="160"
            cy="142"
            rx="17"
            ry="13"
            fill="#ff9ec4"
            stroke="#d94680"
            strokeWidth="2"
          />
          <path
            d="M153 135 Q160 142 160 148 M167 135 Q160 142 160 148"
            fill="none"
            stroke="#db4d88"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </g>
      </svg>
    </div>
  );
});

export default function CloudWatchForm() {
  const [isTyping, setIsTyping] = useState(false);

  return (
    <div className="flex items-center justify-center min-h-screen p-4">
      <div className="bg-white/60 backdrop-blur-md rounded-2xl shadow-xl p-8 flex flex-col items-center gap-6 w-full max-w-md border border-slate-200">
        <CloudWatchFace isTypingPassword={isTyping} />

        <div className="w-full flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label>Name</Label>
            <Input placeholder="Your Name" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Email</Label>
            <Input type="email" placeholder="Your Email" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Username</Label>
            <Input placeholder="Username" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Password</Label>
            <Input
              type="password"
              placeholder="Password"
              onFocus={() => setIsTyping(true)}
              onBlur={() => setIsTyping(false)}
            />
          </div>
          <Button className="mt-2 w-full">Submit</Button>
        </div>
      </div>
    </div>
  );
}
