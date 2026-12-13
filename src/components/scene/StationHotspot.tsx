import { useState } from 'react';
import { Html } from '@react-three/drei';

interface StationHotspotProps {
  position: [number, number, number];
  number: number;
  label: string;
  active: boolean;
  visible: boolean;
  highContrast: boolean;
  onSelect: () => void;
}

export function StationHotspot({
  position,
  number,
  label,
  active,
  visible,
  highContrast,
  onSelect,
}: StationHotspotProps) {
  const [hovered, setHovered] = useState(false);

  if (!visible) return null;

  return (
    <group position={position}>
      <Html center zIndexRange={[15, 0]}>
        <div className="relative flex items-center justify-center">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect();
            }}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            aria-label={`Station ${number}: ${label}`}
            className={`flex h-6 w-6 items-center justify-center rounded-full border text-[11px] font-bold shadow-md transition-transform duration-150 cursor-pointer ${
              hovered || active ? 'scale-110' : 'scale-100'
            } ${
              highContrast
                ? active
                  ? 'border-black bg-black text-white'
                  : 'border-black bg-white text-black hover:bg-amber-100'
                : active
                  ? 'border-[#F2D28B] bg-[#C4A05A] text-[#181B20]'
                  : 'border-[#D9BC7A]/80 bg-[#181B20]/75 text-[#F7F4EE] backdrop-blur-sm hover:bg-[#C4A05A] hover:text-[#181B20]'
            }`}
          >
            {number}
          </button>

          {hovered && (
            <div
              className={`pointer-events-none absolute left-1/2 bottom-full mb-1.5 -translate-x-1/2 whitespace-nowrap rounded-md border px-2 py-0.5 text-[11px] font-semibold shadow-lg ${
                highContrast
                  ? 'border-black bg-white text-black'
                  : 'border-[#B8965A]/70 bg-[#181B20]/92 text-[#F7F4EE]'
              }`}
            >
              {label}
            </div>
          )}
        </div>
      </Html>
    </group>
  );
}
