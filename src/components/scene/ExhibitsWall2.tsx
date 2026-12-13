import { useState } from 'react';
import type { ExhibitStation, StationId } from '../../types/museum';
import { FramedArtwork } from './FramedArtwork';
import { StationHotspot } from './StationHotspot';

interface ExhibitsWall2Props {
  stations: ExhibitStation[];
  activeStationId: StationId | null;
  hideLabels: boolean;
  highContrast: boolean;
  onSelectStation: (id: StationId) => void;
  onOpenWallText: () => void;
}

export function ExhibitsWall2({
  stations,
  activeStationId,
  hideLabels,
  highContrast,
  onSelectStation,
  onOpenWallText,
}: ExhibitsWall2Props) {
  const [wallTextHovered, setWallTextHovered] = useState(false);
  const david = stations.find((s) => s.id === 'david-sokrates')!;
  const kauffmann = stations.find((s) => s.id === 'kauffmann-telemach')!;

  return (
    <group>
      {/* Left: Station 3 - Jacques-Louis David: Der Tod des Sokrates */}
      <FramedArtwork
        position={[-3.1, 2.15, -5.0]}
        rotationY={0}
        width={2.16}
        height={1.44}
        imageUrl={david.imageUrl}
        fallbackKey={david.fallbackKey}
        onClick={() => onSelectStation(david.id)}
      />
      <StationHotspot
        position={david.hotspotPosition}
        number={david.number}
        label={david.shortTitle}
        active={activeStationId === david.id}
        hideLabels={hideLabels}
        highContrast={highContrast}
        onSelect={() => onSelectStation(david.id)}
      />

      {/* Center: Clickable Central Wall Text Board */}
      <group
        onPointerOver={(e) => {
          e.stopPropagation();
          setWallTextHovered(true);
        }}
        onPointerOut={() => setWallTextHovered(false)}
      >
        <FramedArtwork
          position={[0, 2.15, -5.0]}
          rotationY={0}
          width={1.84}
          height={1.44}
          imageUrl={null}
          fallbackKey="wall-text-board"
          onClick={onOpenWallText}
          frameColor={wallTextHovered ? '#DFBE78' : '#B8965A'}
          hasMatte={false}
        />
      </group>

      {/* Right: Station 4 - Angelika Kauffmann: Die Trauer des Telemach */}
      <FramedArtwork
        position={[3.1, 2.15, -5.0]}
        rotationY={0}
        width={1.96}
        height={1.44}
        imageUrl={kauffmann.imageUrl}
        fallbackKey={kauffmann.fallbackKey}
        onClick={() => onSelectStation(kauffmann.id)}
      />
      <StationHotspot
        position={kauffmann.hotspotPosition}
        number={kauffmann.number}
        label={kauffmann.shortTitle}
        active={activeStationId === kauffmann.id}
        hideLabels={hideLabels}
        highContrast={highContrast}
        onSelect={() => onSelectStation(kauffmann.id)}
      />
    </group>
  );
}
