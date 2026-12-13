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
}

export function CenterPieces({
  station8,
  activeStationId,
  showMarkers,
  hideLabels,
  highContrast,
  onSelectStation,
}: CenterPiecesProps) {
  const marble = useMonolithicMarblePbr();
  const prinzessinnenTex = useArtworkTexture(
    station8.imageUrl,
    station8.fallbackKey
  );

  return (
    <group>
      {/* Station 8: Carrara Marble & Glass Exhibition Stele (shifted south to z = +0.35 so Wall 2 is never occluded) */}
      <group
        position={[-0.6, 0, 0.35]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectStation(station8.id);
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        {/* Stepped Carrara Marble Base Plinth (y = 0..0.82) */}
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
        {/* Brushed Brass Collar Molding */}
        <mesh position={[0, 0.835, 0]} castShadow>
          <boxGeometry args={[0.88, 0.03, 0.16]} />
          <meshStandardMaterial color="#C4A05A" metalness={0.82} roughness={0.26} />
        </mesh>

        {/* Museum Glass & Slim Antique Brass Frame Stele (y = 0.85..2.09) */}
        <group position={[0, 1.47, 0]}>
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

          {/* Protective Low-Reflection Museum Glass Panes (castShadow=false) */}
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

        {/* Engraved Brass Title Plate on Plinth Front */}
        <mesh position={[0, 0.56, 0.205]}>
          <boxGeometry args={[0.42, 0.12, 0.012]} />
          <meshStandardMaterial color="#C4A05A" metalness={0.8} roughness={0.26} />
        </mesh>
      </group>

      {/* Companion Classical Marble Statue Pedestal (x = +0.68, z = +0.35) */}
      <group
        position={[0.68, 0, 0.35]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectStation(station8.id);
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        {/* Stepped Carrara Marble Pedestal (y = 0..0.90) */}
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

      {/* Neoclassical Mahogany & Bordeaux Velvet Museum Bench (x = 0, z = +2.35) */}
      <group position={[0, 0, 2.35]}>
        {/* 6 Fluted Tapered Mahogany Legs with Turned Brass Sabots */}
        {[
          [-0.9, 0, -0.25],
          [0, 0, -0.25],
          [0.9, 0, -0.25],
          [-0.9, 0, 0.25],
          [0, 0, 0.25],
          [0.9, 0, 0.25],
        ].map(([lx, , lz], idx) => (
          <group key={idx} position={[lx, 0, lz]}>
            {/* Brass Sabot Foot (y = 0..0.05) */}
            <mesh position={[0, 0.025, 0]} castShadow>
              <cylinderGeometry args={[0.023, 0.019, 0.05, 14]} />
              <meshStandardMaterial color="#C69D4B" metalness={0.85} roughness={0.24} />
            </mesh>
            {/* Mahogany Leg (y = 0.05..0.34) */}
            <mesh position={[0, 0.195, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.036, 0.023, 0.29, 14]} />
              <meshStandardMaterial color="#3B2216" roughness={0.42} />
            </mesh>
          </group>
        ))}

        {/* Carved Mahogany Apron Frame (y = 0.34..0.415) */}
        <mesh position={[0, 0.378, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.08, 0.075, 0.68]} />
          <meshStandardMaterial color="#3B2216" roughness={0.44} />
        </mesh>

        {/* Gilded Brass Rosettes & Trim along Apron */}
        {[-0.9, 0, 0.9].map((rx) => (
          <group key={rx}>
            <mesh position={[rx, 0.378, 0.345]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.028, 0.028, 0.014, 16]} />
              <meshStandardMaterial color="#C69D4B" metalness={0.84} roughness={0.26} />
            </mesh>
            <mesh position={[rx, 0.378, -0.345]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.028, 0.028, 0.014, 16]} />
              <meshStandardMaterial color="#C69D4B" metalness={0.84} roughness={0.26} />
            </mesh>
          </group>
        ))}

        {/* Plush Bordeaux Velvet Cushion (y = 0.415..0.53) */}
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

        {/* Cylindrical Bordeaux Velvet Bolsters with Gilded End Buttons */}
        {[-0.94, 0.94].map((bx) => (
          <group key={bx} position={[bx, 0.57, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.072, 0.072, 0.58, 20]} />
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
                <cylinderGeometry args={[0.02, 0.02, 0.015, 12]} />
                <meshStandardMaterial color="#C69D4B" metalness={0.85} roughness={0.25} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
    </group>
  );
}
