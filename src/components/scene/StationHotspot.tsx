import { useRef, useState } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface StationHotspotProps {
  position: [number, number, number];
  number: number;
  label: string;
  active: boolean;
  hideLabels: boolean;
  highContrast: boolean;
  onSelect: () => void;
}

export function StationHotspot({
  position,
  number,
  label,
  active,
  hideLabels,
  highContrast,
  onSelect,
}: StationHotspotProps) {
  const [hovered, setHovered] = useState(false);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!ringRef.current) return;
    const t = clock.getElapsedTime();
    const s = active ? 1.15 + Math.sin(t * 3.5) * 0.12 : 1 + Math.sin(t * 2.2 + number) * 0.08;
    ringRef.current.scale.set(s, s, s);
  });

  return (
    <group position={position}>
      {/* Subtle 3D gold marker */}
      <mesh
        ref={ringRef}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
      >
        <sphereGeometry args={[0.068, 20, 20]} />
        <meshStandardMaterial
          color={active || hovered ? '#F2D28B' : '#C4A05A'}
          emissive={active || hovered ? '#B8965A' : '#7C602D'}
          emissiveIntensity={active ? 1.1 : 0.45}
          metalness={0.7}
          roughness={0.25}
        />
      </mesh>

      {!hideLabels && (
        <Html center position={[0, 0.16, 0]} zIndexRange={[15, 0]}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect();
            }}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            aria-label={`Station ${number}: ${label}`}
            className={`group flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium shadow-md transition-all cursor-pointer whitespace-nowrap ${
              highContrast
                ? 'border-black bg-white text-black hover:bg-amber-100'
                : active
                  ? 'border-[#F2D28B] bg-[#181B20] text-[#F7F4EE]'
                  : 'border-[#B8965A]/80 bg-[#F7F4EE]/95 text-[#181B20] hover:bg-[#181B20] hover:text-[#F7F4EE]'
            }`}
          >
            <span
              className={`flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold ${
                active
                  ? 'bg-[#B8965A] text-[#181B20]'
                  : 'bg-[#4A5D6A] text-[#F7F4EE] group-hover:bg-[#B8965A] group-hover:text-[#181B20]'
              }`}
            >
              {number}
            </span>
            {(hovered || active) && <span>{label}</span>}
          </button>
        </Html>
      )}
    </group>
  );
}
