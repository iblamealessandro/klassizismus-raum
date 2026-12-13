import { Info, MapPin, X } from 'lucide-react';
import { EXHIBIT_STATIONS, TRANSPARENCY_NOTICE } from '../../data/museumData';
import type { StationId } from '../../types/museum';

interface FloorPlanModalProps {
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

export function FloorPlanModal({
  highContrast,
  activeStationId,
  onClose,
  onSelectStation,
  onFocusWallText,
}: FloorPlanModalProps) {
  const stationPositions: Record<StationId, { sx: number; sy: number; labelOffset?: number }> = {
    'piranesi-pantheon': { ...roomToSvg(-4.4, 2.55) },
    'brandenburger-tor': { ...roomToSvg(-3.9, -2.55), labelOffset: 30 },
    'david-sokrates': { ...roomToSvg(-3.15, -4.35) },
    'kauffmann-telemach': { ...roomToSvg(3.15, -4.35) },
    'jacob-armstuhl': { ...roomToSvg(3.95, -2.65), labelOffset: 30 },
    'valadier-kandelaber': { ...roomToSvg(4.05, 0.0) },
    'wedgwood-portland': { ...roomToSvg(3.85, 2.5), labelOffset: -22 },
    'schadow-prinzessinnen': { ...roomToSvg(-0.6, 0.35), labelOffset: 34 },
    kassettendecke: { ...roomToSvg(0, -3.2), labelOffset: 24 },
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#181B20]/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="floorplan-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-5xl max-h-[92vh] flex flex-col rounded-2xl border shadow-2xl overflow-hidden select-text ${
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
              Ausstellungsorientierung
            </div>
            <h2
              id="floorplan-title"
              className="mt-1 font-serif-museum text-2xl sm:text-3xl font-semibold"
            >
              Maßstabsgetreuer Raumgrundriss
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Raumgrundriss schließen"
            className="rounded-xl border border-[#B8965A]/35 p-2 hover:bg-black/5 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto museum-scroll p-5 sm:p-6 space-y-5">
          <section className="rounded-2xl border border-[#B8965A]/40 bg-white/85 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <h3 className="font-serif-museum text-xl sm:text-2xl font-semibold">
                  Interaktiver 2D-Grundriss (12,0 m x 10,0 m, Deckenhöhe 4,8 m)
                </h3>
                <p className="text-xs sm:text-sm text-[#4A5D6A]">
                  Klicke auf eine Station (1 bis 9) oder den Wandtext, um die Kamera direkt dorthin zu führen.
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
                className="w-full max-w-[820px] mx-auto"
                role="img"
                aria-label="Maßstabsgetreuer Raumgrundriss des Ausstellungsraums mit 9 Stationen, Fenstern, Sitzbank, Materialstation und Eingang"
              >
                <rect
                  x="120"
                  y="70"
                  width="600"
                  height="500"
                  fill="#FBF9F4"
                  stroke="#181B20"
                  strokeWidth="10"
                />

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

                {/* South Wall Windows (Daylight & Godray Openings) */}
                <rect x="202" y="563" width="90" height="14" fill="#FFF2CE" stroke="#8A6D38" strokeWidth="2" />
                <rect x="548" y="563" width="90" height="14" fill="#FFF2CE" stroke="#8A6D38" strokeWidth="2" />
                <text x="247" y="594" textAnchor="middle" fontSize="10" fill="#8A6D38" fontWeight="600">
                  Südfenster West
                </text>
                <text x="593" y="594" textAnchor="middle" fontSize="10" fill="#8A6D38" fontWeight="600">
                  Südfenster Ost
                </text>

                {/* Accessible Wheelchair Turning Circles */}
                <circle
                  cx={280}
                  cy={265}
                  r={37.5}
                  fill="#E4EFE8"
                  stroke="#4C8A64"
                  strokeWidth="1.5"
                  strokeDasharray="5 4"
                />
                <circle
                  cx={560}
                  cy={265}
                  r={37.5}
                  fill="#E4EFE8"
                  stroke="#4C8A64"
                  strokeWidth="1.5"
                  strokeDasharray="5 4"
                />
                <text x={280} y={262} textAnchor="middle" fontSize="8.5" fill="#2F6243" fontWeight="600">
                  <tspan x={280} dy="0">Wendekreis</tspan>
                  <tspan x={280} dy="11">Ø 1,5 m</tspan>
                </text>
                <text x={560} y={262} textAnchor="middle" fontSize="8.5" fill="#2F6243" fontWeight="600">
                  <tspan x={560} dy="0">Wendekreis</tspan>
                  <tspan x={560} dy="11">Ø 1,5 m</tspan>
                </text>

                {/* Emergency Exit & Entry Path */}
                <rect x="372" y="562" width="96" height="18" fill="#E4EFE8" stroke="#2F6243" strokeWidth="2" />
                <line
                  x1="420"
                  y1="474"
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
                {/* Wall 1: Piranesi Bust Pedestal (bottom-left) & Brandenburg Gate Pedestal (top-left) */}
                <circle cx="156" cy="502" r="12" fill="#DDD6C7" stroke="#6E6557" strokeWidth="1.5" />
                <rect x="135" y="156" width="44" height="72" rx="4" fill="#DDD6C7" stroke="#6E6557" strokeWidth="1.5" />
                <rect x="646" y="164" width="48" height="48" rx="4" fill="#DDD6C7" stroke="#6E6557" strokeWidth="1.5" />
                <circle cx="680" cy="266" r="13" fill="#C4A05A" stroke="#6E5220" strokeWidth="1.5" />
                <circle cx="680" cy="374" r="13" fill="#C4A05A" stroke="#6E5220" strokeWidth="1.5" />
                <rect x="652" y="408" width="36" height="88" rx="4" fill="#5A422B" stroke="#181B20" strokeWidth="1.5" />
                <text x="670" y="514" textAnchor="middle" fontSize="10" fill="#4A5D6A" fontWeight="600">
                  Materialstation & QR
                </text>

                {/* Center: Marble Stele & Classical Sculpture (z = +0.35) */}
                <rect x="367" y="325" width="46" height="24" rx="3" fill="#EAE5DB" stroke="#6E6557" strokeWidth="1.8" />
                <rect x="435" y="318" width="38" height="38" rx="3" fill="#F2EDE4" stroke="#6E6557" strokeWidth="1.8" />
                {/* Center: Velvet Bench (z = +2.35) */}
                <rect x="368" y="420" width="104" height="34" rx="6" fill="#6D323A" stroke="#3D1A1F" strokeWidth="1.5" />
                <text x="420" y="470" textAnchor="middle" fontSize="11" fill="#4A5D6A" fontWeight="600">
                  Samt-Sitzbank
                </text>

                {/* Ceiling Coffer Grid Hint */}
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
            <p className="mt-1">{TRANSPARENCY_NOTICE}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
