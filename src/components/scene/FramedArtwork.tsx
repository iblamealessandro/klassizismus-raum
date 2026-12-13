import { useState } from 'react';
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
}: FramedArtworkProps) {
  const [hovered, setHovered] = useState(false);
  const texture = useArtworkTexture(imageUrl, fallbackKey);

  const mattePad = hasMatte ? 0.085 : 0.0;
  const innerW = width + mattePad * 2;
  const innerH = height + mattePad * 2;
  const outerW = innerW + 0.16;
  const outerH = innerH + 0.16;
  const isEvening = lightingMode === 'candlelight';
  const lightBarWidth = Math.min(Math.max(width * 0.42, 0.48), 0.92);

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
      {/* Stepped Antique Gold Frame Outer Profile */}
      <mesh position={[0, 0, 0.068]} castShadow receiveShadow>
        <boxGeometry args={[outerW, outerH, 0.048]} />
        <meshStandardMaterial
          color={hovered ? '#E2C078' : frameColor}
          metalness={0.82}
          roughness={0.26}
        />
      </mesh>

      {/* Recessed Frame Cove */}
      <mesh position={[0, 0, 0.086]} castShadow receiveShadow>
        <boxGeometry args={[outerW - 0.06, outerH - 0.06, 0.028]} />
        <meshStandardMaterial color="#8E6C2E" metalness={0.72} roughness={0.34} />
      </mesh>

      {/* Inner Gilded Sight Lip */}
      <mesh position={[0, 0, 0.098]} receiveShadow>
        <boxGeometry args={[innerW + 0.03, innerH + 0.03, 0.016]} />
        <meshStandardMaterial color="#B58E43" metalness={0.78} roughness={0.28} />
      </mesh>

      {/* Optional Cream Museum Passepartout */}
      {hasMatte && (
        <mesh position={[0, 0, 0.105]} receiveShadow>
          <boxGeometry args={[innerW, innerH, 0.008]} />
          <meshStandardMaterial color="#F2ECE0" roughness={0.82} />
        </mesh>
      )}

      {/* Artwork Canvas Plane */}
      <mesh position={[0, 0, 0.111]} receiveShadow>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial map={texture} roughness={0.44} metalness={0.02} />
      </mesh>

      {/* Classical Brass Picture Light (Bilderleuchte) */}
      {showPictureLight && (
        <group position={[0, outerH / 2 + 0.12, 0.02]}>
          {/* Wall escutcheon */}
          <mesh position={[0, -0.02, 0.02]} castShadow>
            <boxGeometry args={[0.14, 0.07, 0.025]} />
            <meshStandardMaterial color="#B89248" metalness={0.85} roughness={0.25} />
          </mesh>
          {/* Twin curved brass arms */}
          {[-lightBarWidth * 0.28, lightBarWidth * 0.28].map((ax) => (
            <mesh key={ax} position={[ax, 0.03, 0.14]} rotation={[0.22, 0, 0]} castShadow>
              <cylinderGeometry args={[0.008, 0.008, 0.26, 8]} />
              <meshStandardMaterial color="#C29C50" metalness={0.85} roughness={0.24} />
            </mesh>
          ))}
          {/* Cylindrical brass reflector hood */}
          <mesh position={[0, 0.06, 0.25]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.024, 0.024, lightBarWidth, 14]} />
            <meshStandardMaterial color="#C59F52" metalness={0.86} roughness={0.24} />
          </mesh>
          {/* Warm glowing filament diffuser */}
          <mesh position={[0, 0.04, 0.25]}>
            <boxGeometry args={[lightBarWidth - 0.04, 0.012, 0.024]} />
            <meshStandardMaterial
              color="#FFE9BC"
              emissive="#FFD480"
              emissiveIntensity={isEvening ? 2.8 : 1.5}
              roughness={0.2}
            />
          </mesh>
        </group>
      )}
    </group>
  );
}
