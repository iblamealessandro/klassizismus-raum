import { useLayoutEffect, useMemo, useRef } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, Info, X } from 'lucide-react';
import {
  EXHIBIT_STATIONS,
  MATERIAL_SAMPLES,
  TRANSPARENCY_NOTICE,
} from '../../data/museumData';
import type { ExhibitStation, MaterialSampleId, StationId } from '../../types/museum';
import { getPreviewDataUrl } from '../../utils/proceduralTextures';

interface ExhibitCardPanelProps {
  station: ExhibitStation;
  highContrast: boolean;
  onClose: () => void;
  onSelectStation: (id: StationId) => void;
  onSelectMaterialSample: (id: MaterialSampleId) => void;
}

export function ExhibitCardPanel({
  station,
  highContrast,
  onClose,
  onSelectStation,
  onSelectMaterialSample,
}: ExhibitCardPanelProps) {
  const scrollBodyRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (scrollBodyRef.current) {
      scrollBodyRef.current.scrollTop = 0;
    }
  }, [station.id]);

  const previewSrc = useMemo(() => {
    if (station.imageUrl) return station.imageUrl;
    return getPreviewDataUrl(station.fallbackKey);
  }, [station.fallbackKey, station.imageUrl]);

  const currentIdx = EXHIBIT_STATIONS.findIndex((s) => s.id === station.id);
  const prevStation =
    EXHIBIT_STATIONS[(currentIdx - 1 + EXHIBIT_STATIONS.length) % EXHIBIT_STATIONS.length];
  const nextStation = EXHIBIT_STATIONS[(currentIdx + 1) % EXHIBIT_STATIONS.length];

  return (
    <aside
      aria-label={`Objektkarte Station ${station.number}`}
      className={`fixed top-20 sm:top-16 bottom-28 sm:bottom-28 right-3 z-40 w-[calc(100vw-1.5rem)] sm:w-[340px] flex flex-col rounded-2xl border shadow-2xl backdrop-blur-md overflow-hidden select-text ${
        highContrast
          ? 'border-black bg-white text-black'
          : 'border-[#B8965A]/45 bg-[#F7F4EE]/96 text-[#181B20]'
      }`}
    >
      <div
        className={`flex items-center justify-between gap-2 border-b px-4 py-3 ${
          highContrast ? 'border-black bg-amber-50' : 'border-[#B8965A]/30 bg-[#EDE7DC]/70'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
              highContrast ? 'bg-black text-white' : 'bg-[#181B20] text-[#F7F4EE]'
            }`}
          >
            {station.number}
          </span>
          <div className="min-w-0">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8A6D38] truncate">
              {station.zoneLabel}
            </div>
            <div className="font-serif-museum text-lg font-semibold leading-tight truncate">
              {station.shortTitle}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Objektkarte schließen"
          className={`rounded-lg border p-1.5 cursor-pointer ${
            highContrast
              ? 'border-black bg-white text-black hover:bg-neutral-200'
              : 'border-[#B8965A]/30 bg-[#F7F4EE] text-[#181B20] hover:bg-[#EDE7DC]'
          }`}
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div ref={scrollBodyRef} className="flex-1 overflow-y-auto museum-scroll p-4 space-y-4">
        <div
          className={`overflow-hidden rounded-xl border ${
            highContrast ? 'border-black' : 'border-[#B8965A]/35 bg-[#EAE4D8]'
          }`}
        >
          <img
            src={previewSrc}
            alt={station.titleAndArtist}
            className="h-48 w-full object-contain bg-[#EAE4D8]"
            onError={(e) => {
              const fallback = getPreviewDataUrl(station.fallbackKey);
              if (fallback && e.currentTarget.src !== fallback) {
                e.currentTarget.src = fallback;
              }
            }}
          />
        </div>

        {station.isReconstruction && (
          <div
            className={`rounded-xl border p-3 text-xs leading-relaxed ${
              highContrast
                ? 'border-black bg-amber-100 text-black'
                : 'border-[#B8965A] bg-[#EDE7DC] text-[#181B20]'
            }`}
          >
            <div className="flex items-center gap-1.5 font-semibold text-[#8A6D38]">
              <Info className="h-4 w-4 shrink-0" />
              <span>Transparenz-Hinweis: Didaktische Rekonstruktion</span>
            </div>
            <p className="mt-1">{TRANSPARENCY_NOTICE}</p>
          </div>
        )}

        <ol className="space-y-3 text-sm">
          <li className="rounded-xl border border-[#B8965A]/25 bg-white/65 p-3">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#8A6D38]">
              1. Titel und Künstler / Hersteller
            </div>
            <div className="mt-1 font-serif-museum text-lg font-semibold leading-snug">
              {station.titleAndArtist}
            </div>
          </li>

          <li className="grid grid-cols-1 gap-2 rounded-xl border border-[#B8965A]/25 bg-white/65 p-3">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#8A6D38]">
                2. Datierung und Herkunftsort
              </div>
              <div className="mt-0.5 font-medium">{station.dateAndOrigin}</div>
            </div>
            <div className="border-t border-[#B8965A]/20 pt-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#8A6D38]">
                3. Material und Technik
              </div>
              <div className="mt-0.5 font-medium">{station.materialAndTechnique}</div>
            </div>
            <div className="border-t border-[#B8965A]/20 pt-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#8A6D38]">
                4. Heutiger Aufbewahrungsort
              </div>
              <div className="mt-0.5 font-medium">{station.currentLocation}</div>
            </div>
          </li>

          <li className="rounded-xl border border-[#B8965A]/25 bg-white/75 p-3.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#8A6D38]">
              5. Erklärung & Seh-Einladung
            </div>
            <p className="mt-1.5 leading-relaxed">{station.explanation}</p>
          </li>

          <li className="rounded-xl border border-[#B8965A]/25 bg-white/65 p-3">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#8A6D38]">
              6. Quelle / Museumsdatensatz
            </div>
            <a
              href={station.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex items-center gap-1.5 font-semibold text-[#4A5D6A] underline underline-offset-2 hover:text-[#181B20]"
            >
              <span>{station.sourceLabel}</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0" />
            </a>
          </li>
        </ol>

        {station.id === 'wedgwood-portland' && (
          <div className="rounded-xl border border-[#B8965A]/40 bg-[#EDE7DC]/80 p-3">
            <div className="text-xs font-bold uppercase tracking-wider text-[#8A6D38]">
              Tast- und Materialstation vor Ort
            </div>
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              {MATERIAL_SAMPLES.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => onSelectMaterialSample(sample.id)}
                  className="flex items-center gap-2 rounded-lg border border-[#B8965A]/35 bg-white/90 px-2.5 py-1.5 text-left text-xs font-medium hover:bg-[#F7F4EE] cursor-pointer"
                >
                  <span
                    className="h-3 w-3 shrink-0 rounded-full border border-black/20"
                    style={{ backgroundColor: sample.colorHex }}
                  />
                  <span className="truncate">{sample.title.split(' (')[0]}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div
        className={`flex items-center justify-between border-t px-4 py-2.5 ${
          highContrast ? 'border-black bg-amber-50' : 'border-[#B8965A]/30 bg-[#EDE7DC]/70'
        }`}
      >
        <button
          type="button"
          onClick={() => onSelectStation(prevStation.id)}
          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold hover:bg-black/5 cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Zurück (Station {prevStation.number})</span>
        </button>

        <span className="text-xs font-medium text-[#4A5D6A]">
          {station.number} von {EXHIBIT_STATIONS.length}
        </span>

        <button
          type="button"
          onClick={() => onSelectStation(nextStation.id)}
          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold hover:bg-black/5 cursor-pointer"
        >
          <span>Weiter (Station {nextStation.number})</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </aside>
  );
}
