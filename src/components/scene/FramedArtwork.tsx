import { useState } from 'react';
import type { ArtworkFallbackKey } from '../../types/museum';
import { useArtworkTexture } from '../../utils/proceduralTextures';

interface FramedArtworkProps {
  position: [number, number, number];
  rotationY?: number;
  width: number;
  height: number;
  imageUrl: string | null;
  fallbackKey: ArtworkFallbackKey;
  onClick: () => void;
  frameColor?: string;
  hasMatte?: boolean;
}

export function FramedArtwork({
  position,
  rotationY = 0,
  width,
  height,
  imageUrl,
  fallbackKey,
  onClick,
  frameColor = '#C4A05A',
  hasMatte = true,
}: FramedArtworkProps) {
  const [hovered, setHovered] = useState(false);
  const texture = useArtworkTexture(imageUrl, fallbackKey);

  const mattePad = hasMatte ? 0.08 : 0.0;
  const outerW = width + mattePad * 2 + 0.14;
  const outerH = height + mattePad * 2 + 0.14;

  return (
    <group
      position={position}
      rotation={[0, rotationY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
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
      {/* Outer gilded frame backing (at least 0.05m from wall to prevent Z-fighting) */}
      <mesh position={[0, 0, 0.068]} castShadow receiveShadow>
        <boxGeometry args={[outerW, outerH, 0.045]} />
        <meshStandardMaterial
          color={hovered ? '#DFBE78' : frameColor}
          metalness={0.72}
          roughness={0.28}
        />
      </mesh>

      {/* Inner frame shadow lip */}
      <mesh position={[0, 0, 0.088]}>
        <boxGeometry args={[width + mattePad * 2 + 0.02, height + mattePad * 2 + 0.02, 0.015]} />
        <meshStandardMaterial color="#8A6E36" metalness={0.55} roughness={0.42} />
      </mesh>

      {/* Optional cream museum matte */}
      {hasMatte && (
        <mesh position={[0, 0, 0.095]}>
          <boxGeometry args={[width + mattePad * 2, height + mattePad * 2, 0.008]} />
          <meshStandardMaterial color="#F2ECE0" roughness={0.78} />
        </mesh>
      )}

      {/* Artwork canvas plane */}
      <mesh position={[0, 0, 0.102]}>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial map={texture} roughness={0.42} metalness={0.02} />
      </mesh>
    </group>
  );
}
