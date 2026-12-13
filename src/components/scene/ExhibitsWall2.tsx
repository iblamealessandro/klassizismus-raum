import type { ExhibitStation, LightingMode, StationId } from '../../types/museum';
import { FramedArtwork } from './FramedArtwork';
import { InteractiveHintBadge } from './InteractiveHintBadge';
import { StationHotspot } from './StationHotspot';

interface ExhibitsWall2Props {
  stations: ExhibitStation[];
  activeStationId: StationId | null;
  lightingMode: LightingMode;
  showMarkers: boolean;
  hideLabels: boolean;
  highContrast: boolean;
  onSelectStation: (id: StationId) => void;
  onOpenWallText: () => void;
}

export function ExhibitsWall2({
  stations,
  activeStationId,
  lightingMode,
  showMarkers,
  hideLabels,
  highContrast,
  onSelectStation,
  onOpenWallText,
}: ExhibitsWall2Props) {
  const david = stations.find((s) => s.id === 'david-sokrates')!;
  const kauffmann = stations.find((s) => s.id === 'kauffmann-telemach')!;

  return (
    <group>
      {/* Left: Station 3 - Jacques-Louis David: Der Tod des Sokrates */}
      <FramedArtwork
        position={[-3.15, 2.15, -5.0]}
        rotationY={0}
        width={2.16}
        height={1.44}
        imageUrl={david.imageUrl}
        fallbackKey={david.fallbackKey}
        lightingMode={lightingMode}
        tooltipLabel="Station 3: Der Tod des Sokrates"
        onClick={() => onSelectStation(david.id)}
      />
      <StationHotspot
        position={david.hotspotPosition}
        number={david.number}
        label={david.shortTitle}
        active={activeStationId === david.id}
        visible={showMarkers && !hideLabels}
        highContrast={highContrast}
        onSelect={() => onSelectStation(david.id)}
      />

      {/* Center: Clickable Central Wall Text Board */}
      <FramedArtwork
        position={[0, 2.15, -5.0]}
        rotationY={0}
        width={1.84}
        height={1.44}
        imageUrl={null}
        fallbackKey="wall-text-board"
        lightingMode={lightingMode}
        onClick={onOpenWallText}
        frameColor="#B8965A"
        hasMatte={false}
        tooltipLabel="Wandtext öffnen"
      />
      <InteractiveHintBadge
        position={[0, 1.24, -4.86]}
        label="Wandtext öffnen"
        visible={showMarkers && !hideLabels}
        highContrast={highContrast}
        onClick={onOpenWallText}
      />

      {/* Right: Station 4 - Angelika Kauffmann: Die Trauer des Telemach */}
      <FramedArtwork
        position={[3.15, 2.15, -5.0]}
        rotationY={0}
        width={1.96}
        height={1.44}
        imageUrl={kauffmann.imageUrl}
        fallbackKey={kauffmann.fallbackKey}
        lightingMode={lightingMode}
        tooltipLabel="Station 4: Die Trauer des Telemach"
        onClick={() => onSelectStation(kauffmann.id)}
      />
      <StationHotspot
        position={kauffmann.hotspotPosition}
        number={kauffmann.number}
        label={kauffmann.shortTitle}
        active={activeStationId === kauffmann.id}
        visible={showMarkers && !hideLabels}
        highContrast={highContrast}
        onSelect={() => onSelectStation(kauffmann.id)}
      />
    </group>
  );
}
