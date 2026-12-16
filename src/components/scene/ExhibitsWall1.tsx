import { useEffect, useMemo, useState } from 'react';
import { Html } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type {
  ExhibitStation,
  GraphicsQuality,
  LightingMode,
  StationId,
} from '../../types/museum';
import {
  mergeOwnedGeometries,
  transformGeometry,
} from '../../utils/mergeStaticMeshes';
import { useMonolithicMarblePbr } from '../../utils/pbrTextures';
import { FramedArtwork } from './FramedArtwork';
import { InteractiveHintBadge } from './InteractiveHintBadge';
import { NormalizedGltfModel } from './NormalizedGltfModel';
import { StationHotspot } from './StationHotspot';

interface ExhibitsWall1Props {
  stations: ExhibitStation[];
  activeStationId: StationId | null;
  lightingMode: LightingMode;
  graphicsQuality: GraphicsQuality;
  showMarkers: boolean;
  hideLabels: boolean;
  highContrast: boolean;
  onSelectStation: (id: StationId) => void;
  onFocusPoint: (
    cameraPos: [number, number, number],
    lookTarget: [number, number, number],
    fov?: number
  ) => void;
  onOpenColumnOrders: () => void;
}

const noRaycast = () => null;

function MiniColumnOrders({
  showMarkers,
  hideLabels,
  highContrast,
  onOpenColumnOrders,
}: {
  showMarkers: boolean;
  hideLabels: boolean;
  highContrast: boolean;
  onOpenColumnOrders: () => void;
}) {
  const { invalidate } = useThree();
  const marble = useMonolithicMarblePbr();
  const [hovered, setHovered] = useState(false);

  const { marbleGeo, corbelGeo, goldGeo } = useMemo(() => {
    const marbleParts: THREE.BufferGeometry[] = [
      transformGeometry(new THREE.BoxGeometry(1.18, 0.08, 0.28), [0, -0.04, 0.14], [0, 0, 0], '#EFEAE0'),
      // 1. Doric
      transformGeometry(new THREE.CylinderGeometry(0.062, 0.072, 0.8, 28), [-0.36, 0.4, 0.14], [0, 0, 0], '#F2ECE1'),
      transformGeometry(new THREE.CylinderGeometry(0.085, 0.062, 0.05, 28), [-0.36, 0.82, 0.14], [0, 0, 0], '#F2ECE1'),
      transformGeometry(new THREE.BoxGeometry(0.19, 0.04, 0.19), [-0.36, 0.86, 0.14], [0, 0, 0], '#F2ECE1'),
      // 2. Ionic
      transformGeometry(new THREE.CylinderGeometry(0.082, 0.092, 0.06, 28), [0, 0.03, 0.14], [0, 0, 0], '#F2ECE1'),
      transformGeometry(new THREE.CylinderGeometry(0.058, 0.066, 0.72, 28), [0, 0.4, 0.14], [0, 0, 0], '#F2ECE1'),
      transformGeometry(new THREE.BoxGeometry(0.2, 0.035, 0.16), [0, 0.84, 0.14], [0, 0, 0], '#F2ECE1'),
      // 3. Corinthian
      transformGeometry(new THREE.CylinderGeometry(0.082, 0.092, 0.06, 28), [0.36, 0.03, 0.14], [0, 0, 0], '#F2ECE1'),
      transformGeometry(new THREE.CylinderGeometry(0.056, 0.064, 0.68, 28), [0.36, 0.4, 0.14], [0, 0, 0], '#F2ECE1'),
      transformGeometry(new THREE.BoxGeometry(0.2, 0.035, 0.2), [0.36, 0.86, 0.14], [0, 0, 0], '#F2ECE1'),
    ];

    const corbelParts: THREE.BufferGeometry[] = [
      transformGeometry(new THREE.BoxGeometry(0.08, 0.14, 0.18), [-0.44, -0.14, 0.1]),
      transformGeometry(new THREE.BoxGeometry(0.08, 0.14, 0.18), [0.44, -0.14, 0.1]),
    ];

    const goldParts: THREE.BufferGeometry[] = [
      transformGeometry(new THREE.CylinderGeometry(0.036, 0.036, 0.09, 24), [-0.07, 0.79, 0.14], [Math.PI / 2, 0, 0]),
      transformGeometry(new THREE.CylinderGeometry(0.036, 0.036, 0.09, 24), [0.07, 0.79, 0.14], [Math.PI / 2, 0, 0]),
      transformGeometry(new THREE.CylinderGeometry(0.095, 0.058, 0.12, 24), [0.36, 0.78, 0.14]),
    ];

    return {
      marbleGeo: mergeOwnedGeometries(marbleParts),
      corbelGeo: mergeOwnedGeometries(corbelParts),
      goldGeo: mergeOwnedGeometries(goldParts),
    };
  }, []);

  useEffect(() => {
    return () => {
      marbleGeo.dispose();
      corbelGeo.dispose();
      goldGeo.dispose();
    };
  }, [corbelGeo, goldGeo, marbleGeo]);

  return (
    <group position={[-5.96, 1.84, 0.0]} rotation={[0, Math.PI / 2, 0]}>
      {/* Invisible Hitbox (0 draw calls) */}
      <mesh
        position={[0, 0.36, 0.16]}
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta > 5) return;
          onOpenColumnOrders();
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
        <boxGeometry args={[1.1, 1.12, 0.38]} />
        <meshBasicMaterial visible={false} />
      </mesh>

      <mesh geometry={marbleGeo} castShadow receiveShadow raycast={noRaycast}>
        <meshStandardMaterial
          vertexColors
          map={marble.diff}
          normalMap={marble.nor}
          roughness={0.35}
        />
      </mesh>

      <mesh geometry={corbelGeo} raycast={noRaycast}>
        <meshStandardMaterial color="#DFD7C8" roughness={0.78} />
      </mesh>

      <mesh geometry={goldGeo} raycast={noRaycast}>
        <meshStandardMaterial color="#C4A05A" metalness={0.74} roughness={0.31} />
      </mesh>

      <InteractiveHintBadge
        position={[0, -0.24, 0.26]}
        label="Säulen anklicken"
        visible={showMarkers && !hideLabels}
        highContrast={highContrast}
        onClick={onOpenColumnOrders}
      />

      {hovered && (
        <Html
          position={[0, 1.02, 0.16]}
          center
          zIndexRange={[15, 0]}
          wrapperClass="r3f-tooltip-wrapper"
          style={{ pointerEvents: 'none' }}
        >
          <div className="pointer-events-none whitespace-nowrap rounded-md border border-[#B8965A]/70 bg-[#181B20]/92 px-2 py-0.5 text-[11px] font-semibold text-[#F7F4EE] shadow-lg select-none">
            Drei Säulenordnungen vergleichen
          </div>
        </Html>
      )}
    </group>
  );
}

