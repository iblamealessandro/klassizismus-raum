import { CheckCircle2, Info, MapPin, X } from 'lucide-react';
import {
  ACTION_PLAN_STEPS,
  EXHIBIT_STATIONS,
  TRANSPARENCY_NOTICE,
  TRANSPARENCY_NOTICE_SIMPLE,
} from '../../data/museumData';
import type { StationId } from '../../types/museum';

interface ActionPlanModalProps {
  simpleLanguage: boolean;
  highContrast: boolean;
  activeStationId: StationId | null;
  onClose: () => void;
  onSelectStation: (id: StationId) => void;
  onFocusWallText: () => void;
}

// Map 3D room coordinates (X: -6..+6, Z: -5..+5) into SVG viewBox (120..720 x 70..570, 50px per meter)
function roomToSvg(x: number, z: number): { sx: number; sy: number } {
  return {
    sx: 120 + (x + 6) * 50,
    sy: 70 + (z + 5) * 50,
  };
}

export function ActionPlanModal({
  simpleLanguage,
  highContrast,
  activeStationId,
  onClose,
  onSelectStation,
  onFocusWallText,
}: ActionPlanModalProps) {
  const stationPositions: Record<StationId, { sx: number; sy: number; labelOffset?: number }> = {
    'piranesi-pantheon': { ...roomToSvg(-4.3, -2.2) },
    'brandenburger-tor': { ...roomToSvg(-3.8, 1.8), labelOffset: 30 },
    'david-sokrates': { ...roomToSvg(-3.1, -4.35) },
    'kauffmann-telemach': { ...roomToSvg(3.1, -4.35) },
    'jacob-armstuhl': { ...roomToSvg(4.0, -2.6), labelOffset: 30 },
    'valadier-kandelaber': { ...roomToSvg(4.05, 0.0) },
    'wedgwood-portland': { ...roomToSvg(3.85, 2.6), labelOffset: 30 },
    'schadow-prinzessinnen': { ...roomToSvg(0, -0.8), labelOffset: 34 },
    kassettendecke: { ...roomToSvg(0, -2.5) },
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#181B20]/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="actionplan-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-5xl max-h-[92vh] flex flex-col rounded-2xl border shadow-2xl overflow-hidden ${
          highContrast
            ? 'border-black bg-white text-black'
            : 'border-[#B8965A]/50 bg-[#F7F4EE] text-[#181B20]'
        }`}
      >
        {/* Header */}
        <div
          className={`flex items-center justify-between border-b px-6 py-4 ${
            highContrast ? 'border-black bg-amber-50' : 'border-[#B8965A]/30 bg-[#EDE7DC]/70'
          }`}
        >
          <div>
            <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#8A6D38]">
              Ausstellungsplanung & Orientierung
            </div>
            <h2
              id="actionplan-title"
              className="mt-1 font-serif-museum text-2xl sm:text-3xl font-semibold"
            >
              Handlungsplan (7 Schritte) & Maßstabsgetreuer Grundriss
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Handlungsplan schließen"
            className="rounded-xl border border-[#B8965A]/35 p-2 hover:bg-black/5 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto museum-scroll p-5 sm:p-6 space-y-6">
          {/* Section 1: Interactive 2D SVG Floor Plan */}
          <section className="rounded-2xl border border-[#B8965A]/40 bg-white/85 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <h3 className="font-serif-museum text-xl sm:text-2xl font-semibold">
                  Interaktiver 2D-Grundriss (12,0 m x 10,0 m, Deckenhöhe 4,8 m)
                </h3>
                <p className="text-xs sm:text-sm text-[#4A5D6A]">
                  Klicke auf eine beliebige Station (1 bis 9) oder den Wandtext, um die 3D-Kamera direkt dorthin zu steuern.
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#B8965A]/50 bg-[#F7F4EE] px-3 py-1 text-xs font-semibold">
                <MapPin className="h-3.5 w-3.5 text-[#8A6D38]" />
                <span>Maßstab 1 : 100 (50 px = 1,0 m)</span>
              </span>
            </div>

            <div className="overflow-x-auto">
              <svg
                viewBox="0 0 840 650"
                className="w-full max-w-[820px] mx-auto select-none"
                role="img"
                aria-label="Maßstabsgetreuer Grundriss des Ausstellungsraums mit 9 Stationen, Sitzbank, Materialstation und Fluchtweg"
              >
                {/* Room interior fill */}
                <rect
                  x="120"
                  y="70"
                  width="600"
                  height="500"
                  fill="#FBF9F4"
                  stroke="#181B20"
                  strokeWidth="10"
                />

                {/* Subtle 1m Floor Grid */}
                {Array.from({ length: 11 }, (_, i) => (
                  <line
                    key={`gx-${i}`}
                    x1={170 + i * 50}
                    y1={70}
                    x2={170 + i * 50}
                    y2={570}
                    stroke="#E5DEC9"
                    strokeWidth="1"
                  />
                ))}
                {Array.from({ length: 9 }, (_, i) => (
                  <line
                    key={`gz-${i}`}
                    x1={120}
                    y1={120 + i * 50}
                    x2={720}
                    y2={120 + i * 50}
                    stroke="#E5DEC9"
                    strokeWidth="1"
                  />
                ))}

                {/* Accessible Wheelchair Turning Circles (1.50 m diameter = r 37.5px) & Corridors */}
                <circle
                  cx={285}
                  cy={320}
                  r={37.5}
                  fill="#E4EFE8"
                  stroke="#4C8A64"
                  strokeWidth="1.5"
                  strokeDasharray="5 4"
                />
                <circle
                  cx={555}
                  cy={320}
                  r={37.5}
                  fill="#E4EFE8"
                  stroke="#4C8A64"
                  strokeWidth="1.5"
                  strokeDasharray="5 4"
                />
                <text x={285} y={317} textAnchor="middle" fontSize="8.5" fill="#2F6243" fontWeight="600">
                  <tspan x={285} dy="0">Wendekreis</tspan>
                  <tspan x={285} dy="11">Ø 1,5 m</tspan>
                </text>
                <text x={555} y={317} textAnchor="middle" fontSize="8.5" fill="#2F6243" fontWeight="600">
                  <tspan x={555} dy="0">Wendekreis</tspan>
                  <tspan x={555} dy="11">Ø 1,5 m</tspan>
                </text>

                {/* Emergency Exit & Entry Path (South Door x = 0, z = +5 -> sx = 420, sy = 570) */}
                <rect x="372" y="562" width="96" height="18" fill="#E4EFE8" stroke="#2F6243" strokeWidth="2" />
                <line
                  x1="420"
                  y1="470"
                  x2="420"
                  y2="608"
                  stroke="#2F6243"
                  strokeWidth="3"
                  strokeDasharray="6 4"
                />
                <polygon points="420,618 413,604 427,604" fill="#2F6243" />
                <text x="420" y="636" textAnchor="middle" fontSize="12" fill="#2F6243" fontWeight="700">
                  Eingang & Barrierefreier Fluchtweg (Türbreite 1,90 m)
                </text>

                {/* Wall Labels */}
                <text x="420" y="42" textAnchor="middle" fontSize="14" fill="#181B20" fontWeight="700">
                  WAND 2 (NORD, 12,0 m): Malerei & Zentraler Wandtext
                </text>
                <text
                  x="62"
                  y="320"
                  textAnchor="middle"
                  fontSize="14"
                  fill="#181B20"
                  fontWeight="700"
                  transform="rotate(-90 62 320)"
                >
                  WAND 1 (WEST, 10,0 m): Architektur
                </text>
                <text
                  x="778"
                  y="320"
                  textAnchor="middle"
                  fontSize="14"
                  fill="#181B20"
                  fontWeight="700"
                  transform="rotate(90 778 320)"
                >
                  WAND 3 (OST, 10,0 m): Wohnkultur & Materialstation
                </text>

                {/* Furniture Footprints */}
                {/* Brandenburger Tor Pedestal */}
                <rect x="135" y="375" width="44" height="72" rx="4" fill="#DDD6C7" stroke="#6E6557" strokeWidth="1.5" />
                {/* Jacob Armchair Podium */}
                <rect x="646" y="166" width="48" height="48" rx="4" fill="#DDD6C7" stroke="#6E6557" strokeWidth="1.5" />
                {/* Valadier Candelabras */}
                <circle cx="680" cy="266" r="13" fill="#C4A05A" stroke="#6E5220" strokeWidth="1.5" />
                <circle cx="680" cy="374" r="13" fill="#C4A05A" stroke="#6E5220" strokeWidth="1.5" />
                {/* Material & Sample Console Table */}
                <rect x="652" y="406" width="36" height="88" rx="4" fill="#5A422B" stroke="#181B20" strokeWidth="1.5" />
                <text x="638" y="492" textAnchor="end" fontSize="10" fill="#4A5D6A" fontWeight="600">
                  Materialstation & QR
                </text>

                {/* Center: Schadow Pedestal */}
                <rect x="390" y="258" width="60" height="44" rx="4" fill="#EAE5DB" stroke="#6E6557" strokeWidth="2" />
                {/* Center: Museum Bench */}
                <rect x="368" y="392" width="104" height="36" rx="6" fill="#6D323A" stroke="#3D1A1F" strokeWidth="1.5" />
                <text x="420" y="446" textAnchor="middle" fontSize="11" fill="#4A5D6A" fontWeight="600">
                  Museums-Sitzbank
                </text>

                {/* Ceiling Coffer Grid hint (dashed) */}
                <rect
                  x="330"
                  y="145"
                  width="180"
                  height="95"
                  fill="none"
                  stroke="#B8965A"
                  strokeWidth="1.5"
                  strokeDasharray="6 4"
                />

                {/* Clickable Wall Text Pill */}
                <g
                  className="cursor-pointer"
                  onClick={() => {
                    onClose();
                    onFocusWallText();
                  }}
                >
                  <rect
                    x="362"
                    y="78"
                    width="116"
                    height="28"
                    rx="14"
                    fill="#4A5D6A"
                    stroke="#F7F4EE"
                    strokeWidth="2"
                  />
                  <text x="420" y="96" textAnchor="middle" fontSize="11" fill="#F7F4EE" fontWeight="700">
                    Wandtext (Wand 2)
                  </text>
                </g>

                {/* All 9 Clickable Station Markers */}
                {EXHIBIT_STATIONS.map((st) => {
                  const pos = stationPositions[st.id];
                  const isActive = activeStationId === st.id;
                  return (
                    <g
                      key={st.id}
                      className="cursor-pointer"
                      onClick={() => {
                        onClose();
                        onSelectStation(st.id);
                      }}
                    >
                      <circle
                        cx={pos.sx}
                        cy={pos.sy}
                        r={isActive ? 17 : 15}
                        fill={isActive ? '#B8965A' : '#181B20'}
                        stroke="#F7F4EE"
                        strokeWidth="2.5"
                      />
                      <text
                        x={pos.sx}
                        y={pos.sy + 4}
                        textAnchor="middle"
                        fontSize="12"
                        fontWeight="700"
                        fill={isActive ? '#181B20' : '#F7F4EE'}
                      >
                        {st.number}
                      </text>
                      <text
                        x={pos.sx}
                        y={pos.sy + (pos.labelOffset ?? 27)}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight="600"
                        fill="#181B20"
                      >
                        {st.shortTitle}
                      </text>
                    </g>
                  );
                })}

                {/* Scale Bar */}
                <line x1="120" y1="608" x2="220" y2="608" stroke="#181B20" strokeWidth="3" />
                <line x1="120" y1="602" x2="120" y2="614" stroke="#181B20" strokeWidth="2" />
                <line x1="170" y1="604" x2="170" y2="612" stroke="#181B20" strokeWidth="2" />
                <line x1="220" y1="602" x2="220" y2="614" stroke="#181B20" strokeWidth="2" />
                <text x="170" y="628" textAnchor="middle" fontSize="11" fill="#181B20" fontWeight="600">
                  0 bis 2,0 m
                </text>
              </svg>
            </div>
          </section>

          {/* Section 2: 7-Step Action Plan */}
          <section>
            <h3 className="font-serif-museum text-xl sm:text-2xl font-semibold mb-3">
              Der 7-Schritte-Handlungsplan für die Ausstellung
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {ACTION_PLAN_STEPS.map((step) => (
                <div
                  key={step.stepNumber}
                  className={`rounded-xl border p-4 ${
                    highContrast
                      ? 'border-black bg-white'
                      : 'border-[#B8965A]/35 bg-white/80'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#181B20] text-xs font-bold text-[#F7F4EE]">
                      {step.stepNumber}
                    </span>
                    <h4 className="font-semibold text-sm sm:text-base">{step.title}</h4>
                    <CheckCircle2 className="ml-auto h-4 w-4 text-[#4C8A64]" />
                  </div>
                  <p className="mt-2 text-xs sm:text-sm font-medium text-[#181B20]">
                    {step.summary}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#4A5D6A]">{step.details}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Mandatory Transparency Notice */}
          <div
            className={`rounded-xl border p-4 text-xs sm:text-sm leading-relaxed ${
              highContrast
                ? 'border-black bg-amber-100 text-black'
                : 'border-[#B8965A]/45 bg-[#EDE7DC]/80 text-[#181B20]'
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
