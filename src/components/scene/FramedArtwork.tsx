import { useRef, useState } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ArtworkFallbackKey, LightingMode } from '../../types/museum';
import { useArtworkTexture } from '../../utils/proceduralTextures';

interface FramedArtworkProps {
  position: [number, number, number];
  rotationY?: number;
  width: number;
  height: number;
  imageUrl: string | null;
  fallbackKey: ArtworkFallbackKey;
  lightingMode?: LightingMode;
  onClick: () => void;
  frameColor?: string;
  hasMatte?: boolean;
  showPictureLight?: boolean;
  tooltipLabel?: string;
}

const noRaycast = () => null;

function HollowFrameBars({
  innerW,
  innerH,
  barThickness,
  barDepth,
  zCenter,
  color,
  metalness,
  roughness,
}: {
  innerW: number;
  innerH: number;
  barThickness: number;
  barDepth: number;
  zCenter: number;
  color: string;
  metalness: number;
  roughness: number;
}) {
  const outerW = innerW + barThickness * 2;
  const halfX = innerW / 2 + barThickness / 2;
  const halfY = innerH / 2 + barThickness / 2;

  return (
    <group>
      <mesh position={[0, halfY, zCenter]} castShadow receiveShadow raycast={noRaycast}>
        <boxGeometry args={[outerW, barThickness, barDepth]} />
        <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />
      </mesh>
      <mesh position={[0, -halfY, zCenter]} castShadow receiveShadow raycast={noRaycast}>
        <boxGeometry args={[outerW, barThickness, barDepth]} />
        <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />
      </mesh>
      <mesh position={[-halfX, 0, zCenter]} castShadow receiveShadow raycast={noRaycast}>
        <boxGeometry args={[barThickness, innerH, barDepth]} />
        <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />
      </mesh>
      <mesh position={[halfX, 0, zCenter]} castShadow receiveShadow raycast={noRaycast}>
        <boxGeometry args={[barThickness, innerH, barDepth]} />
        <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />
      </mesh>
    </group>
  );
}

const BASE_EMISSIVE = new THREE.Color('#FFD480');
const HOVER_EMISSIVE = new THREE.Color('#FFBA55');

