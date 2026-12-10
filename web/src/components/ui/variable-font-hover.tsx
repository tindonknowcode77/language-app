'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';

export interface VariableFontHoverProps {
  label: string;
  fromFontVariationSettings?: string;
  toFontVariationSettings?: string;
  staggerDuration?: number;
  staggerFrom?: 'first' | 'last' | 'center';
  active?: boolean;
  className?: string;
  onClick?: () => void;
}

export function VariableFontHover({
  label,
  fromFontVariationSettings = "'wght' 400",
  toFontVariationSettings = "'wght' 700",
  staggerDuration = 0.03,
  staggerFrom = 'center',
  active = false,
  className,
  onClick,
}: VariableFontHoverProps) {
  const [isHovered, setIsHovered] = useState(false);
  const chars = Array.from(label);
  const len = chars.length;

  const getDelaySeconds = (idx: number): number => {
    if (staggerFrom === 'first') return idx * staggerDuration;
    if (staggerFrom === 'last') return (len - 1 - idx) * staggerDuration;
    const center = (len - 1) / 2;
    return Math.abs(idx - center) * staggerDuration;
  };

  const engaged = isHovered || active;

  return (
    <span
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onClick}
      className={cn('inline-flex items-baseline select-none', className)}
      aria-label={label}
    >
      {chars.map((char, idx) => {
        const delay = getDelaySeconds(idx);
        return (
          <span
            key={`${char}-${idx}`}
            aria-hidden="true"
            style={{
              fontVariationSettings: engaged
                ? toFontVariationSettings
                : fromFontVariationSettings,
              transform: isHovered ? 'translateY(-1px)' : 'translateY(0px)',
              transitionProperty: 'font-variation-settings, transform, color',
              transitionDuration: '240ms',
              transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
              transitionDelay: `${delay}s`,
              display: 'inline-block',
              whiteSpace: char === ' ' ? 'pre' : 'normal',
            }}
          >
            {char === ' ' ? '\u00A0' : char}
          </span>
        );
      })}
    </span>
  );
}
