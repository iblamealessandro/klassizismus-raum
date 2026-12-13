import { ArrowRight, Hand, Volume2, VolumeX, X } from 'lucide-react';
import type { AudioGuideState } from '../../hooks/useAudioGuide';
import type { MaterialSample, StationId } from '../../types/museum';

interface MaterialSampleToastProps {
  sample: MaterialSample;
  highContrast: boolean;
  audioGuide: AudioGuideState;
  onClose: () => void;
  onJumpToStation: (id: StationId) => void;
}

export function MaterialSampleToast({
  sample,
  highContrast,
  audioGuide,
  onClose,
  onJumpToStation,
}: MaterialSampleToastProps) {
  const trackId = `sample-${sample.id}`;
  const isPlaying = audioGuide.isSpeaking && audioGuide.activeTrackId === trackId;

  return (
    <div
      role="region"
      aria-label={`Materialprobe ${sample.title}`}
      className={`fixed left-3 bottom-24 z-40 w-[calc(100vw-1.5rem)] sm:w-96 rounded-2xl border p-4 shadow-2xl backdrop-blur-md ${
        highContrast
          ? 'border-black bg-white text-black'
          : 'border-[#B8965A]/55 bg-[#F7F4EE]/96 text-[#181B20]'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-black/15"
            style={{ backgroundColor: sample.colorHex }}
          >
            <Hand className="h-3.5 w-3.5 text-[#8A6D38]" />
          </span>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#8A6D38]">
              Materialprobe zum Ertasten
            </div>
            <h3 className="font-serif-museum text-lg font-semibold leading-tight">
              {sample.title}
            </h3>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Materialprobe schließen"
          className="rounded-lg p-1 hover:bg-black/10 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <p className="mt-1 text-xs font-medium text-[#4A5D6A]">{sample.subtitle}</p>
      <p className="mt-2.5 text-sm leading-relaxed">{sample.hapticDescription}</p>
      <p className="mt-2 text-xs leading-relaxed text-[#4A5D6A]">{sample.originAndCraft}</p>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#B8965A]/25">
        <button
          type="button"
          disabled={!audioGuide.isSupported}
          onClick={() =>
            audioGuide.speak(
              trackId,
              `${sample.title}. ${sample.hapticDescription} ${sample.originAndCraft}`
            )
          }
          className="inline-flex items-center gap-1 rounded-lg border border-[#B8965A]/45 px-2.5 py-1 text-xs font-semibold hover:bg-[#EDE7DC] cursor-pointer disabled:opacity-50"
        >
          {isPlaying ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
          <span>{isPlaying ? 'Stopp' : 'Vorlesen'}</span>
        </button>

        <button
          type="button"
          onClick={() => onJumpToStation(sample.relatedStationId)}
          className="inline-flex items-center gap-1 rounded-lg bg-[#181B20] px-2.5 py-1 text-xs font-semibold text-[#F7F4EE] hover:bg-[#2E343E] cursor-pointer"
        >
          <span>{sample.relatedStationLabel}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
