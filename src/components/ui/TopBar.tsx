import {
  BookOpen,
  ChevronUp,
  ChevronDown,
  Contrast,
  Eye,
  Flame,
  Map,
  QrCode,
  Sun,
} from 'lucide-react';
import type { LightingMode } from '../../types/museum';

interface TopBarProps {
  collapsed: boolean;
  lightingMode: LightingMode;
  simpleLanguage: boolean;
  highContrast: boolean;
  onToggleCollapse: () => void;
  onOpenWallText: () => void;
  onOpenActionPlan: () => void;
  onOpenAnalogDigital: () => void;
  onToggleLighting: () => void;
  onToggleSimpleLanguage: () => void;
  onToggleHighContrast: () => void;
}

export function TopBar({
  collapsed,
  lightingMode,
  simpleLanguage,
  highContrast,
  onToggleCollapse,
  onOpenWallText,
  onOpenActionPlan,
  onOpenAnalogDigital,
  onToggleLighting,
  onToggleSimpleLanguage,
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
      {/* Left: Brand & Exhibition Actions */}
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
          onClick={onOpenActionPlan}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs sm:text-sm font-semibold shadow-md backdrop-blur-md transition-colors cursor-pointer ${baseBtn}`}
        >
          <Map className="h-4 w-4 text-[#8A6D38]" />
          <span>Handlungsplan & Grundriss</span>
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

      {/* Right: Lighting & Accessibility Toggles */}
      <div className="flex flex-wrap items-center gap-2 pointer-events-auto">
        <button
          type="button"
          onClick={onToggleLighting}
          title="Zwischen Tageslicht im Museum und abendlichem Kerzensalon wechseln"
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
              <span>Abendlicht</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onToggleSimpleLanguage}
          aria-pressed={simpleLanguage}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs sm:text-sm font-semibold shadow-md backdrop-blur-md transition-colors cursor-pointer ${
            simpleLanguage ? activeBtn : baseBtn
          }`}
        >
          <Eye className="h-4 w-4" />
          <span>Einfache Sprache</span>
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
          <span className="hidden sm:inline">Hoher Kontrast & Große Schrift</span>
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
