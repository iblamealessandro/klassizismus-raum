import { useCallback, useMemo, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import type {
  ExhibitStation,
  GraphicsQuality,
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
import { MuseumPostProcessing } from './MuseumPostProcessing';
import { RoomArchitecture } from './RoomArchitecture';
import { ScenePrewarmer } from './ScenePrewarmer';
import { StationHotspot } from './StationHotspot';

interface MuseumCanvasProps {
  stations: ExhibitStation[];
  activeStationId: StationId | null;
  lightingMode: LightingMode;
  graphicsQuality: GraphicsQuality;
  desiredPosition: [number, number, number];
  desiredTarget: [number, number, number];
  desiredFov: number;
  transitionKey: number;
  isIntroActive: boolean;
  isModalOpen: boolean;
  highContrast: boolean;
  showMarkers: boolean;
  onSelectStation: (id: StationId) => void;
  onFocusPoint: (
    cameraPos: [number, number, number],
    lookTarget: [number, number, number],
    fov?: number
  ) => void;
  onOpenColumnOrders: () => void;
  onOpenWallText: () => void;
  onSelectMaterialSample: (id: MaterialSampleId) => void;
  onOpenAnalogDigital: () => void;
  onSelectSouthPlaque: () => void;
}

export function MuseumCanvas({
  stations,
  activeStationId,
  lightingMode,
  graphicsQuality,
  desiredPosition,
  desiredTarget,
  desiredFov,
  transitionKey,
  isIntroActive,
  isModalOpen,
  highContrast,
  showMarkers,
  onSelectStation,
  onFocusPoint,
  onOpenColumnOrders,
  onOpenWallText,
  onSelectMaterialSample,
  onOpenAnalogDigital,
  onSelectSouthPlaque,
}: MuseumCanvasProps) {
  const station8 = stations.find((s) => s.id === 'schadow-prinzessinnen')!;
  const station9 = stations.find((s) => s.id === 'kassettendecke')!;
  const hideLabels = isIntroActive || isModalOpen;
  const isEvening = lightingMode === 'candlelight';

  const [walkTarget, setWalkTarget] = useState<[number, number, number] | null>(null);
  const [walkLookTarget, setWalkLookTarget] = useState<[number, number, number] | null>(null);
  const [walkKey, setWalkKey] = useState(0);

  const handleWalkToFloorPoint = useCallback(
    (
      point: [number, number, number],
      lookTarget?: [number, number, number] | null
    ) => {
      setWalkTarget(point);
      setWalkLookTarget(lookTarget ?? null);
      setWalkKey((k) => k + 1);
    },
    []
  );

  // Shadow-casting Sun DirectionalLight outside South Casement Windows for GodraysPass
  const sunLight = useMemo(() => {
    const light = new THREE.DirectionalLight('#FFF1D4', 3.0);
    light.position.set(5.6, 4.7, 10.2);
    light.target.position.set(0.2, 0.6, -2.2);
    light.castShadow = true;
    light.shadow.autoUpdate = true;
    light.shadow.mapSize.set(2048, 2048);
    light.shadow.camera.left = -9;
    light.shadow.camera.right = 9;
    light.shadow.camera.top = 7;
    light.shadow.camera.bottom = -3;
    light.shadow.camera.near = 1;
    light.shadow.camera.far = 26;
    light.shadow.bias = -0.0004;
    light.shadow.normalBias = 0.018;
    light.shadow.camera.updateProjectionMatrix();
    light.updateMatrixWorld();
    light.target.updateMatrixWorld();
    return light;
  }, []);

  return (
    <div className="fixed inset-0 h-full w-full bg-[#181B20]">
      <Canvas
        shadows="percentage"
        dpr={graphicsQuality === 'high' ? [1, 1.5] : 1}
        camera={{ fov: 55, near: 0.1, far: 50, position: [0, 1.65, 3.2] }}
        gl={{
          antialias: false,
          powerPreference: 'high-performance',
          toneMapping: THREE.NoToneMapping,
          toneMappingExposure: 0.84,
        }}
      >
        <color
          attach="background"
          args={[isEvening ? '#121722' : '#D9E4EC']}
        />

        <primitive object={sunLight} />
        <primitive object={sunLight.target} />

        <LightingRig lightingMode={lightingMode} sunLight={sunLight} />

        <RoomArchitecture
          lightingMode={lightingMode}
          showMarkers={showMarkers}
          hideLabels={hideLabels}
          highContrast={highContrast}
          onFocusPoint={onFocusPoint}
          onWalkToFloorPoint={handleWalkToFloorPoint}
          onSelectSouthPlaque={onSelectSouthPlaque}
        />

        <ExhibitsWall1
          stations={stations}
          activeStationId={activeStationId}
          lightingMode={lightingMode}
          showMarkers={showMarkers}
          hideLabels={hideLabels}
          highContrast={highContrast}
          onSelectStation={onSelectStation}
          onFocusPoint={onFocusPoint}
          onOpenColumnOrders={onOpenColumnOrders}
        />

        <ExhibitsWall2
          stations={stations}
          activeStationId={activeStationId}
          lightingMode={lightingMode}
          showMarkers={showMarkers}
          hideLabels={hideLabels}
          highContrast={highContrast}
          onSelectStation={onSelectStation}
          onOpenWallText={onOpenWallText}
        />

        <ExhibitsWall3
          stations={stations}
          activeStationId={activeStationId}
          lightingMode={lightingMode}
          showMarkers={showMarkers}
          hideLabels={hideLabels}
          highContrast={highContrast}
          onSelectStation={onSelectStation}
          onFocusPoint={onFocusPoint}
          onSelectMaterialSample={onSelectMaterialSample}
          onOpenAnalogDigital={onOpenAnalogDigital}
        />

        <CenterPieces
          station8={station8}
          lightingMode={lightingMode}
          activeStationId={activeStationId}
          showMarkers={showMarkers}
          hideLabels={hideLabels}
          highContrast={highContrast}
          onSelectStation={onSelectStation}
          onFocusPoint={onFocusPoint}
        />

        {/* Station 9 Discreet Marker directly under the northern ceiling coffer rosette */}
        <StationHotspot
          position={station9.hotspotPosition}
          number={station9.number}
          label={station9.shortTitle}
          active={activeStationId === station9.id}
          visible={showMarkers && !hideLabels}
          highContrast={highContrast}
          onSelect={() => onSelectStation(station9.id)}
        />

        <CameraRig
          desiredPosition={desiredPosition}
          desiredTarget={desiredTarget}
          desiredFov={desiredFov}
          transitionKey={transitionKey}
          walkTarget={walkTarget}
          walkLookTarget={walkLookTarget}
          walkKey={walkKey}
          isIntroActive={isIntroActive}
          isModalOpen={isModalOpen}
        />

        <MuseumPostProcessing
          sunLight={sunLight}
          isEvening={isEvening}
          graphicsQuality={graphicsQuality}
        />

        <ScenePrewarmer />
      </Canvas>
    </div>
  );
}
