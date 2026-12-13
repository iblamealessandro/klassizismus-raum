import { Pause, Play, RotateCcw, SkipForward } from 'lucide-react';
import { EXHIBIT_STATIONS, ROOM_ZONE_PRESETS } from '../../data/museumData';
import type { RoomZoneId, StationId } from '../../types/museum';

interface BottomStationBarProps {
  activeZone: RoomZoneId | null;
  activeStationId: StationId | null;
  isTourRunning: boolean;
  highContrast: boolean;
  hasRightPanel?: boolean;
  onSelectZone: (zone: RoomZoneId) => void;
  onSelectStation: (id: StationId) => void;
  onToggleTour: () => void;
  onNextTourStep: () => void;
}

const ZONE_ORDER: RoomZoneId[] = [
  'overview',
  'wall1',
  'wall2',
  'wall3',
  'center',
  'ceiling',
];

export function BottomStationBar({
  activeZone,
  activeStationId,
  isTourRunning,
  highContrast,
  hasRightPanel = false,
  onSelectZone,
  onSelectStation,
  onToggleTour,
  onNextTourStep,
}: BottomStationBarProps) {
  const pillBase = highContrast
    ? 'border-black bg-white text-black hover:bg-amber-100'
    : 'border-[#B8965A]/40 bg-[#F7F4EE]/92 text-[#181B20] hover:bg-[#EDE7DC]';

  const pillActive = highContrast
    ? 'border-black bg-black text-white'
    : 'border-[#B8965A] bg-[#181B20] text-[#F7F4EE]';

  return (
    <nav
      aria-label="Raumbereiche und Ausstellungsstationen"
      className={`fixed bottom-3 left-3 z-30 flex flex-col items-center gap-2 pointer-events-none transition-all ${
        hasRightPanel ? 'right-3 sm:right-[360px]' : 'right-3'
      }`}
    >
      {/* Quick Station Number Strip (1 to 9) */}
      <div
        className={`flex flex-wrap items-center justify-center gap-1 rounded-2xl border px-2.5 py-1.5 shadow-lg pointer-events-auto ${
          highContrast
            ? 'border-black bg-white text-black'
            : 'border-[#B8965A]/45 bg-[#F7F4EE] text-[#181B20]'
        }`}
      >
        <span className="px-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#8A6D38]">
          Stationen:
        </span>
        {EXHIBIT_STATIONS.map((station) => {
          const isCurrent = activeStationId === station.id;
          return (
            <button
              key={station.id}
              type="button"
              onClick={() => onSelectStation(station.id)}
              title={`Station ${station.number}: ${station.shortTitle}`}
              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-semibold cursor-pointer ${
                isCurrent ? pillActive : pillBase
              }`}
            >
              <span>{station.number}</span>
              <span className={hasRightPanel ? 'hidden xl:inline' : 'hidden lg:inline'}>
                {station.shortTitle}
              </span>
            </button>
          );
        })}
      </div>

      {/* Zones & Guided Tour Controls */}
      <div className="flex flex-wrap items-center justify-center gap-1.5 pointer-events-auto">
        {ZONE_ORDER.map((zoneId) => {
          const preset = ROOM_ZONE_PRESETS[zoneId];
          const isCurrent = activeZone === zoneId && !activeStationId;
          return (
            <button
              key={zoneId}
              type="button"
              onClick={() => onSelectZone(zoneId)}
              className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-semibold shadow-md backdrop-blur-md transition-colors cursor-pointer ${
                isCurrent ? pillActive : pillBase
              }`}
            >
              {zoneId === 'overview' && <RotateCcw className="h-3.5 w-3.5" />}
              <span>{preset.label}</span>
            </button>
          );
        })}

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onToggleTour}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold shadow-md backdrop-blur-md transition-colors cursor-pointer ${
              isTourRunning
                ? pillActive
                : highContrast
                  ? 'border-black bg-amber-200 text-black hover:bg-amber-300'
                  : 'border-[#B8965A] bg-[#B8965A] text-[#181B20] hover:bg-[#C9A86D]'
            }`}
          >
            {isTourRunning ? (
              <>
                <Pause className="h-3.5 w-3.5" />
                <span>Rundgang pausieren</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" />
                <span>Geführter Rundgang</span>
              </>
            )}
          </button>

          {isTourRunning && (
            <button
              type="button"
              onClick={onNextTourStep}
              title="Nächster Programmpunkt im Rundgang"
              className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-semibold shadow-md backdrop-blur-md cursor-pointer ${pillBase}`}
            >
              <SkipForward className="h-3.5 w-3.5" />
              <span>Weiter</span>
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}
