import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Contrast,
  Eye,
  EyeOff,
  Flame,
  Laptop,
  Map,
  Monitor,
  QrCode,
  Sun,
} from 'lucide-react';
import type { GraphicsQuality, LightingMode } from '../../types/museum';

interface TopBarProps {
  collapsed: boolean;
  lightingMode: LightingMode;
  graphicsQuality: GraphicsQuality;
  highContrast: boolean;
  showMarkers: boolean;
  onToggleCollapse: () => void;
  onOpenWallText: () => void;
  onOpenFloorPlan: () => void;
  onOpenAnalogDigital: () => void;
  onToggleLighting: () => void;
  onSelectGraphicsQuality: (quality: GraphicsQuality) => void;
  onToggleMarkers: () => void;
  onToggleHighContrast: () => void;
}

export function TopBar({
  collapsed,
  lightingMode,
  graphicsQuality,
  highContrast,
  showMarkers,
  onToggleCollapse,
  onOpenWallText,
  onOpenFloorPlan,
  onOpenAnalogDigital,
  onToggleLighting,
  onSelectGraphicsQuality,
  onToggleMarkers,
  onToggleHighContrast,
}: TopBarProps) {
  const baseBtn = highContrast
    ? 'border-black bg-white text-black hover:bg-amber-100'
    : 'border-[#B8965A]/45 bg-[#F7F4EE]/92 text-[#181B20] hover:bg-[#EDE7DC]';

  const activeBtn = highContrast
    ? 'border-black bg-black text-white'
    : 'border-[#B8965A] bg-[#181B20] text-[#F7F4EE]';

  if (collapsed) {
    return (
      <div className="fixed top-3 right-3 z-30">
        <button
          type="button"
          onClick={onToggleCollapse}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold shadow-lg backdrop-blur-md cursor-pointer ${baseBtn}`}
        >
          <ChevronDown className="h-4 w-4" />
          <span>Menü einblenden</span>
        </button>
      </div>
    );
  }

  return (
    <header className="fixed top-3 left-3 right-3 z-30 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
      <div className="flex flex-wrap items-center gap-2 pointer-events-auto">
        <div
          className={`hidden md:flex items-center gap-2 rounded-xl border px-3.5 py-2 shadow-md backdrop-blur-md ${
            highContrast
              ? 'border-black bg-white text-black'
              : 'border-[#B8965A]/40 bg-[#F7F4EE]/92 text-[#181B20]'
          }`}
        >
          <span className="h-2.5 w-2.5 rounded-full bg-[#B8965A]" />
          <span className="font-serif-museum text-base font-semibold tracking-wide">
            Salon des Klassizismus um 1790
          </span>
        </div>

        <button
          type="button"
          onClick={onOpenWallText}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs sm:text-sm font-semibold shadow-md backdrop-blur-md transition-colors cursor-pointer ${baseBtn}`}
        >
          <BookOpen className="h-4 w-4 text-[#8A6D38]" />
          <span>Wandtext</span>
        </button>

        <button
          type="button"
          onClick={onOpenFloorPlan}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs sm:text-sm font-semibold shadow-md backdrop-blur-md transition-colors cursor-pointer ${baseBtn}`}
        >
          <Map className="h-4 w-4 text-[#8A6D38]" />
          <span>Raumgrundriss</span>
        </button>

        <button
          type="button"
          onClick={onOpenAnalogDigital}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs sm:text-sm font-semibold shadow-md backdrop-blur-md transition-colors cursor-pointer ${baseBtn}`}
        >
          <QrCode className="h-4 w-4 text-[#8A6D38]" />
          <span>Analog & Digital</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2 pointer-events-auto">
        <button
          type="button"
          onClick={onToggleLighting}
          title="Zwischen Tageslicht und Abendlichem Salon wechseln"
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs sm:text-sm font-semibold shadow-md backdrop-blur-md transition-colors cursor-pointer ${
            lightingMode === 'candlelight' ? activeBtn : baseBtn
          }`}
        >
          {lightingMode === 'daylight' ? (
            <>
              <Sun className="h-4 w-4 text-[#B8965A]" />
              <span>Tageslicht</span>
            </>
          ) : (
            <>
              <Flame className="h-4 w-4 text-[#F2B857]" />
              <span>Abendlicher Salon</span>
            </>
          )}
        </button>

        <div
          role="group"
          aria-label="Grafikmodus"
          className={`inline-flex items-center rounded-xl border p-0.5 shadow-md backdrop-blur-md ${
            highContrast
              ? 'border-black bg-white text-black'
              : 'border-[#B8965A]/45 bg-[#F7F4EE]/92 text-[#181B20]'
          }`}
        >
          <button
            type="button"
            onClick={() => onSelectGraphicsQuality('high')}
            aria-pressed={graphicsQuality === 'high'}
            title="Volle Museums-Optik mit Umgebungsverdeckung und Lichtstrahlen"
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              graphicsQuality === 'high'
                ? highContrast
                  ? 'bg-black text-white'
                  : 'bg-[#181B20] text-[#F7F4EE] shadow-sm'
                : highContrast
                  ? 'bg-white text-black hover:bg-amber-100'
                  : 'text-[#252930] hover:bg-[#EDE7DC]'
            }`}
          >
            <Monitor
              className={`h-3.5 w-3.5 ${
                graphicsQuality === 'high'
                  ? highContrast
                    ? 'text-white'
                    : 'text-[#D9BC7A]'
                  : 'text-[#8A6D38]'
              }`}
            />
            <span>Hoch</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectGraphicsQuality('laptop')}
            aria-pressed={graphicsQuality === 'laptop'}
            title="Maximaler GPU-Sparmodus für Laptops, ältere MacBooks und Schul-PCs"
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              graphicsQuality === 'laptop'
                ? highContrast
                  ? 'bg-black text-white'
                  : 'bg-[#181B20] text-[#F7F4EE] shadow-sm'
                : highContrast
                  ? 'bg-white text-black hover:bg-amber-100'
                  : 'text-[#252930] hover:bg-[#EDE7DC]'
            }`}
          >
            <Laptop
              className={`h-3.5 w-3.5 ${
                graphicsQuality === 'laptop'
                  ? highContrast
                    ? 'text-white'
                    : 'text-[#F2B857]'
                  : 'text-[#8A6D38]'
              }`}
            />
            <span>Laptop</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onToggleMarkers}
          aria-pressed={showMarkers}
          title="Stationsmarker im 3D-Raum ein- oder ausblenden"
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs sm:text-sm font-semibold shadow-md backdrop-blur-md transition-colors cursor-pointer ${
            !showMarkers ? activeBtn : baseBtn
          }`}
        >
          {showMarkers ? (
            <Eye className="h-4 w-4 text-[#8A6D38]" />
          ) : (
            <EyeOff className="h-4 w-4" />
          )}
          <span>Marker</span>
        </button>

        <button
          type="button"
          onClick={onToggleHighContrast}
          aria-pressed={highContrast}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs sm:text-sm font-semibold shadow-md backdrop-blur-md transition-colors cursor-pointer ${
            highContrast ? activeBtn : baseBtn
          }`}
        >
          <Contrast className="h-4 w-4" />
          <span className="hidden sm:inline">Große Schrift & Kontrast</span>
          <span className="sm:hidden">Kontrast</span>
        </button>

        <button
          type="button"
          onClick={onToggleCollapse}
          title="Menü ausblenden"
          aria-label="Menü ausblenden"
          className={`inline-flex items-center justify-center rounded-xl border p-2 shadow-md backdrop-blur-md transition-colors cursor-pointer ${baseBtn}`}
        >
          <ChevronUp className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}
