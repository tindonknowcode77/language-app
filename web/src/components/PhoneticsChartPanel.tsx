'use client';

import React, { useMemo, useState } from 'react';
import { Mic, Search, Volume2 } from 'lucide-react';
import {
  CHINESE_PINYIN_INITIALS,
  CHINESE_PINYIN_TONES,
  ENGLISH_IPA_PHONEMES,
  JAPANESE_CONSONANT_ROWS,
  isConsonantCategory,
  type EnglishPhonemeItem,
  type PinyinInitialItem,
} from '@/lib/phonetics.data';
import type { DictionaryLanguage, Locale } from '@/lib/types';

interface PhoneticsChartPanelProps {
  language: DictionaryLanguage;
  locale: Locale;
  onLookupWord: (word: string) => void;
  onPracticeSpeech: (phrase: string) => void;
}

type EnFilter =
  | 'all'
  | 'consonants'
  | 'voiceless'
  | 'voiced'
  | 'vowels';

export function PhoneticsChartPanel({
  language,
  locale,
  onLookupWord,
  onPracticeSpeech,
}: PhoneticsChartPanelProps) {
  const [enFilter, setEnFilter] = useState<EnFilter>('consonants');
  const [selectedEn, setSelectedEn] = useState<EnglishPhonemeItem>(
    ENGLISH_IPA_PHONEMES.find((p) => p.symbol === 'θ') || ENGLISH_IPA_PHONEMES[0],
  );
  const [selectedZh, setSelectedZh] = useState<PinyinInitialItem>(
    CHINESE_PINYIN_INITIALS[0],
  );
  const [jaFilter, setJaFilter] = useState<'all' | 'basic' | 'voiced'>('all');

  const speakText = (text: string, lang: DictionaryLanguage, rate = 0.85) => {
    if (
      !text ||
      typeof window === 'undefined' ||
      !('speechSynthesis' in window)
    ) {
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang === 'zh' ? 'zh-CN' : lang === 'ja' ? 'ja-JP' : 'en-US';
    u.rate = rate;
    window.speechSynthesis.speak(u);
  };

  const filteredEnPhonemes = useMemo(() => {
    switch (enFilter) {
      case 'consonants':
        return ENGLISH_IPA_PHONEMES.filter((p) =>
          isConsonantCategory(p.category),
        );
      case 'voiceless':
        return ENGLISH_IPA_PHONEMES.filter(
          (p) => p.category === 'consonant_voiceless',
        );
      case 'voiced':
        return ENGLISH_IPA_PHONEMES.filter(
          (p) => p.category === 'consonant_voiced',
        );
      case 'vowels':
        return ENGLISH_IPA_PHONEMES.filter(
          (p) => !isConsonantCategory(p.category),
        );
      default:
        return ENGLISH_IPA_PHONEMES;
    }
  }, [enFilter]);

  // ==================== ENGLISH IPA VIEW ====================
  if (language === 'en') {
    const isSelectedConsonant = isConsonantCategory(selectedEn.category);
    return (
      <div className="space-y-4">
        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                {locale === 'vi'
                  ? 'Bảng Phụ âm & Nguyên âm chuẩn quốc tế (44 âm IPA)'
                  : 'English IPA Consonants & Vowels (44 Sounds)'}
              </h3>
              <p className="text-xs text-slate-500">
                {locale === 'vi'
                  ? 'Bấm vào từng phụ âm / nguyên âm để nghe từ mẫu, xem cách đặt lưỡi & môi rồi tra hoặc luyện nói ngay.'
                  : 'Click any consonant or vowel to hear examples, check mouth position, and practice speaking.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 text-indigo-700 px-2.5 py-0.5">
                <span className="h-2 w-2 rounded-full bg-indigo-500" />
                Phụ âm vô thanh (9)
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 text-sky-700 px-2.5 py-0.5">
                <span className="h-2 w-2 rounded-full bg-sky-500" />
                Phụ âm hữu thanh (15)
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-pink-50 text-pink-700 px-2.5 py-0.5">
                <span className="h-2 w-2 rounded-full bg-pink-500" />
                Nguyên âm (20)
              </span>
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                {
                  key: 'consonants',
                  label:
                    locale === 'vi'
                      ? '🔤 24 Phụ âm (Consonants)'
                      : '🔤 24 Consonants',
                },
                {
                  key: 'voiceless',
                  label:
                    locale === 'vi'
                      ? '💨 Phụ âm vô thanh (9)'
                      : '💨 Voiceless (9)',
                },
                {
                  key: 'voiced',
                  label:
                    locale === 'vi'
                      ? '🔊 Phụ âm hữu thanh (15)'
                      : '🔊 Voiced (15)',
                },
                {
                  key: 'vowels',
                  label:
                    locale === 'vi'
                      ? '🎵 20 Nguyên âm (Vowels)'
                      : '🎵 20 Vowels',
                },
                {
                  key: 'all',
                  label:
                    locale === 'vi' ? '✨ Tất cả 44 âm IPA' : '✨ All 44 IPA',
                },
              ] as const
            ).map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setEnFilter(opt.key)}
                className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                  enFilter === opt.key
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-[1.25fr_1fr] items-start">
          {/* Left Grid of Phonemes */}
          <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
              {filteredEnPhonemes.map((item) => {
                const isSelected = selectedEn.symbol === item.symbol;
                const toneClass =
                  item.category === 'consonant_voiceless'
                    ? isSelected
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-md'
                      : 'bg-indigo-50/70 text-indigo-900 border-indigo-200/80 hover:bg-indigo-100'
                    : item.category === 'consonant_voiced'
                      ? isSelected
                        ? 'bg-sky-600 text-white border-sky-600 shadow-md'
                        : 'bg-sky-50/70 text-sky-900 border-sky-200/80 hover:bg-sky-100'
                      : isSelected
                        ? 'bg-pink-600 text-white border-pink-600 shadow-md'
                        : 'bg-pink-50/70 text-pink-900 border-pink-200/80 hover:bg-pink-100';

                return (
                  <button
                    key={item.symbol}
                    type="button"
                    onClick={() => {
                      setSelectedEn(item);
                      speakText(item.examples[0]?.word || item.symbol, 'en', 0.8);
                    }}
                    className={`rounded-2xl border p-2.5 text-center transition flex flex-col items-center justify-center gap-0.5 ${toneClass}`}
                  >
                    <span className="text-lg font-black font-mono leading-tight">
                      /{item.symbol}/
                    </span>
                    <span
                      className={`text-[11px] font-semibold truncate max-w-full ${
                        isSelected ? 'text-white/90' : 'text-slate-600'
                      }`}
                    >
                      {item.examples[0]?.word}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Selected Phoneme Guide */}
          <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-4 lg:sticky lg:top-20">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-2xl px-3.5 py-1.5 text-2xl font-black font-mono ${
                      isSelectedConsonant
                        ? 'bg-indigo-100 text-indigo-800'
                        : 'bg-pink-100 text-pink-800'
                    }`}
                  >
                    /{selectedEn.symbol}/
                  </span>
                  <div>
                    <h4 className="text-sm font-extrabold text-slate-900">
                      {selectedEn.nameVi}
                    </h4>
                    <p className="text-[11px] font-semibold text-slate-500">
                      {selectedEn.groupVi}
                    </p>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  speakText(
                    selectedEn.examples.map((e) => e.word).join(', '),
                    'en',
                    0.78,
                  )
                }
                className="inline-flex items-center gap-1 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 px-3 py-2 text-xs font-bold transition shrink-0"
              >
                <Volume2 className="h-4 w-4" />
                {locale === 'vi' ? 'Nghe mẫu' : 'Play'}
              </button>
            </div>

            <div className="rounded-xl bg-amber-50/80 border border-amber-200/80 p-3.5 space-y-1.5">
              <p className="text-[11px] font-extrabold uppercase tracking-wide text-amber-800">
                👄 {locale === 'vi' ? 'Cách đặt khẩu hình miệng' : 'Mouth Position'}
              </p>
              <p className="text-xs sm:text-sm text-amber-950 leading-relaxed font-medium">
                {selectedEn.mouthTipVi}
              </p>
              <p className="text-xs text-amber-800">
                💡 <span className="font-semibold">{selectedEn.compareVi}</span>
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-[11px] font-extrabold uppercase tracking-wide text-slate-500">
                📝 {locale === 'vi' ? 'Từ ví dụ (bấm để nghe / tra / nói)' : 'Example Words'}
              </p>
              {selectedEn.examples.map((ex) => (
                <div
                  key={ex.word}
                  className="rounded-xl bg-slate-50 border border-slate-200/80 px-3 py-2 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2">
                      <span className="text-sm font-extrabold text-slate-900">
                        {ex.word}
                      </span>
                      <span className="text-xs font-mono text-rose-600">
                        {ex.ipa}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">{ex.meaningVi}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => speakText(ex.word, 'en', 0.8)}
                      title="Nghe chậm"
                      className="rounded-lg bg-white border border-slate-200 hover:bg-blue-50 text-blue-600 p-1.5 transition"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onLookupWord(ex.word)}
                      title="Tra chi tiết trong từ điển"
                      className="rounded-lg bg-white border border-slate-200 hover:bg-indigo-50 text-indigo-600 p-1.5 transition"
                    >
                      <Search className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onPracticeSpeech(ex.word)}
                      title="Luyện phát âm AI"
                      className="rounded-lg bg-white border border-slate-200 hover:bg-pink-50 text-pink-600 p-1.5 transition"
                    >
                      <Mic className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==================== CHINESE PINYIN INITIALS VIEW ====================
  if (language === 'zh') {
    return (
      <div className="space-y-4">
        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
          <h3 className="text-base font-extrabold text-slate-900">
            🇨🇳{' '}
            {locale === 'vi'
              ? '23 Thanh mẫu (Phụ âm đầu Pinyin) & 4 Thanh điệu'
              : '23 Pinyin Initials (Consonants) & 4 Tones'}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {locale === 'vi'
              ? 'Bấm vào từng thanh mẫu để nghe phát âm tiếng Trung chuẩn và xem cách bật hơi / uốn lưỡi.'
              : 'Click any Pinyin initial to hear Mandarin pronunciation and articulation tips.'}
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-[1.25fr_1fr] items-start">
          <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm space-y-4">
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
              {CHINESE_PINYIN_INITIALS.map((item) => {
                const isSelected = selectedZh.symbol === item.symbol;
                return (
                  <button
                    key={item.symbol}
                    type="button"
                    onClick={() => {
                      setSelectedZh(item);
                      speakText(item.hanziSpeak, 'zh', 0.8);
                    }}
                    className={`rounded-2xl border p-2.5 text-center transition flex flex-col items-center gap-0.5 ${
                      isSelected
                        ? 'bg-rose-600 text-white border-rose-600 shadow-md'
                        : 'bg-rose-50/60 text-rose-900 border-rose-200/80 hover:bg-rose-100'
                    }`}
                  >
                    <span className="text-lg font-black font-mono">
                      {item.symbol}
                    </span>
                    <span
                      className={`text-[11px] font-semibold ${
                        isSelected ? 'text-white/90' : 'text-slate-600'
                      }`}
                    >
                      {item.exampleWord}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* 4 Tones strip */}
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <p className="text-xs font-extrabold text-slate-700">
                🎵 4 Thanh điệu tiếng Trung (bấm để nghe phân biệt)
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {CHINESE_PINYIN_TONES.map((t) => (
                  <button
                    key={t.tone}
                    type="button"
                    onClick={() => speakText(t.sampleHanzi, 'zh', 0.78)}
                    className="rounded-xl bg-slate-50 border border-slate-200 hover:border-rose-300 hover:bg-rose-50/50 p-2.5 text-left transition"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-rose-700">
                        {t.samplePinyin} ({t.sampleHanzi})
                      </span>
                      <Volume2 className="h-3.5 w-3.5 text-rose-500" />
                    </div>
                    <p className="text-[10px] font-semibold text-slate-600 mt-0.5">
                      {t.contour} · {t.meaningVi}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-4 lg:sticky lg:top-20">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <span className="rounded-2xl bg-rose-100 text-rose-800 px-4 py-2 text-2xl font-black font-mono">
                  {selectedZh.symbol}
                </span>
                <div>
                  <h4 className="text-sm font-extrabold text-slate-900">
                    Thanh mẫu &ldquo;{selectedZh.symbol}&rdquo;
                  </h4>
                  <p className="text-xs text-slate-500">{selectedZh.groupVi}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => speakText(selectedZh.hanziSpeak, 'zh', 0.8)}
                className="inline-flex items-center gap-1 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 px-3 py-2 text-xs font-bold"
              >
                <Volume2 className="h-4 w-4" /> Nghe
              </button>
            </div>

            <div className="rounded-xl bg-amber-50/80 border border-amber-200/80 p-3.5 space-y-1">
              <p className="text-[11px] font-extrabold uppercase text-amber-800">
                👄 Cách đọc chuẩn
              </p>
              <p className="text-xs sm:text-sm font-medium text-amber-950 leading-relaxed">
                {selectedZh.mouthTipVi}
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-3 flex items-center justify-between gap-2">
              <div>
                <p className="text-base font-extrabold text-slate-900">
                  {selectedZh.exampleWord}{' '}
                  <span className="text-xs font-mono text-rose-600">
                    ({selectedZh.examplePinyin})
                  </span>
                </p>
                <p className="text-xs text-slate-600">{selectedZh.exampleVi}</p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => speakText(selectedZh.exampleWord, 'zh', 0.82)}
                  className="rounded-lg bg-white border border-slate-200 hover:bg-rose-50 text-rose-600 p-2"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onLookupWord(selectedZh.exampleWord)}
                  className="rounded-lg bg-white border border-slate-200 hover:bg-indigo-50 text-indigo-600 p-2"
                  title="Tra từ này"
                >
                  <Search className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onPracticeSpeech(selectedZh.exampleWord)}
                  className="rounded-lg bg-white border border-slate-200 hover:bg-pink-50 text-pink-600 p-2"
                  title="Luyện nói AI"
                >
                  <Mic className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==================== JAPANESE CONSONANT ROWS VIEW ====================
  const visibleJaRows = JAPANESE_CONSONANT_ROWS.filter((row) => {
    if (jaFilter === 'basic') return !row.isVoiced;
    if (jaFilter === 'voiced') return Boolean(row.isVoiced);
    return true;
  });

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-extrabold text-slate-900">
            🇯🇵{' '}
            {locale === 'vi'
              ? 'Bảng Phụ âm & Nguyên âm tiếng Nhật (Hiragana · Katakana)'
              : 'Japanese Consonants & Vowels (Hiragana & Katakana)'}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {locale === 'vi'
              ? 'Bấm vào từng ô chữ để nghe phát âm tiếng Nhật chuẩn.'
              : 'Tap any Kana syllable to hear Japanese pronunciation.'}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          {(
            [
              { key: 'all', label: 'Tất cả' },
              { key: 'basic', label: 'Phụ âm cơ bản' },
              { key: 'voiced', label: 'Âm đục (G, Z, D, B, P)' },
            ] as const
          ).map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setJaFilter(f.key)}
              className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                jaFilter === f.key
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2.5">
        {visibleJaRows.map((row) => (
          <div
            key={row.consonant}
            className="rounded-2xl bg-white border border-slate-200 p-3.5 shadow-sm space-y-2.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className={`rounded-lg px-2.5 py-0.5 text-xs font-extrabold ${
                    row.isVoiced
                      ? 'bg-pink-100 text-pink-800'
                      : 'bg-violet-100 text-violet-800'
                  }`}
                >
                  {row.consonant}
                </span>
                <span className="text-xs font-bold text-slate-800">
                  {row.labelVi}
                </span>
              </div>
              <span className="text-[11px] text-slate-500">💡 {row.tipVi}</span>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {row.cells.map((cell) => (
                <button
                  key={`${row.consonant}-${cell.hiragana}`}
                  type="button"
                  onClick={() => speakText(cell.hiragana, 'ja', 0.85)}
                  className="rounded-xl bg-slate-50 border border-slate-200 hover:border-violet-400 hover:bg-violet-50/70 py-2 px-1 text-center transition"
                >
                  <div className="text-lg font-black text-slate-900 leading-tight">
                    {cell.hiragana}{' '}
                    <span className="text-sm font-bold text-slate-400">
                      {cell.katakana}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono font-bold text-violet-700 mt-0.5">
                    {cell.romaji}
                  </div>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
