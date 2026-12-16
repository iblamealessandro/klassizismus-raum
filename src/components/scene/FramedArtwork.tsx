import { useEffect, useMemo, useState } from 'react';
import { Html } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { ArtworkFallbackKey, LightingMode } from '../../types/museum';
import {
  mergeOwnedGeometries,
  transformGeometry,
} from '../../utils/mergeStaticMeshes';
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

function pushHollowFrameParts(
  parts: THREE.BufferGeometry[],
  innerW: number,
  innerH: number,
  barThickness: number,
  barDepth: number,
  zCenter: number,
  color: string
) {
  const outerW = innerW + barThickness * 2;
  const halfX = innerW / 2 + barThickness / 2;
  const halfY = innerH / 2 + barThickness / 2;

  parts.push(
    transformGeometry(new THREE.BoxGeometry(outerW, barThickness, barDepth), [0, halfY, zCenter], [0, 0, 0], color),
    transformGeometry(new THREE.BoxGeometry(outerW, barThickness, barDepth), [0, -halfY, zCenter], [0, 0, 0], color),
    transformGeometry(new THREE.BoxGeometry(barThickness, innerH, barDepth), [-halfX, 0, zCenter], [0, 0, 0], color),
    transformGeometry(new THREE.BoxGeometry(barThickness, innerH, barDepth), [halfX, 0, zCenter], [0, 0, 0], color)
  );
}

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
  const { invalidate } = useThree();
  const [hovered, setHovered] = useState(false);
  const texture = useArtworkTexture(imageUrl, fallbackKey);

  const mattePad = hasMatte ? 0.085 : 0.0;
  const innerW = width + mattePad * 2;
  const innerH = height + mattePad * 2;
  const outerW = innerW + 0.16;
  const outerH = innerH + 0.16;
  const isEvening = lightingMode === 'candlelight';
  const lightBarWidth = Math.min(Math.max(width * 0.42, 0.48), 0.92);

  useEffect(() => {
    invalidate();
  }, [invalidate, texture]);

  const { backingGeo, frameBrassGeo } = useMemo(() => {
    const backingParts: THREE.BufferGeometry[] = [
      transformGeometry(
        new THREE.BoxGeometry(outerW - 0.04, outerH - 0.04, 0.02),
        [0, 0, 0.072],
        [0, 0, 0],
        '#E8E1D3'
      ),
    ];
    if (hasMatte) {
      pushHollowFrameParts(backingParts, width, height, mattePad, 0.008, 0.098, '#EFE9DC');
    }

    const frameParts: THREE.BufferGeometry[] = [];
    pushHollowFrameParts(frameParts, innerW + 0.06, innerH + 0.06, 0.055, 0.044, 0.084, frameColor);
    pushHollowFrameParts(frameParts, innerW + 0.02, innerH + 0.02, 0.024, 0.032, 0.092, '#8E6C2E');
    pushHollowFrameParts(frameParts, innerW, innerH, 0.014, 0.02, 0.098, '#B58E43');

    if (showPictureLight) {
      const ly = outerH / 2 + 0.12;
      const lz = 0.02;
      frameParts.push(
        transformGeometry(
          new THREE.BoxGeometry(0.14, 0.07, 0.025),
          [0, ly - 0.02, lz + 0.02],
          [0, 0, 0],
          '#B89248'
        ),
        transformGeometry(
          new THREE.CylinderGeometry(0.024, 0.024, lightBarWidth, 24),
          [0, ly + 0.06, lz + 0.25],
          [0, 0, Math.PI / 2],
          '#C59F52'
        )
      );
      for (const ax of [-lightBarWidth * 0.28, lightBarWidth * 0.28]) {
        frameParts.push(
          transformGeometry(
            new THREE.CylinderGeometry(0.008, 0.008, 0.26, 16),
            [ax, ly + 0.03, lz + 0.14],
            [0.22, 0, 0],
            '#C29C50'
          )
        );
      }
    }

    return {
      backingGeo: mergeOwnedGeometries(backingParts),
      frameBrassGeo: mergeOwnedGeometries(frameParts),
    };
  }, [frameColor, hasMatte, height, innerH, innerW, lightBarWidth, mattePad, outerH, outerW, showPictureLight, width]);

  useEffect(() => {
    return () => {
      backingGeo.dispose();
      frameBrassGeo.dispose();
    };
  }, [backingGeo, frameBrassGeo]);

  const filamentEmissiveIntensity = hovered
    ? isEvening
      ? 3.25
      : 1.95
    : isEvening
      ? 2.35
      : 1.15;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Invisible Interaction Plane (0 draw calls) */}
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
          invalidate();
        }}
        onPointerLeave={() => {
          setHovered(false);
          document.body.style.cursor = 'auto';
          invalidate();
        }}
      >
        <planeGeometry args={[outerW, outerH]} />
        <meshBasicMaterial visible={false} />
      </mesh>

      {/* Merged Archival Backing Board & Passepartout */}
      <mesh geometry={backingGeo} receiveShadow raycast={noRaycast}>
        <meshStandardMaterial vertexColors roughness={0.85} metalness={0.02} />
      </mesh>

      {/* Merged Stepped Gold Frame & Picture Light Housing */}
      <mesh geometry={frameBrassGeo} receiveShadow raycast={noRaycast}>
        <meshStandardMaterial vertexColors metalness={0.8} roughness={0.29} />
      </mesh>

      {/* Artwork Canvas Plane */}
      <mesh position={[0, 0, 0.106]} receiveShadow raycast={noRaycast}>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial map={texture} roughness={0.5} metalness={0.02} />
      </mesh>

      {/* Picture Light Filament */}
      {showPictureLight && (
        <mesh position={[0, outerH / 2 + 0.16, 0.27]} raycast={noRaycast}>
          <boxGeometry args={[lightBarWidth - 0.04, 0.012, 0.024]} />
          <meshStandardMaterial
            color="#FFE9BC"
            emissive={hovered ? '#FFBA55' : '#FFD480'}
            emissiveIntensity={filamentEmissiveIntensity}
            roughness={0.2}
          />
        </mesh>
      )}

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
