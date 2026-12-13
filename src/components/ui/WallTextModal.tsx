import { Info, Volume2, VolumeX, X } from 'lucide-react';
import {
  TRANSPARENCY_NOTICE,
  TRANSPARENCY_NOTICE_SIMPLE,
  WALL_TEXT,
} from '../../data/museumData';
import type { AudioGuideState } from '../../hooks/useAudioGuide';

interface WallTextModalProps {
  simpleLanguage: boolean;
  highContrast: boolean;
  audioGuide: AudioGuideState;
  onToggleSimpleLanguage: () => void;
  onClose: () => void;
}

export function WallTextModal({
  simpleLanguage,
  highContrast,
  audioGuide,
  onToggleSimpleLanguage,
  onClose,
}: WallTextModalProps) {
  const title = simpleLanguage ? WALL_TEXT.simpleTitle : WALL_TEXT.title;
  const paragraphs = simpleLanguage
    ? WALL_TEXT.simpleParagraphs
    : WALL_TEXT.standardParagraphs;
  const trackId = `wall-text-${simpleLanguage ? 'simple' : 'std'}`;
  const isPlaying = audioGuide.isSpeaking && audioGuide.activeTrackId === trackId;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#181B20]/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="walltext-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-2xl max-h-[88vh] flex flex-col rounded-2xl border shadow-2xl overflow-hidden ${
          highContrast
            ? 'border-black bg-white text-black'
            : 'border-[#B8965A]/50 bg-[#F7F4EE] text-[#181B20]'
        }`}
      >
        <div
          className={`flex items-center justify-between border-b px-6 py-4 ${
            highContrast ? 'border-black bg-amber-50' : 'border-[#B8965A]/30 bg-[#EDE7DC]/70'
          }`}
        >
          <div>
            <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#8A6D38]">
              Zentraler Wandtext (Wand 2)
            </div>
            <h2
              id="walltext-title"
              className="mt-1 font-serif-museum text-2xl sm:text-3xl font-semibold leading-tight"
            >
              {title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Wandtext schließen"
            className="rounded-xl border border-[#B8965A]/35 p-2 hover:bg-black/5 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto museum-scroll p-6 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={!audioGuide.isSupported}
              onClick={() => audioGuide.speak(trackId, `${title}. ${paragraphs.join(' ')}`)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold cursor-pointer disabled:opacity-50 ${
                isPlaying
                  ? 'border-[#B8965A] bg-[#181B20] text-[#F7F4EE]'
                  : 'border-[#B8965A]/45 bg-[#EDE7DC] text-[#181B20] hover:bg-[#E2DACB]'
              }`}
            >
              {isPlaying ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              <span>{isPlaying ? 'Audio-Guide stoppen' : 'Wandtext vorlesen'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleSimpleLanguage}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                simpleLanguage
                  ? 'border-[#181B20] bg-[#4A5D6A] text-[#F7F4EE]'
                  : 'border-[#4A5D6A]/40 bg-white text-[#181B20] hover:bg-[#EDE7DC]'
              }`}
            >
              <span>{simpleLanguage ? 'Standardfassung anzeigen' : 'Zur Einfachen Sprache wechseln'}</span>
            </button>
          </div>

          <div className="space-y-4 text-sm sm:text-base leading-relaxed">
            {paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>

          <div
            className={`rounded-xl border p-4 text-xs sm:text-sm leading-relaxed ${
              highContrast
                ? 'border-black bg-amber-100 text-black'
                : 'border-[#B8965A]/40 bg-[#EDE7DC]/75 text-[#181B20]'
            }`}
          >
            <div className="flex items-center gap-1.5 font-semibold text-[#8A6D38]">
              <Info className="h-4 w-4 shrink-0" />
              <span>Transparenz-Hinweis: Didaktische Rekonstruktion</span>
            </div>
            <p className="mt-1">
              {simpleLanguage ? TRANSPARENCY_NOTICE_SIMPLE : TRANSPARENCY_NOTICE}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
