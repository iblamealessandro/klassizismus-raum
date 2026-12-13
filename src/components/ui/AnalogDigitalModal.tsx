import { ArrowRight, Box, ExternalLink, Layers, QrCode, X } from 'lucide-react';
import { ANALOG_DIGITAL_ITEMS, MODEL_CREDITS } from '../../data/museumData';

interface AnalogDigitalModalProps {
  highContrast: boolean;
  onClose: () => void;
  onJumpToMaterialStation: () => void;
}

export function AnalogDigitalModal({
  highContrast,
  onClose,
  onJumpToMaterialStation,
}: AnalogDigitalModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#181B20]/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="analog-digital-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-3xl max-h-[88vh] flex flex-col rounded-2xl border shadow-2xl overflow-hidden select-text ${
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
          <div className="flex items-center gap-2.5">
            <QrCode className="h-5 w-5 text-[#8A6D38]" />
            <div>
              <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#8A6D38]">
                Vermittlungskonzept & Quellen
              </div>
              <h2
                id="analog-digital-title"
                className="font-serif-museum text-2xl sm:text-3xl font-semibold"
              >
                Analog & Digital im Klassizismus-Salon
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Analog & Digital schließen"
            className="rounded-xl border border-[#B8965A]/35 p-2 hover:bg-black/5 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto museum-scroll p-6 space-y-4">
          <p className="text-sm sm:text-base leading-relaxed text-[#4A5D6A]">
            Ein moderner Ausstellungsraum verbindet haptisches Entdecken vor Ort mit klaren digitalen Werkzeugen. So funktioniert das Zusammenspiel in unserem Salon:
          </p>

          <div className="space-y-3">
            {ANALOG_DIGITAL_ITEMS.map((item) => (
              <div
                key={item.id}
                className="grid grid-cols-1 md:grid-cols-2 gap-3 rounded-xl border border-[#B8965A]/35 bg-white/85 p-4"
              >
                <div className="rounded-lg bg-[#EDE7DC]/60 p-3">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#8A6D38]">
                    Analog vor Ort
                  </div>
                  <h3 className="mt-1 font-semibold text-sm sm:text-base">{item.analogTitle}</h3>
                  <p className="mt-1 text-xs sm:text-sm leading-relaxed text-[#4A5D6A]">
                    {item.analogDetail}
                  </p>
                </div>

                <div className="rounded-lg bg-[#4A5D6A]/10 p-3">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#4A5D6A]">
                    Digitaler Zugang
                  </div>
                  <h3 className="mt-1 font-semibold text-sm sm:text-base">{item.digitalTitle}</h3>
                  <p className="mt-1 text-xs sm:text-sm leading-relaxed text-[#4A5D6A]">
                    {item.digitalDetail}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-[#B8965A]/35 bg-white/80 p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#8A6D38]">
              <Box className="h-4 w-4" />
              <span>3D-Scans & Digitale Sammlungsquellen (CC0 & CC BY)</span>
            </div>
            <ul className="space-y-1.5 text-xs leading-relaxed text-[#4A5D6A]">
              {MODEL_CREDITS.map((credit) => (
                <li key={credit.title} className="flex flex-wrap items-baseline justify-between gap-2">
                  <span>
                    <strong className="text-[#181B20]">{credit.title}</strong> ({credit.author},{' '}
                    {credit.license})
                  </span>
                  <a
                    href={credit.source}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[#4A5D6A] underline underline-offset-2 hover:text-[#181B20]"
                  >
                    <span>Quelle</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#B8965A]/45 bg-[#EDE7DC]/80 p-4">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-medium">
              <Layers className="h-4 w-4 text-[#8A6D38]" />
              <span>Entdecke die 4 Materialproben und die QR-Tafel direkt an Wand 3!</span>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onJumpToMaterialStation();
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#181B20] px-4 py-2 text-xs sm:text-sm font-semibold text-[#F7F4EE] hover:bg-[#2C323B] cursor-pointer"
            >
              <span>Zur Materialstation im 3D-Raum</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
