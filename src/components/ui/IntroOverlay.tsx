import { Compass, Info, Play, Sparkles } from 'lucide-react';
import {
  EXHIBITION_SUBTITLE,
  EXHIBITION_TITLE,
  TRANSPARENCY_NOTICE,
  TRANSPARENCY_NOTICE_SIMPLE,
} from '../../data/museumData';

interface IntroOverlayProps {
  simpleLanguage: boolean;
  highContrast: boolean;
  onEnterSalon: () => void;
  onStartTour: () => void;
}

export function IntroOverlay({
  simpleLanguage,
  highContrast,
  onEnterSalon,
  onStartTour,
}: IntroOverlayProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#181B20]/45 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="intro-title"
    >
      <div
        className={`w-full max-w-2xl rounded-2xl border shadow-2xl p-6 sm:p-8 transition-colors ${
          highContrast
            ? 'border-black bg-white text-black'
            : 'border-[#B8965A]/45 bg-[#F7F4EE]/95 text-[#181B20]'
        }`}
      >
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#8A6D38]">
          <Sparkles className="h-4 w-4 text-[#B8965A]" />
          <span>Virtuelles Kunst-Schulprojekt | 9 Stationen</span>
        </div>

        <h1
          id="intro-title"
          className={`mt-3 font-serif-museum font-semibold leading-tight ${
            highContrast ? 'text-3xl sm:text-4xl' : 'text-3xl sm:text-4xl'
          }`}
        >
          {EXHIBITION_TITLE}
        </h1>

        <p
          className={`mt-2.5 leading-relaxed ${
            highContrast ? 'text-base text-black' : 'text-sm sm:text-base text-[#4A5D6A]'
          }`}
        >
          {EXHIBITION_SUBTITLE}
        </p>

        {/* Mandatory Transparency Notice */}
        <div
          className={`mt-5 rounded-xl border p-4 ${
            highContrast
              ? 'border-black bg-amber-50 text-black'
              : 'border-[#B8965A]/40 bg-[#EDE7DC]/80 text-[#181B20]'
          }`}
        >
          <div className="flex items-center gap-2 font-semibold text-sm">
            <Info className="h-4 w-4 shrink-0 text-[#8A6D38]" />
            <span>Hinweis: Didaktische Rekonstruktion</span>
          </div>
          <p className="mt-1.5 text-xs sm:text-sm leading-relaxed">
            {simpleLanguage ? TRANSPARENCY_NOTICE_SIMPLE : TRANSPARENCY_NOTICE}
          </p>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={onEnterSalon}
            className={`flex-1 inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm sm:text-base font-semibold transition-all cursor-pointer ${
              highContrast
                ? 'bg-black text-white hover:bg-neutral-800'
                : 'bg-[#181B20] text-[#F7F4EE] hover:bg-[#2B313A] shadow-md'
            }`}
          >
            <Compass className="h-4 w-4 text-[#B8965A]" />
            <span>Salon betreten</span>
          </button>

          <button
            type="button"
            onClick={onStartTour}
            className={`flex-1 inline-flex items-center justify-center gap-2 rounded-xl border px-5 py-3 text-sm sm:text-base font-semibold transition-all cursor-pointer ${
              highContrast
                ? 'border-black bg-white text-black hover:bg-amber-100'
                : 'border-[#B8965A] bg-[#F7F4EE] text-[#181B20] hover:bg-[#EDE7DC]'
            }`}
          >
            <Play className="h-4 w-4 text-[#8A6D38]" />
            <span>Geführten Rundgang starten</span>
          </button>
        </div>

        <p
          className={`mt-4 text-xs text-center ${
            highContrast ? 'text-black' : 'text-[#4A5D6A]'
          }`}
        >
          Steuerung im Raum: Maus zum Umschauen, Mausrad zum Zoomen, WASD zum Bewegen, Pfeiltasten für Stationen.
        </p>
      </div>
    </div>
  );
}
