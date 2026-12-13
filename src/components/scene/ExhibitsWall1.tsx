import { useState } from 'react';
import { Html } from '@react-three/drei';
import type { ExhibitStation, LightingMode, StationId } from '../../types/museum';
import { useMonolithicMarblePbr } from '../../utils/pbrTextures';
import { FramedArtwork } from './FramedArtwork';
import { InteractiveHintBadge } from './InteractiveHintBadge';
import { NormalizedGltfModel } from './NormalizedGltfModel';
import { StationHotspot } from './StationHotspot';

interface ExhibitsWall1Props {
  stations: ExhibitStation[];
  activeStationId: StationId | null;
  lightingMode: LightingMode;
  showMarkers: boolean;
  hideLabels: boolean;
  highContrast: boolean;
  onSelectStation: (id: StationId) => void;
}

function MiniColumnOrders({
  showMarkers,
  hideLabels,
  highContrast,
  onSelectGate,
}: {
  showMarkers: boolean;
  hideLabels: boolean;
  highContrast: boolean;
  onSelectGate: () => void;
}) {
  const marble = useMonolithicMarblePbr();
  const [hovered, setHovered] = useState(false);

  return (
    <group
      position={[-5.95, 1.55, 0.0]}
      rotation={[0, Math.PI / 2, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelectGate();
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
      {/* Marble Wall Console Shelf */}
      <mesh position={[0, -0.04, 0.14]} castShadow receiveShadow>
        <boxGeometry args={[1.18, 0.08, 0.28]} />
        <meshStandardMaterial
          color="#EFEAE0"
          map={marble.diff}
          normalMap={marble.nor}
          roughnessMap={marble.rough}
          roughness={0.34}
        />
      </mesh>
      <mesh position={[-0.44, -0.14, 0.1]} castShadow>
        <boxGeometry args={[0.08, 0.14, 0.18]} />
        <meshStandardMaterial color="#DFD7C8" roughness={0.78} />
      </mesh>
      <mesh position={[0.44, -0.14, 0.1]} castShadow>
        <boxGeometry args={[0.08, 0.14, 0.18]} />
        <meshStandardMaterial color="#DFD7C8" roughness={0.78} />
      </mesh>

      {/* 1. Doric */}
      <group position={[-0.36, 0.4, 0.14]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.062, 0.072, 0.8, 16]} />
          <meshStandardMaterial
            color="#F2ECE1"
            map={marble.diff}
            normalMap={marble.nor}
            roughness={0.35}
          />
        </mesh>
        <mesh position={[0, 0.42, 0]}>
          <cylinderGeometry args={[0.085, 0.062, 0.05, 16]} />
          <meshStandardMaterial color="#F2ECE1" map={marble.diff} roughness={0.38} />
        </mesh>
        <mesh position={[0, 0.46, 0]}>
          <boxGeometry args={[0.19, 0.04, 0.19]} />
          <meshStandardMaterial color="#F2ECE1" map={marble.diff} roughness={0.38} />
        </mesh>
      </group>

      {/* 2. Ionic */}
      <group position={[0, 0.4, 0.14]}>
        <mesh position={[0, -0.37, 0]}>
          <cylinderGeometry args={[0.082, 0.092, 0.06, 16]} />
          <meshStandardMaterial color="#F2ECE1" map={marble.diff} roughness={0.38} />
        </mesh>
        <mesh castShadow>
          <cylinderGeometry args={[0.058, 0.066, 0.72, 16]} />
          <meshStandardMaterial
            color="#F2ECE1"
            map={marble.diff}
            normalMap={marble.nor}
            roughness={0.35}
          />
        </mesh>
        <mesh position={[-0.07, 0.39, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.036, 0.036, 0.09, 14]} />
          <meshStandardMaterial color="#C4A05A" metalness={0.75} roughness={0.3} />
        </mesh>
        <mesh position={[0.07, 0.39, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.036, 0.036, 0.09, 14]} />
          <meshStandardMaterial color="#C4A05A" metalness={0.75} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.44, 0]}>
          <boxGeometry args={[0.2, 0.035, 0.16]} />
          <meshStandardMaterial color="#F2ECE1" map={marble.diff} roughness={0.38} />
        </mesh>
      </group>

      {/* 3. Corinthian */}
      <group position={[0.36, 0.4, 0.14]}>
        <mesh position={[0, -0.37, 0]}>
          <cylinderGeometry args={[0.082, 0.092, 0.06, 16]} />
          <meshStandardMaterial color="#F2ECE1" map={marble.diff} roughness={0.38} />
        </mesh>
        <mesh castShadow>
          <cylinderGeometry args={[0.056, 0.064, 0.68, 16]} />
          <meshStandardMaterial
            color="#F2ECE1"
            map={marble.diff}
            normalMap={marble.nor}
            roughness={0.35}
          />
        </mesh>
        <mesh position={[0, 0.38, 0]}>
          <cylinderGeometry args={[0.095, 0.058, 0.12, 14]} />
          <meshStandardMaterial color="#C4A05A" metalness={0.72} roughness={0.32} />
        </mesh>
        <mesh position={[0, 0.46, 0]}>
          <boxGeometry args={[0.2, 0.035, 0.2]} />
          <meshStandardMaterial color="#F2ECE1" map={marble.diff} roughness={0.38} />
        </mesh>
      </group>

      {/* Discreet Toggleable Click-Hint Badge */}
      <InteractiveHintBadge
        position={[0, -0.26, 0.22]}
        label="Säulen anklicken"
        visible={showMarkers && !hideLabels}
        highContrast={highContrast}
        onClick={onSelectGate}
      />

      {hovered && (
        <Html position={[0, 1.02, 0.16]} center zIndexRange={[15, 0]}>
          <div className="pointer-events-none whitespace-nowrap rounded-md border border-[#B8965A]/70 bg-[#181B20]/92 px-2 py-0.5 text-[11px] font-semibold text-[#F7F4EE] shadow-lg select-none">
            Dorisch, Ionisch, Korinthisch (Station 2)
          </div>
        </Html>
      )}
    </group>
  );
}