export function FramedArtwork({
  position,
  rotationY = 0,
  width,
  height,
  imageUrl,
  fallbackKey,
  lightingMode = 'daylight',
  onClick,
  frameColor = '#C69D4B',
  hasMatte = true,
  showPictureLight = true,
  tooltipLabel,
}: FramedArtworkProps) {
  const [hovered, setHovered] = useState(false);
  const filamentMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const texture = useArtworkTexture(imageUrl, fallbackKey);

  const mattePad = hasMatte ? 0.085 : 0.0;
  const innerW = width + mattePad * 2;
  const innerH = height + mattePad * 2;
  const outerW = innerW + 0.16;
  const outerH = innerH + 0.16;
  const isEvening = lightingMode === 'candlelight';
  const lightBarWidth = Math.min(Math.max(width * 0.42, 0.48), 0.92);

  useFrame((_, rawDelta) => {
    const mat = filamentMatRef.current;
    if (!mat) return;
    const delta = Math.min(rawDelta, 0.05);
    const alpha = 1 - Math.exp(-8 * delta);
    const targetIntensity = hovered
      ? isEvening
        ? 3.25
        : 1.95
      : isEvening
        ? 2.35
        : 1.15;
    mat.emissiveIntensity = THREE.MathUtils.lerp(
      mat.emissiveIntensity,
      targetIntensity,
      alpha
    );
    mat.emissive.lerp(hovered ? HOVER_EMISSIVE : BASE_EMISSIVE, alpha);
  });

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Single Stable Front Interaction Plane: zero geometry change & zero hover flicker */}
      <mesh
        position={[0, 0, 0.11]}
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta > 5) return;
          onClick();
        }}
        onPointerEnter={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerLeave={() => {
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
      >
        <planeGeometry args={[outerW, outerH]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Archival Backing Board cleanly recessed behind artwork plane */}
      <mesh position={[0, 0, 0.072]} castShadow receiveShadow raycast={noRaycast}>
        <boxGeometry args={[outerW - 0.04, outerH - 0.04, 0.02]} />
        <meshStandardMaterial color="#E8E1D3" roughness={0.86} />
      </mesh>

      {/* Hollow Stepped Antique Gold Outer Frame Profile */}
      <HollowFrameBars
        innerW={innerW + 0.06}
        innerH={innerH + 0.06}
        barThickness={0.055}
        barDepth={0.044}
        zCenter={0.084}
        color={frameColor}
        metalness={0.82}
        roughness={0.28}
      />

      {/* Hollow Recessed Frame Cove */}
      <HollowFrameBars
        innerW={innerW + 0.02}
        innerH={innerH + 0.02}
        barThickness={0.024}
        barDepth={0.032}
        zCenter={0.092}
        color="#8E6C2E"
        metalness={0.72}
        roughness={0.34}
      />

      {/* Hollow Inner Gilded Sight Lip */}
      <HollowFrameBars
        innerW={innerW}
        innerH={innerH}
        barThickness={0.014}
        barDepth={0.02}
        zCenter={0.098}
        color="#B58E43"
        metalness={0.78}
        roughness={0.28}
      />

      {/* Optional Cream Museum Passepartout */}
      {hasMatte && (
        <HollowFrameBars
          innerW={width}
          innerH={height}
          barThickness={mattePad}
          barDepth={0.008}
          zCenter={0.098}
          color="#EFE9DC"
          metalness={0.02}
          roughness={0.84}
        />
      )}

      {/* Artwork Canvas Plane */}
      <mesh position={[0, 0, 0.106]} receiveShadow raycast={noRaycast}>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial map={texture} roughness={0.5} metalness={0.02} />
      </mesh>

      {/* Classical Brass Picture Light (Bilderleuchte): gently warms on hover with zero pointLight recompilation */}
      {showPictureLight && (
        <group position={[0, outerH / 2 + 0.12, 0.02]}>
          <mesh position={[0, -0.02, 0.02]} castShadow raycast={noRaycast}>
            <boxGeometry args={[0.14, 0.07, 0.025]} />
            <meshStandardMaterial color="#B89248" metalness={0.85} roughness={0.25} />
          </mesh>
          {[-lightBarWidth * 0.28, lightBarWidth * 0.28].map((ax) => (
            <mesh
              key={ax}
              position={[ax, 0.03, 0.14]}
              rotation={[0.22, 0, 0]}
              castShadow
              raycast={noRaycast}
            >
              <cylinderGeometry args={[0.008, 0.008, 0.26, 32]} />
              <meshStandardMaterial color="#C29C50" metalness={0.85} roughness={0.24} />
            </mesh>
          ))}
          <mesh
            position={[0, 0.06, 0.25]}
            rotation={[0, 0, Math.PI / 2]}
            castShadow
            raycast={noRaycast}
          >
            <cylinderGeometry args={[0.024, 0.024, lightBarWidth, 64]} />
            <meshStandardMaterial color="#C59F52" metalness={0.86} roughness={0.24} />
          </mesh>
          <mesh position={[0, 0.04, 0.25]} raycast={noRaycast}>
            <boxGeometry args={[lightBarWidth - 0.04, 0.012, 0.024]} />
            <meshStandardMaterial
              ref={filamentMatRef}
              color="#FFE9BC"
              emissive="#FFD480"
              emissiveIntensity={isEvening ? 2.35 : 1.15}
              roughness={0.2}
            />
          </mesh>
        </group>
      )}

      {/* Subtle Hover Tooltip with strict pointer-events-none */}
      {hovered && tooltipLabel && (
        <Html
          position={[0, -outerH / 2 - 0.12, 0.12]}
          center
          zIndexRange={[15, 0]}
          wrapperClass="r3f-tooltip-wrapper"
          style={{ pointerEvents: 'none' }}
        >
          <div
            style={{ pointerEvents: 'none' }}
            className="pointer-events-none whitespace-nowrap rounded-md border border-[#B8965A]/70 bg-[#181B20]/92 px-2 py-0.5 text-[11px] font-semibold text-[#F7F4EE] shadow-lg select-none"
          >
            {tooltipLabel}
          </div>
        </Html>
      )}
    </group>
  );
}
