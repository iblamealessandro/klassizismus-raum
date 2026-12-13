import { useCallback, useEffect, useState } from 'react';

export interface AudioGuideState {
  isSupported: boolean;
  isSpeaking: boolean;
  activeTrackId: string | null;
  speak: (trackId: string, text: string) => void;
  stop: () => void;
}

export function useAudioGuide(): AudioGuideState {
  const isSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined';

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeTrackId, setActiveTrackId] = useState<string | null>(null);

  const stop = useCallback(() => {
    if (!isSupported) return;
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
    setActiveTrackId(null);
  }, [isSupported]);

  const speak = useCallback(
    (trackId: string, text: string) => {
      if (!isSupported) return;
      if (isSpeaking && activeTrackId === trackId) {
        stop();
        return;
      }

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'de-DE';
      utterance.rate = 0.96;
      utterance.pitch = 1.0;

      const voices = window.speechSynthesis.getVoices();
      const deVoice = voices.find((v) => v.lang.toLowerCase().startsWith('de'));
      if (deVoice) {
        utterance.voice = deVoice;
      }

      utterance.onend = () => {
        setIsSpeaking(false);
        setActiveTrackId(null);
      };
      utterance.onerror = () => {
        setIsSpeaking(false);
        setActiveTrackId(null);
      };

      setActiveTrackId(trackId);
      setIsSpeaking(true);
      window.speechSynthesis.speak(utterance);
    },
    [activeTrackId, isSpeaking, isSupported, stop]
  );

  useEffect(() => {
    return () => {
      if (isSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isSupported]);

  return { isSupported, isSpeaking, activeTrackId, speak, stop };
}
