/**
 * Shared browser Text-to-Speech (Web Speech API) helpers.
 * Supports English (en), Japanese (ja), and Mandarin Chinese (zh).
 */

export type SpeechLang = 'en' | 'ja' | 'zh';

export interface ScriptLine {
  speaker: string;
  voiceRole: 'female' | 'male' | 'narrator';
  text: string;
}

export function getSpeechLocale(lang: SpeechLang = 'en'): string {
  if (lang === 'ja') return 'ja-JP';
  if (lang === 'zh') return 'zh-CN';
  return 'en-GB';
}

export function getRecognitionLocale(lang: SpeechLang = 'en'): string {
  if (lang === 'ja') return 'ja-JP';
  if (lang === 'zh') return 'zh-CN';
  return 'en-US';
}

export function stopSpeech(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function speakText(
  text: string,
  options?: { lang?: SpeechLang; rate?: number },
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = getSpeechLocale(options?.lang ?? 'en');
  utter.rate = options?.rate ?? 0.96;
  window.speechSynthesis.speak(utter);
}

/**
 * Plays a multi-speaker dialogue script sequentially with female/male voice variation.
 * Returns a `cancel()` function to stop playback cleanly.
 */
export function playDialogueScript(params: {
  lines: ScriptLine[];
  lang: SpeechLang;
  rate?: number;
  startIndex?: number;
  onLineChange?: (index: number) => void;
  onFinish?: () => void;
}): () => void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    params.onFinish?.();
    return () => {};
  }

  let cancelled = false;
  window.speechSynthesis.cancel();

  const localeCode = getSpeechLocale(params.lang);
  const langPrefix = localeCode.slice(0, 2).toLowerCase();
  const voices = window.speechSynthesis
    .getVoices()
    .filter((v) => v.lang.toLowerCase().startsWith(langPrefix));

  const femaleVoice =
    voices.find((v) =>
      /female|samantha|victoria|zira|aria|jenny|kyoko|haruka|nanami|xiaoxiao|huihui|ting-ting|yaoyao/i.test(
        v.name,
      ),
    ) || voices[0];

  const maleVoice =
    voices.find((v) =>
      /male|daniel|david|alex|guy|ryan|otoya|ichiro|keita|kangkang|yunxi|yunjian/i.test(
        v.name,
      ),
    ) ||
    voices[1] ||
    voices[0];

  const speakAt = (idx: number) => {
    if (cancelled || idx >= params.lines.length) {
      params.onLineChange?.(-1);
      params.onFinish?.();
      return;
    }

    const line = params.lines[idx];
    params.onLineChange?.(idx);

    const utter = new SpeechSynthesisUtterance(line.text);
    utter.lang = localeCode;
    utter.rate = params.rate ?? 1.0;

    if (line.voiceRole === 'female' && femaleVoice) {
      utter.voice = femaleVoice;
      utter.pitch = 1.05;
    } else if (line.voiceRole === 'male' && maleVoice) {
      utter.voice = maleVoice;
      utter.pitch = 0.92;
    }

    utter.onend = () => {
      if (!cancelled) {
        window.setTimeout(() => speakAt(idx + 1), 350);
      }
    };
    utter.onerror = () => {
      params.onLineChange?.(-1);
      params.onFinish?.();
    };

    window.speechSynthesis.speak(utter);
  };

  speakAt(params.startIndex ?? 0);

  return () => {
    cancelled = true;
    stopSpeech();
    params.onLineChange?.(-1);
  };
}

