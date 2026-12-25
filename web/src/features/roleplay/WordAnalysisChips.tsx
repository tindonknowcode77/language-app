'use client';

import React from 'react';
import type { Locale, WordPronunciationItem } from '@/lib/types';

interface Props {
  items: WordPronunciationItem[];
  locale: Locale;
}

/** Displays word-by-word pronunciation status chips and IPA fix tips. */
export function WordAnalysisChips({ items, locale }: Props) {
  if (!items || items.length === 0) return null;
  const issueItems = items.filter((w) => w.status !== 'correct');

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1.5">
        {items.map((w, idx) => {
          const cls =
            w.status === 'correct'
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : w.status === 'mispronounced'
                ? 'bg-amber-50 text-amber-800 border-amber-300 font-semibold'
                : 'bg-rose-50 text-rose-700 border-rose-200 line-through';
          return (
            <span
              key={`${w.word}-${idx}`}
              title={w.tip || (w.ipa ? `/${w.ipa}/` : undefined)}
              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-xs ${cls}`}
            >
              <span>{w.word}</span>
              {w.ipa && w.status !== 'correct' && (
                <span className="text-[10px] opacity-80">/{w.ipa}/</span>
              )}
            </span>
          );
        })}
      </div>

      {issueItems.length > 0 && (
        <div className="rounded-xl bg-amber-50/80 border border-amber-200/80 p-2.5 space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-wide text-amber-800">
            {locale === 'vi'
              ? 'Âm tiết / từ cần chỉnh phát âm'
              : 'Pronunciation fixes'}
          </p>
          {issueItems.slice(0, 4).map((w, idx) => (
            <div
              key={`tip-${w.word}-${idx}`}
              className="text-xs text-slate-700"
            >
              <span className="font-bold text-amber-900">{w.word}</span>
              {w.ipa ? (
                <span className="ml-1 font-mono text-[11px] text-amber-700">
                  /{w.ipa}/
                </span>
              ) : null}
              {w.spokenAs ? (
                <span className="ml-1 text-slate-500">
                  ({locale === 'vi' ? 'nghe giống' : 'heard'}: &ldquo;
                  {w.spokenAs}&rdquo;)
                </span>
              ) : null}
              {w.tip ? <span className="ml-1">— {w.tip}</span> : null}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
