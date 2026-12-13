import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import type {
  ExhibitStation,
  LightingMode,
  MaterialSampleId,
  StationId,
} from '../../types/museum';
import { CameraRig } from './CameraRig';
import { CenterPieces } from './CenterPieces';
import { ExhibitsWall1 } from './ExhibitsWall1';
import { ExhibitsWall2 } from './ExhibitsWall2';
import { ExhibitsWall3 } from './ExhibitsWall3';
import { LightingRig } from './LightingRig';
import { RoomArchitecture } from './RoomArchitecture';
import { StationHotspot } from './StationHotspot';

interface MuseumCanvasProps {
  stations: ExhibitStation[];
  activeStationId: StationId | null;
  lightingMode: LightingMode;
  desiredPosition: [number, number, number];
  desiredTarget: [number, number, number];
  transitionKey: number;
  isIntroActive: boolean;
  isModalOpen: boolean;
  highContrast: boolean;
  onSelectStation: (id: StationId) => void;
  onOpenWallText: () => void;
  onSelectMaterialSample: (id: MaterialSampleId) => void;
  onOpenAnalogDigital: () => void;
}

export function MuseumCanvas({
  stations,
  activeStationId,
  lightingMode,
  desiredPosition,
  desiredTarget,
  transitionKey,
  isIntroActive,
  isModalOpen,
  highContrast,
  onSelectStation,
  onOpenWallText,
  onSelectMaterialSample,
  onOpenAnalogDigital,
}: MuseumCanvasProps) {
  const station8 = stations.find((s) => s.id === 'schadow-prinzessinnen')!;
  const station9 = stations.find((s) => s.id === 'kassettendecke')!;
  const hideLabels = isIntroActive || isModalOpen;

  return (
    <div className="fixed inset-0 h-full w-full bg-[#181B20]">
      <Canvas
        shadows
        dpr={[1, 1.75]}
        camera={{ fov: 70, near: 0.1, far: 45, position: [0, 1.75, 3.6] }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
      >
        <color
          attach="background"
          args={[lightingMode === 'daylight' ? '#2A343B' : '#181B20']}
        />

        <LightingRig lightingMode={lightingMode} />

        <RoomArchitecture
          onSelectCeiling={() => onSelectStation('kassettendecke')}
          onSelectWallText={onOpenWallText}
          highContrast={highContrast}
        />

        <ExhibitsWall1
          stations={stations}
          activeStationId={activeStationId}
          hideLabels={hideLabels}
          highContrast={highContrast}
          onSelectStation={onSelectStation}
        />

        <ExhibitsWall2
          stations={stations}
          activeStationId={activeStationId}
          hideLabels={hideLabels}
          highContrast={highContrast}
          onSelectStation={onSelectStation}
          onOpenWallText={onOpenWallText}
        />

        <ExhibitsWall3
          stations={stations}
          activeStationId={activeStationId}
          lightingMode={lightingMode}
          hideLabels={hideLabels}
          highContrast={highContrast}
          onSelectStation={onSelectStation}
          onSelectMaterialSample={onSelectMaterialSample}
          onOpenAnalogDigital={onOpenAnalogDigital}
        />

        <CenterPieces
          station8={station8}
          activeStationId={activeStationId}
          hideLabels={hideLabels}
          highContrast={highContrast}
          onSelectStation={onSelectStation}
        />

        {/* Station 9 Hotspot at Ceiling Plaque */}
        <StationHotspot
          position={station9.hotspotPosition}
          number={station9.number}
          label={station9.shortTitle}
          active={activeStationId === station9.id}
          hideLabels={hideLabels}
          highContrast={highContrast}
          onSelect={() => onSelectStation(station9.id)}
        />

        <CameraRig
          desiredPosition={desiredPosition}
          desiredTarget={desiredTarget}
          transitionKey={transitionKey}
          isIntroActive={isIntroActive}
          isModalOpen={isModalOpen}
        />
      </Canvas>
    </div>
  );
}
