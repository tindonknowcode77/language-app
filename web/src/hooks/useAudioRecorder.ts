'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { getRecognitionLocale, type SpeechLang } from '@/lib/tts';

export interface RecordedAudioResult {
  audioBase64: string;
  mimeType: string;
  audioUrl: string;
}

interface StartRecordingOptions {
  key: string;
  lang: SpeechLang;
  onLiveTranscript?: (transcript: string) => void;
  onRecorded: (result: RecordedAudioResult) => void | Promise<void>;
  onError?: (message: string) => void;
}

/**
 * Reusable microphone recording hook.
 * Captures audio via MediaRecorder (base64 + playable Blob URL) and optionally
 * runs browser Web Speech Recognition in parallel for instant live preview.
 */
export function useAudioRecorder() {
  const [recordingKey, setRecordingKey] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const speechRecRef = useRef<{ stop: () => void } | null>(null);

  const stopRecording = useCallback(() => {
    if (recorderRef.current?.state === 'recording') {
      recorderRef.current.stop();
    }
    if (speechRecRef.current) {
      try {
        speechRecRef.current.stop();
      } catch {
        // Ignore speech recognition stop errors
      }
      speechRecRef.current = null;
    }
    setRecordingKey(null);
  }, []);

  useEffect(() => {
    return () => {
      stopRecording();
    };
  }, [stopRecording]);

  const startRecording = useCallback(async (options: StartRecordingOptions) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : 'audio/webm';

      const recorder = new MediaRecorder(stream, { mimeType });
      chunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const audioUrl = URL.createObjectURL(blob);

        const reader = new FileReader();
        reader.onloadend = () => {
          const audioBase64 = String(reader.result || '');
          void options.onRecorded({ audioBase64, mimeType, audioUrl });
        };
        reader.readAsDataURL(blob);
      };

      recorderRef.current = recorder;
      recorder.start();
      setRecordingKey(options.key);

      // Optional live browser speech-to-text preview
      const SpeechRecCtor =
        (window as unknown as { SpeechRecognition?: new () => unknown })
          .SpeechRecognition ||
        (window as unknown as { webkitSpeechRecognition?: new () => unknown })
          .webkitSpeechRecognition;

      if (SpeechRecCtor && options.onLiveTranscript) {
        const recognition = new SpeechRecCtor() as {
          lang: string;
          continuous: boolean;
          interimResults: boolean;
          onresult: (event: {
            results: ArrayLike<{ 0: { transcript: string } }>;
          }) => void;
          start: () => void;
          stop: () => void;
        };
        recognition.lang = getRecognitionLocale(options.lang);
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.onresult = (event) => {
          const pieces: string[] = [];
          for (let i = 0; i < event.results.length; i++) {
            pieces.push(event.results[i][0].transcript);
          }
          const combined = pieces.join(' ').trim();
          if (combined) options.onLiveTranscript?.(combined);
        };
        try {
          recognition.start();
          speechRecRef.current = recognition;
        } catch {
          // Audio recording still works even if SpeechRecognition fails
        }
      }
    } catch {
      options.onError?.('Microphone permission denied or unavailable.');
    }
  }, []);

  return {
    recordingKey,
    isRecording: recordingKey !== null,
    startRecording,
    stopRecording,
  };
}

