'use client';

import React from 'react';
import { VariableFontHover } from '@/components/ui/variable-font-hover';
import { cn } from '@/lib/utils';

export interface VariableFontNavItem {
  key: string;
  label: string;
  icon?: React.ReactNode;
  badge?: number;
  accentClass?: string;
}

interface VariableFontHoverNavProps {
  items?: VariableFontNavItem[];
  activeKey?: string;
  onSelect?: (key: string) => void;
  className?: string;
}

const defaultNavLinks: VariableFontNavItem[] = [
  { key: 'products', label: 'Products' },
  { key: 'solutions', label: 'Solutions' },
  { key: 'pricing', label: 'Pricing' },
  { key: 'company', label: 'Company' },
  { key: 'blog', label: 'Blog' },
];

export default function VariableFontHoverNav({
  items = defaultNavLinks,
  activeKey,
  onSelect,
  className,
}: VariableFontHoverNavProps) {
  return (
    <nav
      className={cn(
        'flex items-center justify-center gap-1 sm:gap-2 overflow-x-auto [&::-webkit-scrollbar]:hidden',
        className,
      )}
    >
      {items.map((item) => {
        const isActive = activeKey === item.key;
        return (
          <button
            key={item.key}
            type="button"
            onClick={() => onSelect?.(item.key)}
            className={cn(
              'group relative inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm whitespace-nowrap transition-colors',
              isActive
                ? item.accentClass || 'text-slate-950 bg-slate-100/90'
                : 'text-muted-foreground hover:text-foreground hover:bg-slate-100/60',
            )}
          >
            {item.icon && (
              <span
                className={cn(
                  'transition-transform duration-200 group-hover:scale-110',
                  isActive ? 'text-current' : 'text-slate-400 group-hover:text-slate-700',
                )}
              >
                {item.icon}
              </span>
            )}
            <VariableFontHover
              className="cursor-pointer text-sm leading-none"
              fromFontVariationSettings="'wght' 450"
              toFontVariationSettings="'wght' 750"
              label={item.label}
              active={isActive}
              staggerDuration={0.025}
              staggerFrom="center"
            />
            {item.badge !== undefined && item.badge > 0 && (
              <span
                className={cn(
                  'rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none',
                  isActive
                    ? 'bg-indigo-600 text-white'
                    : 'bg-blue-100 text-blue-700',
                )}
              >
                {item.badge}
              </span>
            )}
            {isActive && (
              <span className="pointer-events-none absolute inset-x-4 -bottom-0.5 h-0.5 rounded-full bg-gradient-to-r from-pink-500 via-indigo-500 to-blue-500" />
            )}
          </button>
        );
      })}
    </nav>
  );
}