function AlabasterGateFallback() {
  const colZ = [-0.46, -0.3, -0.15, 0.15, 0.3, 0.46];
  return (
    <group position={[0, 0.88, 0]}>
      <mesh position={[0, 0.03, 0]} castShadow>
        <boxGeometry args={[0.52, 0.06, 1.12]} />
        <meshStandardMaterial color="#EAE3D4" roughness={0.5} />
      </mesh>
      {[-0.12, 0.12].map((cx) =>
        colZ.map((cz) => (
          <mesh key={`${cx}-${cz}`} position={[cx, 0.24, cz]} castShadow>
            <cylinderGeometry args={[0.024, 0.03, 0.36, 12]} />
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
  showMarkers,
  hideLabels,
  highContrast,
  onSelectStation,
}: ExhibitsWall1Props) {
  const marble = useMonolithicMarblePbr();
  const piranesi = stations.find((s) => s.id === 'piranesi-pantheon')!;
  const brandenburg = stations.find((s) => s.id === 'brandenburger-tor')!;

  return (
    <group>
      {/* Wall 1 LEFT (z = +2.55): Station 1 - Piranesi Pantheon + Companion Marble Bust */}
      <FramedArtwork
        position={[-6.0, 2.18, 2.55]}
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

      {/* Companion Poly Haven Marble Bust on Fluted Column near Piranesi (z = +3.65) */}
      <group
        position={[-5.28, 0, 3.65]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectStation(piranesi.id);
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh position={[0, 0.05, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.48, 0.1, 0.48]} />
          <meshStandardMaterial
            color="#F1ECE2"
            map={marble.diff}
            normalMap={marble.nor}
            roughnessMap={marble.rough}
            roughness={0.34}
          />
        </mesh>
        <mesh position={[0, 0.53, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.17, 0.19, 0.86, 20]} />
          <meshStandardMaterial
            color="#F1ECE2"
            map={marble.diff}
            normalMap={marble.nor}
            roughnessMap={marble.rough}
            roughness={0.32}
          />
        </mesh>
        <mesh position={[0, 1.0, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.44, 0.08, 0.44]} />
          <meshStandardMaterial
            color="#F1ECE2"
            map={marble.diff}
            normalMap={marble.nor}
            roughnessMap={marble.rough}
            roughness={0.3}
          />
        </mesh>
        <NormalizedGltfModel
          url="/assets/models/marble_bust_01/marble_bust_01_1k.gltf"
          position={[0, 1.04, 0]}
          targetHeight={0.56}
          targetMaxPlanarSpan={0.38}
          verticalAnchor="bottom"
          rotationY={Math.PI * 0.68}
        />
      </group>

      {/* Wall 1 CENTER (z = 0.0): 3 Classical Column Orders */}
      <MiniColumnOrders
        showMarkers={showMarkers}
        hideLabels={hideLabels}
        highContrast={highContrast}
        onSelectGate={() => onSelectStation(brandenburg.id)}
      />

      {/* Wall 1 RIGHT (z = -2.55, next to Wall 2): Station 2 - Brandenburger Tor 1796 Aquatinta + 3D Scan */}
      <FramedArtwork
        position={[-6.0, 2.28, -2.55]}
        rotationY={Math.PI / 2}
        width={1.62}
        height={1.12}
        imageUrl={brandenburg.imageUrl}
        fallbackKey={brandenburg.fallbackKey}
        lightingMode={lightingMode}
        tooltipLabel="Station 2: Brandenburger Tor"
        onClick={() => onSelectStation(brandenburg.id)}
      />

      <group
        position={[-5.05, 0, -2.55]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectStation(brandenburg.id);
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        {/* Stepped Carrara Marble Pedestal (y = 0..0.88) */}
        <mesh position={[0, 0.05, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.92, 0.1, 1.44]} />
          <meshStandardMaterial
            color="#F1ECE2"
            map={marble.diff}
            normalMap={marble.nor}
            roughnessMap={marble.rough}
            roughness={0.34}
          />
        </mesh>
        <mesh position={[0, 0.46, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.8, 0.72, 1.32]} />
          <meshStandardMaterial
            color="#EDE7DB"
            map={marble.diff}
            normalMap={marble.nor}
            roughnessMap={marble.rough}
            roughness={0.32}
          />
        </mesh>
        <mesh position={[0, 0.85, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.88, 0.06, 1.4]} />
          <meshStandardMaterial
            color="#F3EEE4"
            map={marble.diff}
            normalMap={marble.nor}
            roughnessMap={marble.rough}
            roughness={0.3}
          />
        </mesh>

        {/* Sketchfab 3D Scan: Brandenburg Gate */}
        <NormalizedGltfModel
          url="/assets/models/sketchfab/brandenburger-tor.glb"
          position={[0, 0.88, 0]}
          targetHeight={0.65}
          targetMaxPlanarSpan={1.24}
          verticalAnchor="bottom"
          autoAlignWideAxisToZ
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
