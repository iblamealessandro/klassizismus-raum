import type { ExhibitStation, StationId } from '../../types/museum';
import { useMonolithicMarblePbr } from '../../utils/pbrTextures';
import { useArtworkTexture } from '../../utils/proceduralTextures';
import { NormalizedGltfModel } from './NormalizedGltfModel';
import { StationHotspot } from './StationHotspot';

interface CenterPiecesProps {
  station8: ExhibitStation;
  activeStationId: StationId | null;
  showMarkers: boolean;
  hideLabels: boolean;
  highContrast: boolean;
  onSelectStation: (id: StationId) => void;
  onFocusPoint: (
    cameraPos: [number, number, number],
    lookTarget: [number, number, number],
    fov?: number
  ) => void;
}

export function CenterPieces({
  station8,
  activeStationId,
  showMarkers,
  hideLabels,
  highContrast,
  onSelectStation,
  onFocusPoint,
}: CenterPiecesProps) {
  const marble = useMonolithicMarblePbr();
  const prinzessinnenTex = useArtworkTexture(
    station8.imageUrl,
    station8.fallbackKey
  );

  return (
    <group>
      {/* Station 8: Carrara Marble & Glass Exhibition Stele */}
      <group position={[-0.6, 0, 0.35]}>
        {/* Lower Stepped Carrara Marble Base Plinth (y = 0..0.84): focuses view WITHOUT opening right panel */}
        <group
          onClick={(e) => {
            e.stopPropagation();
            if (e.delta > 5) return;
            onFocusPoint([-0.55, 1.65, 2.65], [-0.6, 1.42, 0.35], 50);
          }}
        >
          <mesh position={[0, 0.05, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.04, 0.1, 0.5]} />
            <meshStandardMaterial
              color="#F2EDE4"
              map={marble.diff}
              normalMap={marble.nor}
              roughnessMap={marble.rough}
              roughness={0.34}
            />
          </mesh>
          <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.92, 0.68, 0.4]} />
            <meshStandardMaterial
              color="#EEE8DD"
              map={marble.diff}
              normalMap={marble.nor}
              roughnessMap={marble.rough}
              roughness={0.32}
            />
          </mesh>
          <mesh position={[0, 0.8, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.98, 0.04, 0.44]} />
            <meshStandardMaterial
              color="#F4EFE6"
              map={marble.diff}
              normalMap={marble.nor}
              roughnessMap={marble.rough}
              roughness={0.28}
            />
          </mesh>
          <mesh position={[0, 0.835, 0]} castShadow>
            <boxGeometry args={[0.88, 0.03, 0.16]} />
            <meshStandardMaterial color="#C4A05A" metalness={0.82} roughness={0.26} />
          </mesh>
          <mesh position={[0, 0.56, 0.205]}>
            <boxGeometry args={[0.42, 0.12, 0.012]} />
            <meshStandardMaterial color="#C4A05A" metalness={0.8} roughness={0.26} />
          </mesh>
        </group>

        {/* Museum Glass & Slim Antique Brass Frame Stele (y = 0.85..2.09): framed print opens Station 8 */}
        <group
          position={[0, 1.47, 0]}
          onClick={(e) => {
            e.stopPropagation();
            if (e.delta > 5) return;
            onSelectStation(station8.id);
          }}
          onPointerEnter={(e) => {
            e.stopPropagation();
            document.body.style.cursor = 'pointer';
          }}
          onPointerLeave={() => {
            document.body.style.cursor = 'auto';
          }}
        >
          {/* Left & Right Brass Posts */}
          {[-0.41, 0.41].map((px) => (
            <mesh key={px} position={[px, 0, 0]} castShadow>
              <boxGeometry args={[0.036, 1.24, 0.06]} />
              <meshStandardMaterial color="#C4A05A" metalness={0.82} roughness={0.25} />
            </mesh>
          ))}
          {/* Top & Bottom Brass Rails */}
          <mesh position={[0, 0.605, 0]} castShadow>
            <boxGeometry args={[0.856, 0.036, 0.06]} />
            <meshStandardMaterial color="#C4A05A" metalness={0.82} roughness={0.25} />
          </mesh>
          <mesh position={[0, -0.605, 0]} castShadow>
            <boxGeometry args={[0.856, 0.036, 0.06]} />
            <meshStandardMaterial color="#C4A05A" metalness={0.82} roughness={0.25} />
          </mesh>

          {/* Inner Cream Archival Backing Board */}
          <mesh position={[0, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.78, 1.17, 0.022]} />
            <meshStandardMaterial color="#EAE3D6" roughness={0.82} />
          </mesh>

          {/* Double-Sided High-Res Museum Print of Schadow's Prinzessinnengruppe */}
          <mesh position={[0, 0, 0.013]}>
            <planeGeometry args={[0.68, 1.04]} />
            <meshStandardMaterial map={prinzessinnenTex} roughness={0.44} />
          </mesh>
          <mesh position={[0, 0, -0.013]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[0.68, 1.04]} />
            <meshStandardMaterial map={prinzessinnenTex} roughness={0.44} />
          </mesh>

          {/* Protective Low-Reflection Museum Glass Panes */}
          <mesh position={[0, 0, 0]} castShadow={false}>
            <boxGeometry args={[0.79, 1.18, 0.038]} />
            <meshPhysicalMaterial
              color="#E6EEF5"
              transparent
              opacity={0.03}
              roughness={0.05}
              metalness={0.05}
              depthWrite={false}
            />
          </mesh>
        </group>
      </group>

      {/* Companion Classical Marble Statue Pedestal: focuses view WITHOUT opening ExhibitCardPanel */}
      <group
        position={[0.68, 0, 0.35]}
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta > 5) return;
          onFocusPoint([0.68, 1.65, 2.65], [0.68, 1.45, 0.35], 50);
        }}
      >
        <mesh position={[0, 0.05, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.8, 0.1, 0.8]} />
          <meshStandardMaterial
            color="#F2EDE4"
            map={marble.diff}
            normalMap={marble.nor}
            roughnessMap={marble.rough}
            roughness={0.34}
          />
        </mesh>
        <mesh position={[0, 0.47, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.66, 0.74, 0.66]} />
          <meshStandardMaterial
            color="#EEE8DD"
            map={marble.diff}
            normalMap={marble.nor}
            roughnessMap={marble.rough}
            roughness={0.32}
          />
        </mesh>
        <mesh position={[0, 0.87, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.74, 0.06, 0.74]} />
          <meshStandardMaterial
            color="#F4EFE6"
            map={marble.diff}
            normalMap={marble.nor}
            roughnessMap={marble.rough}
            roughness={0.28}
          />
        </mesh>

        {/* Sketchfab Real 3D Scan: Canova's Terpsichore Lyran (CC0, Cleveland Museum of Art) */}
        <NormalizedGltfModel
          url="/assets/models/sketchfab/classical-statue.glb"
          position={[0, 0.9, 0]}
          targetHeight={1.32}
          targetMaxPlanarSpan={0.62}
          verticalAnchor="bottom"
          rotationY={-0.2}
          fallback={
            <NormalizedGltfModel
              url="/assets/models/marble_bust_01/marble_bust_01_1k.gltf"
              position={[0, 0.9, 0]}
              targetHeight={0.65}
              verticalAnchor="bottom"
            />
          }
        />
      </group>

      <StationHotspot
        position={station8.hotspotPosition}
        number={station8.number}
        label={station8.shortTitle}
        active={activeStationId === station8.id}
        visible={showMarkers && !hideLabels}
        highContrast={highContrast}
        onSelect={() => onSelectStation(station8.id)}
      />

      {/* Neoclassical Mahogany & Bordeaux Velvet Museum Bench (64-segment roundings, blocks floor click-through) */}
      <group
        position={[0, 0, 2.35]}
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta > 5) return;
          onFocusPoint([0, 1.65, 3.35], [0, 1.15, 0.8], 52);
        }}
      >
        {[
          [-0.9, 0, -0.25],
          [0, 0, -0.25],
          [0.9, 0, -0.25],
          [-0.9, 0, 0.25],
          [0, 0, 0.25],
          [0.9, 0, 0.25],
        ].map(([lx, , lz], idx) => (
          <group key={idx} position={[lx, 0, lz]}>
            <mesh position={[0, 0.025, 0]} castShadow>
              <cylinderGeometry args={[0.023, 0.019, 0.05, 64]} />
              <meshStandardMaterial color="#C69D4B" metalness={0.85} roughness={0.24} />
            </mesh>
            <mesh position={[0, 0.195, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.036, 0.023, 0.29, 64]} />
              <meshStandardMaterial color="#3B2216" roughness={0.42} />
            </mesh>
          </group>
        ))}

        <mesh position={[0, 0.378, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.08, 0.075, 0.68]} />
          <meshStandardMaterial color="#3B2216" roughness={0.44} />
        </mesh>

        {[-0.9, 0, 0.9].map((rx) => (
          <group key={rx}>
            <mesh position={[rx, 0.378, 0.345]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.028, 0.028, 0.014, 64]} />
              <meshStandardMaterial color="#C69D4B" metalness={0.84} roughness={0.26} />
            </mesh>
            <mesh position={[rx, 0.378, -0.345]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.028, 0.028, 0.014, 64]} />
              <meshStandardMaterial color="#C69D4B" metalness={0.84} roughness={0.26} />
            </mesh>
          </group>
        ))}

        <mesh position={[0, 0.472, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.04, 0.115, 0.65]} />
          <meshPhysicalMaterial
            color="#5E1F28"
            roughness={0.86}
            sheen={0.75}
            sheenRoughness={0.6}
            sheenColor="#9D4552"
          />
        </mesh>

        {[-0.94, 0.94].map((bx) => (
          <group key={bx} position={[bx, 0.57, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.072, 0.072, 0.58, 64]} />
              <meshPhysicalMaterial
                color="#5E1F28"
                roughness={0.86}
                sheen={0.75}
                sheenRoughness={0.6}
                sheenColor="#9D4552"
              />
            </mesh>
            {[-0.295, 0.295].map((bz) => (
              <mesh key={bz} position={[0, 0, bz]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.02, 0.02, 0.015, 64]} />
                <meshStandardMaterial color="#C69D4B" metalness={0.85} roughness={0.25} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
    </group>
  );
}
