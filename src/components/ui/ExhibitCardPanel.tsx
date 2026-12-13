import { useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Info,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  EXHIBIT_STATIONS,
  MATERIAL_SAMPLES,
  TRANSPARENCY_NOTICE,
  TRANSPARENCY_NOTICE_SIMPLE,
} from '../../data/museumData';
import type { AudioGuideState } from '../../hooks/useAudioGuide';
import type { ExhibitStation, MaterialSampleId, StationId } from '../../types/museum';
import { getPreviewDataUrl } from '../../utils/proceduralTextures';

interface ExhibitCardPanelProps {
  station: ExhibitStation;
  simpleLanguage: boolean;
  highContrast: boolean;
  audioGuide: AudioGuideState;
  onToggleSimpleLanguage: () => void;
  onClose: () => void;
  onSelectStation: (id: StationId) => void;
  onSelectMaterialSample: (id: MaterialSampleId) => void;
}

export function ExhibitCardPanel({
  station,
  simpleLanguage,
  highContrast,
  audioGuide,
  onToggleSimpleLanguage,
  onClose,
  onSelectStation,
  onSelectMaterialSample,
}: ExhibitCardPanelProps) {
  const previewSrc = useMemo(() => {
    if (station.imageUrl) return station.imageUrl;
    return getPreviewDataUrl(station.fallbackKey);
  }, [station.fallbackKey, station.imageUrl]);

  const currentIdx = EXHIBIT_STATIONS.findIndex((s) => s.id === station.id);
  const prevStation =
    EXHIBIT_STATIONS[(currentIdx - 1 + EXHIBIT_STATIONS.length) % EXHIBIT_STATIONS.length];
  const nextStation = EXHIBIT_STATIONS[(currentIdx + 1) % EXHIBIT_STATIONS.length];

  const trackId = `station-${station.id}-${simpleLanguage ? 'simple' : 'std'}`;
  const isPlayingThis = audioGuide.isSpeaking && audioGuide.activeTrackId === trackId;

  const speechText = [
    `Station ${station.number}.`,
    station.titleAndArtist,
    `Datierung und Herkunft: ${station.dateAndOrigin}.`,
    `Material und Technik: ${station.materialAndTechnique}.`,
    `Aufbewahrungsort: ${station.currentLocation}.`,
    simpleLanguage ? station.simpleExplanation : station.explanation,
  ].join(' ');

  return (
    <aside
      aria-label={`Objektkarte Station ${station.number}`}
      className={`fixed top-20 sm:top-16 bottom-28 sm:bottom-24 right-3 z-40 w-[calc(100vw-1.5rem)] sm:w-[400px] flex flex-col rounded-2xl border shadow-2xl backdrop-blur-md overflow-hidden ${
        highContrast
          ? 'border-black bg-white text-black'
          : 'border-[#B8965A]/45 bg-[#F7F4EE]/96 text-[#181B20]'
      }`}
    >
      {/* Header */}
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

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto museum-scroll p-4 space-y-4">
        {/* Preview Image */}
        <div
          className={`overflow-hidden rounded-xl border ${
            highContrast ? 'border-black' : 'border-[#B8965A]/35 bg-[#EAE4D8]'
          }`}
        >
          <img
            src={previewSrc}
            alt={station.titleAndArtist}
            className="h-44 w-full object-contain bg-[#EAE4D8]"
            onError={(e) => {
              const fallback = getPreviewDataUrl(station.fallbackKey);
              if (fallback && e.currentTarget.src !== fallback) {
                e.currentTarget.src = fallback;
              }
            }}
          />
        </div>

        {/* Audio-Guide & Einfache Sprache Bar */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!audioGuide.isSupported}
            onClick={() => audioGuide.speak(trackId, speechText)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
              isPlayingThis
                ? 'border-[#B8965A] bg-[#181B20] text-[#F7F4EE]'
                : highContrast
                  ? 'border-black bg-white text-black hover:bg-amber-100'
                  : 'border-[#B8965A]/50 bg-[#EDE7DC] text-[#181B20] hover:bg-[#E2DACB]'
            }`}
          >
            {isPlayingThis ? (
              <>
                <VolumeX className="h-3.5 w-3.5 text-[#F2B857]" />
                <span>Audio-Guide stoppen</span>
              </>
            ) : (
              <>
                <Volume2 className="h-3.5 w-3.5 text-[#8A6D38]" />
                <span>Audio-Guide vorlesen</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleSimpleLanguage}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              simpleLanguage
                ? 'border-[#181B20] bg-[#4A5D6A] text-[#F7F4EE]'
                : highContrast
                  ? 'border-black bg-white text-black hover:bg-amber-100'
                  : 'border-[#4A5D6A]/40 bg-white/80 text-[#181B20] hover:bg-[#EDE7DC]'
            }`}
          >
            <span>{simpleLanguage ? 'Standardtext zeigen' : 'Einfache Sprache'}</span>
          </button>
        </div>

        {!audioGuide.isSupported && (
          <p className="text-xs text-[#4A5D6A]">
            Hinweis: Dieser Browser unterstützt keine automatische Sprachausgabe.
          </p>
        )}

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
            <p className="mt-1">
              {simpleLanguage ? TRANSPARENCY_NOTICE_SIMPLE : TRANSPARENCY_NOTICE}
            </p>
          </div>
        )}

        {/* Mandatory 6-Point Structure in Exact Order */}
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
              5. Erklärung & Seh-Einladung {simpleLanguage ? '(Einfache Sprache)' : ''}
            </div>
            <p className="mt-1.5 leading-relaxed">
              {simpleLanguage ? station.simpleExplanation : station.explanation}
            </p>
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

        {/* Quick Material Samples access on Station 7 */}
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

      {/* Footer Prev/Next */}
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
          <span>Station {prevStation.number}</span>
        </button>

        <span className="text-xs font-medium text-[#4A5D6A]">
          {station.number} von {EXHIBIT_STATIONS.length}
        </span>

        <button
          type="button"
          onClick={() => onSelectStation(nextStation.id)}
          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold hover:bg-black/5 cursor-pointer"
        >
          <span>Station {nextStation.number}</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </aside>
  );
}