function AlabasterGateFallback() {
  const colZ = [-0.46, -0.3, -0.15, 0.15, 0.3, 0.46];
  return (
    <group position={[0, 0.84, 0]}>
      <mesh position={[0, 0.03, 0]} castShadow>
        <boxGeometry args={[0.52, 0.06, 1.12]} />
        <meshStandardMaterial color="#EAE3D4" roughness={0.5} />
      </mesh>
      {[-0.12, 0.12].map((cx) =>
        colZ.map((cz) => (
          <mesh key={`${cx}-${cz}`} position={[cx, 0.24, cz]} castShadow>
            <cylinderGeometry args={[0.024, 0.03, 0.36, 16]} />
            <meshStandardMaterial color="#F6F2E9" roughness={0.45} />
          </mesh>
        ))
      )}
      <mesh position={[0, 0.46, 0]} castShadow>
        <boxGeometry args={[0.38, 0.08, 1.08]} />
        <meshStandardMaterial color="#EFEAE0" roughness={0.48} />
      </mesh>
      <mesh position={[0, 0.54, 0]} castShadow>
        <boxGeometry args={[0.28, 0.08, 0.42]} />
        <meshStandardMaterial color="#C4A05A" metalness={0.78} roughness={0.28} />
      </mesh>
    </group>
  );
}

