import { Info, X } from 'lucide-react';
import { TRANSPARENCY_NOTICE, WALL_TEXT } from '../../data/museumData';

interface WallTextModalProps {
  highContrast: boolean;
  onClose: () => void;
}

export function WallTextModal({ highContrast, onClose }: WallTextModalProps) {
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
        className={`w-full max-w-2xl max-h-[88vh] flex flex-col rounded-2xl border shadow-2xl overflow-hidden select-text ${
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
              {WALL_TEXT.title}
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
          <div className="space-y-4 text-sm sm:text-base leading-relaxed">
            {WALL_TEXT.paragraphs.map((p, idx) => (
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
            <p className="mt-1">{TRANSPARENCY_NOTICE}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
