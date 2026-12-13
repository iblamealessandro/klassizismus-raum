import type { ExhibitStation, LightingMode, StationId } from '../../types/museum';
import { usePbrTextureSet } from '../../utils/pbrTextures';
import { FramedArtwork } from './FramedArtwork';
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

function MiniColumnOrders({ onSelectGate }: { onSelectGate: () => void }) {
  const marble = usePbrTextureSet('marble_01', 1, 1);

  return (
    <group
      position={[-5.95, 1.55, -0.25]}
      rotation={[0, Math.PI / 2, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelectGate();
      }}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Marble Wall Console Shelf */}
      <mesh position={[0, -0.04, 0.14]} castShadow receiveShadow>
        <boxGeometry args={[1.18, 0.08, 0.28]} />
        <meshStandardMaterial
          map={marble.diff}
          normalMap={marble.nor}
          roughnessMap={marble.rough}
          roughness={0.34}
        />
      </mesh>
      <mesh position={[-0.44, -0.14, 0.1]} castShadow>
        <boxGeometry args={[0.08, 0.14, 0.18]} />
        <meshStandardMaterial color="#DFD7C8" roughness={0.62} />
      </mesh>
      <mesh position={[0.44, -0.14, 0.1]} castShadow>
        <boxGeometry args={[0.08, 0.14, 0.18]} />
        <meshStandardMaterial color="#DFD7C8" roughness={0.62} />
      </mesh>

      {/* 1. Doric */}
      <group position={[-0.36, 0.4, 0.14]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.062, 0.072, 0.8, 16]} />
          <meshStandardMaterial map={marble.diff} normalMap={marble.nor} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.42, 0]}>
          <cylinderGeometry args={[0.085, 0.062, 0.05, 16]} />
          <meshStandardMaterial map={marble.diff} roughness={0.38} />
        </mesh>
        <mesh position={[0, 0.46, 0]}>
          <boxGeometry args={[0.19, 0.04, 0.19]} />
          <meshStandardMaterial map={marble.diff} roughness={0.38} />
        </mesh>
      </group>

      {/* 2. Ionic */}
      <group position={[0, 0.4, 0.14]}>
        <mesh position={[0, -0.37, 0]}>
          <cylinderGeometry args={[0.082, 0.092, 0.06, 16]} />
          <meshStandardMaterial map={marble.diff} roughness={0.38} />
        </mesh>
        <mesh castShadow>
          <cylinderGeometry args={[0.058, 0.066, 0.72, 16]} />
          <meshStandardMaterial map={marble.diff} normalMap={marble.nor} roughness={0.35} />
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
          <meshStandardMaterial map={marble.diff} roughness={0.38} />
        </mesh>
      </group>

      {/* 3. Corinthian */}
      <group position={[0.36, 0.4, 0.14]}>
        <mesh position={[0, -0.37, 0]}>
          <cylinderGeometry args={[0.082, 0.092, 0.06, 16]} />
          <meshStandardMaterial map={marble.diff} roughness={0.38} />
        </mesh>
        <mesh castShadow>
          <cylinderGeometry args={[0.056, 0.064, 0.68, 16]} />
          <meshStandardMaterial map={marble.diff} normalMap={marble.nor} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.38, 0]}>
          <cylinderGeometry args={[0.095, 0.058, 0.12, 14]} />
          <meshStandardMaterial color="#C4A05A" metalness={0.72} roughness={0.32} />
        </mesh>
        <mesh position={[0, 0.46, 0]}>
          <boxGeometry args={[0.2, 0.035, 0.2]} />
          <meshStandardMaterial map={marble.diff} roughness={0.38} />
        </mesh>
      </group>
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
  const marble = usePbrTextureSet('marble_01', 1, 1);
  const piranesi = stations.find((s) => s.id === 'piranesi-pantheon')!;
  const brandenburg = stations.find((s) => s.id === 'brandenburger-tor')!;

  return (
    <group>
      {/* Station 1: Piranesi Pantheon */}
      <FramedArtwork
        position={[-6.0, 2.15, -2.35]}
        rotationY={Math.PI / 2}
        width={1.54}
        height={1.1}
        imageUrl={piranesi.imageUrl}
        fallbackKey={piranesi.fallbackKey}
        lightingMode={lightingMode}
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

      {/* Companion Poly Haven Marble Bust on Fluted Column near Piranesi */}
      <group
        position={[-5.28, 0, -3.55]}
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
            map={marble.diff}
            normalMap={marble.nor}
            roughnessMap={marble.rough}
            roughness={0.34}
          />
        </mesh>
        <mesh position={[0, 0.53, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.17, 0.19, 0.86, 20]} />
          <meshStandardMaterial
            map={marble.diff}
            normalMap={marble.nor}
            roughnessMap={marble.rough}
            roughness={0.32}
          />
        </mesh>
        <mesh position={[0, 1.0, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.44, 0.08, 0.44]} />
          <meshStandardMaterial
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
          rotationY={Math.PI * 0.32}
        />
      </group>

      {/* Middle: 3 Classical Column Orders */}
      <MiniColumnOrders onSelectGate={() => onSelectStation(brandenburg.id)} />

      {/* Station 2: Brandenburger Tor 1796 Aquatinta + Sketchfab 3D Scan on Pedestal */}
      <FramedArtwork
        position={[-6.0, 2.28, 1.85]}
        rotationY={Math.PI / 2}
        width={1.62}
        height={1.12}
        imageUrl={brandenburg.imageUrl}
        fallbackKey={brandenburg.fallbackKey}
        lightingMode={lightingMode}
        onClick={() => onSelectStation(brandenburg.id)}
      />

      <group
        position={[-5.05, 0, 1.85]}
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
            map={marble.diff}
            normalMap={marble.nor}
            roughnessMap={marble.rough}
            roughness={0.34}
          />
        </mesh>
        <mesh position={[0, 0.46, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.8, 0.72, 1.32]} />
          <meshStandardMaterial
            map={marble.diff}
            normalMap={marble.nor}
            roughnessMap={marble.rough}
            roughness={0.32}
          />
        </mesh>
        <mesh position={[0, 0.85, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.88, 0.06, 1.4]} />
          <meshStandardMaterial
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