export function ExhibitsWall1({
  stations,
  activeStationId,
  lightingMode,
  graphicsQuality,
  showMarkers,
  hideLabels,
  highContrast,
  onSelectStation,
  onFocusPoint,
  onOpenColumnOrders,
}: ExhibitsWall1Props) {
  const marble = useMonolithicMarblePbr();
  const piranesi = stations.find((s) => s.id === 'piranesi-pantheon')!;
  const brandenburg = stations.find((s) => s.id === 'brandenburger-tor')!;

  const { bustPedestalGeo, torPedestalGeo } = useMemo(() => {
    const bust = mergeOwnedGeometries([
      transformGeometry(new THREE.BoxGeometry(0.48, 0.09, 0.48), [0, 0.045, 0]),
      transformGeometry(new THREE.CylinderGeometry(0.17, 0.19, 0.72, 28), [0, 0.45, 0]),
      transformGeometry(new THREE.BoxGeometry(0.44, 0.07, 0.44), [0, 0.845, 0]),
    ]);
    const tor = mergeOwnedGeometries([
      transformGeometry(new THREE.BoxGeometry(0.92, 0.1, 1.44), [0, 0.05, 0], [0, 0, 0], '#F1ECE2'),
      transformGeometry(new THREE.BoxGeometry(0.8, 0.68, 1.32), [0, 0.44, 0], [0, 0, 0], '#EDE7DB'),
      transformGeometry(new THREE.BoxGeometry(0.88, 0.06, 1.4), [0, 0.81, 0], [0, 0, 0], '#F3EEE4'),
    ]);
    return { bustPedestalGeo: bust, torPedestalGeo: tor };
  }, []);

  useEffect(() => {
    return () => {
      bustPedestalGeo.dispose();
      torPedestalGeo.dispose();
    };
  }, [bustPedestalGeo, torPedestalGeo]);

  return (
    <group>
      {/* Wall 1 LEFT (z = +3.2): Station 1 - Piranesi Pantheon */}
      <FramedArtwork
        position={[-6.0, 2.36, 3.2]}
        rotationY={Math.PI / 2}
        width={1.54}
        height={1.1}
        imageUrl={piranesi.imageUrl}
        fallbackKey={piranesi.fallbackKey}
        lightingMode={lightingMode}
        tooltipLabel="Station 1: Pantheon in Rom"
        onClick={() => onSelectStation(piranesi.id)}
      />
      <StationHotspot
        position={piranesi.hotspotPosition}
        number={piranesi.number}
        label={piranesi.shortTitle}
        active={activeStationId === piranesi.id}
        visible={showMarkers && !hideLabels}
        highContrast={highContrast}
        onSelect={() => onSelectStation(piranesi.id)}
      />

      {/* Companion Marble Bust on Merged Column */}
      <group
        position={[-5.32, 0, 3.2]}
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta > 5) return;
          onFocusPoint([-2.8, 1.65, 3.2], [-5.32, 1.16, 3.2], 50);
        }}
      >
        <mesh geometry={bustPedestalGeo} castShadow receiveShadow>
          <meshStandardMaterial
            color="#F1ECE2"
            map={marble.diff}
            normalMap={marble.nor}
            roughnessMap={marble.rough}
            roughness={0.32}
          />
        </mesh>
        <NormalizedGltfModel
          url="/assets/models/marble_bust_01/marble_bust_01_1k.gltf"
          position={[0, 0.88, 0]}
          targetHeight={0.52}
          targetMaxPlanarSpan={0.36}
          verticalAnchor="bottom"
          rotationY={Math.PI / 2}
          graphicsQuality={graphicsQuality}
        />
      </group>

      {/* Wall 1 CENTER (z = 0.0): 3 Classical Column Orders */}
      <MiniColumnOrders
        showMarkers={showMarkers}
        hideLabels={hideLabels}
        highContrast={highContrast}
        onOpenColumnOrders={onOpenColumnOrders}
      />

      {/* Wall 1 RIGHT (z = -3.2): Station 2 - Brandenburger Tor */}
      <FramedArtwork
        position={[-6.0, 2.36, -3.2]}
        rotationY={Math.PI / 2}
        width={1.54}
        height={1.03}
        imageUrl={brandenburg.imageUrl}
        fallbackKey={brandenburg.fallbackKey}
        lightingMode={lightingMode}
        tooltipLabel="Station 2: Brandenburger Tor"
        onClick={() => onSelectStation(brandenburg.id)}
      />

      <group
        position={[-5.12, 0, -3.2]}
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta > 5) return;
          onFocusPoint([-2.6, 1.65, -3.2], [-5.12, 1.16, -3.2], 50);
        }}
      >
        <mesh geometry={torPedestalGeo} castShadow receiveShadow>
          <meshStandardMaterial
            vertexColors
            map={marble.diff}
            normalMap={marble.nor}
            roughnessMap={marble.rough}
            roughness={0.32}
          />
        </mesh>

        <NormalizedGltfModel
          url="/assets/models/sketchfab/brandenburger-tor.glb"
          position={[0, 0.84, 0]}
          targetHeight={0.62}
          targetMaxPlanarSpan={1.24}
          verticalAnchor="bottom"
          autoAlignWideAxisToZ
          graphicsQuality={graphicsQuality}
          fallback={<AlabasterGateFallback />}
        />
      </group>

      <StationHotspot
        position={brandenburg.hotspotPosition}
        number={brandenburg.number}
        label={brandenburg.shortTitle}
        active={activeStationId === brandenburg.id}
        visible={showMarkers && !hideLabels}
        highContrast={highContrast}
        onSelect={() => onSelectStation(brandenburg.id)}
      />
    </group>
  );
}
