import { useMemo } from 'react';
import * as THREE from 'three';
import type { ExhibitStation, LightingMode, StationId } from '../../types/museum';
import { useMonolithicMarblePbr } from '../../utils/pbrTextures';
import { NormalizedGltfModel } from './NormalizedGltfModel';
import { StationHotspot } from './StationHotspot';

interface CenterPiecesProps {
  station8: ExhibitStation;
  lightingMode: LightingMode;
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

const noRaycast = () => null;

function PrinzessinnenFallback() {
  return (
    <group position={[0, 0.76, 0]}>
      <mesh position={[0, 0.032, 0]} castShadow receiveShadow raycast={noRaycast}>
        <boxGeometry args={[0.8, 0.064, 0.5]} />
        <meshStandardMaterial color="#F2EFE8" roughness={0.35} />
      </mesh>
      <mesh position={[-0.17, 0.82, 0]} castShadow receiveShadow raycast={noRaycast}>
        <cylinderGeometry args={[0.12, 0.16, 1.52, 32]} />
        <meshStandardMaterial color="#F4F1EA" roughness={0.38} />
      </mesh>
      <mesh position={[0.17, 0.78, 0]} castShadow receiveShadow raycast={noRaycast}>
        <cylinderGeometry args={[0.11, 0.15, 1.44, 32]} />
        <meshStandardMaterial color="#F4F1EA" roughness={0.38} />
      </mesh>
    </group>
  );
}

export function CenterPieces({
  station8,
  lightingMode,
  activeStationId,
  showMarkers,
  hideLabels,
  highContrast,
  onSelectStation,
  onFocusPoint,
}: CenterPiecesProps) {
  const marble = useMonolithicMarblePbr();
  const isEvening = lightingMode === 'candlelight';

  const { steleTarget, frontSpot, backSpot } = useMemo(() => {
    const target = new THREE.Object3D();
    target.position.set(0, 1.58, 0.55);
    target.updateMatrixWorld();

    const fSpot = new THREE.SpotLight('#FFF7EA', 2.6, 4.8, 0.62, 0.9, 1.4);
    fSpot.position.set(0, 3.45, 2.45);
    fSpot.target = target;
    fSpot.castShadow = false;
    fSpot.updateMatrixWorld();

    const bSpot = new THREE.SpotLight('#FFF7EA', 3.1, 4.8, 0.62, 0.9, 1.4);
    bSpot.position.set(0, 3.45, -1.35);
    bSpot.target = target;
    bSpot.castShadow = false;
    bSpot.updateMatrixWorld();

    return { steleTarget: target, frontSpot: fSpot, backSpot: bSpot };
  }, []);

  frontSpot.intensity = isEvening ? 2.4 : 2.6;
  backSpot.intensity = isEvening ? 2.4 : 3.1;

  return (
    <group>
      {/* Bilateral Gallery Lighting: Front AND Back of Schadow's Prinzessinnengruppe */}
      <primitive object={steleTarget} />
      <primitive object={frontSpot} />
      <primitive object={backSpot} />

      {/* Station 8: Sole Centered Sculpture at (x = 0, z = +0.55) on Alte-Nationalgalerie Dark Green-Gray Marble Pedestal */}
      <group position={[0, 0, 0.55]}>
        {/* Razor-Sharp Dark Greenish-Gray Marble Museum Pedestal (y = 0.00..0.7600) */}
        <group
          onClick={(e) => {
            e.stopPropagation();
            if (e.delta > 5) return;
            onFocusPoint([0, 1.65, 3.05], [0, 1.48, 0.55], 54);
          }}
        >
          {/* Base Foot Plinth (y = 0.00..0.09) */}
          <mesh position={[0, 0.045, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.04, 0.09, 0.76]} />
            <meshStandardMaterial
              color="#283330"
              map={marble.diff}
              normalMap={marble.nor}
              roughnessMap={marble.rough}
              roughness={0.26}
              metalness={0.04}
            />
          </mesh>
          {/* Lower Profiled Step (y = 0.09..0.14) */}
          <mesh position={[0, 0.115, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.96, 0.05, 0.68]} />
            <meshStandardMaterial
              color="#25302D"
              map={marble.diff}
              normalMap={marble.nor}
              roughnessMap={marble.rough}
              roughness={0.26}
              metalness={0.04}
            />
          </mesh>
          {/* Satin Gilt-Bronze Fillet Collar (y = 0.14..0.152) */}
          <mesh position={[0, 0.146, 0]} castShadow>
            <boxGeometry args={[0.93, 0.012, 0.65]} />
            <meshStandardMaterial color="#B99752" metalness={0.82} roughness={0.28} />
          </mesh>
          {/* Main Dark Silesian Green-Gray Marble Shaft (y = 0.152..0.695) */}
          <mesh position={[0, 0.4235, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.88, 0.543, 0.6]} />
            <meshStandardMaterial
              color="#2E3A37"
              map={marble.diff}
              normalMap={marble.nor}
              roughnessMap={marble.rough}
              roughness={0.22}
              metalness={0.04}
            />
          </mesh>
          {/* Upper Cornice Step (y = 0.695..0.720) */}
          <mesh position={[0, 0.7075, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.92, 0.025, 0.64]} />
            <meshStandardMaterial
              color="#27322F"
              map={marble.diff}
              normalMap={marble.nor}
              roughnessMap={marble.rough}
              roughness={0.24}
              metalness={0.04}
            />
          </mesh>
          {/* Top Cap Slab (y = 0.720..0.7600 exact flush seating plane for white marble plinth) */}
          <mesh position={[0, 0.74, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.9, 0.04, 0.62]} />
            <meshStandardMaterial
              color="#313E3A"
              map={marble.diff}
              normalMap={marble.nor}
              roughnessMap={marble.rough}
              roughness={0.2}
              metalness={0.04}
            />
          </mesh>
          {/* Mirrored Front & Back Satin-Brass Museum Plaques */}
          <mesh position={[0, 0.45, 0.304]}>
            <boxGeometry args={[0.38, 0.1, 0.01]} />
            <meshStandardMaterial color="#C4A05A" metalness={0.82} roughness={0.26} />
          </mesh>
          <mesh position={[0, 0.45, -0.304]}>
            <boxGeometry args={[0.38, 0.1, 0.01]} />
            <meshStandardMaterial color="#C4A05A" metalness={0.82} roughness={0.26} />
          </mesh>
        </group>

        {/* Schadow Prinzessinnengruppe 3D Marble Sculpture seated flush at y = 0.7600 */}
        <group>
          <NormalizedGltfModel
            url="/assets/models/custom/prinzessinnengruppe.glb"
            position={[0, 0.76, 0]}
            targetHeight={1.64}
            verticalAnchor="bottom"
            centerPlanarByBottomSliceRatio={0.035}
            rotationY={0}
            disableMeshRaycast
            fallback={<PrinzessinnenFallback />}
          />
          {/* Lightweight Click/Hover Hitbox covering the 3D Sculpture (opens Station 8) */}
          <mesh
            position={[0, 1.58, 0]}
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
            <boxGeometry args={[0.88, 1.64, 0.58]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
        </group>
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

      {/* Neoclassical Mahogany & Bordeaux Velvet Museum Bench (fully pass-through: no collision & noRaycast) */}
      <group position={[0, 0, 2.35]}>
        {[
          [-0.9, 0, -0.25],
          [0, 0, -0.25],
          [0.9, 0, -0.25],
          [-0.9, 0, 0.25],
          [0, 0, 0.25],
          [0.9, 0, 0.25],
        ].map(([lx, , lz], idx) => (
          <group key={idx} position={[lx, 0, lz]}>
            <mesh position={[0, 0.025, 0]} castShadow raycast={noRaycast}>
              <cylinderGeometry args={[0.023, 0.019, 0.05, 64]} />
              <meshStandardMaterial color="#C69D4B" metalness={0.85} roughness={0.24} />
            </mesh>
            <mesh position={[0, 0.195, 0]} castShadow receiveShadow raycast={noRaycast}>
              <cylinderGeometry args={[0.036, 0.023, 0.29, 64]} />
              <meshStandardMaterial color="#3B2216" roughness={0.42} />
            </mesh>
          </group>
        ))}

        <mesh position={[0, 0.378, 0]} castShadow receiveShadow raycast={noRaycast}>
          <boxGeometry args={[2.08, 0.075, 0.68]} />
          <meshStandardMaterial color="#3B2216" roughness={0.44} />
        </mesh>

        {[-0.9, 0, 0.9].map((rx) => (
          <group key={rx}>
            <mesh position={[rx, 0.378, 0.345]} rotation={[Math.PI / 2, 0, 0]} raycast={noRaycast}>
              <cylinderGeometry args={[0.028, 0.028, 0.014, 64]} />
              <meshStandardMaterial color="#C69D4B" metalness={0.84} roughness={0.26} />
            </mesh>
            <mesh position={[rx, 0.378, -0.345]} rotation={[Math.PI / 2, 0, 0]} raycast={noRaycast}>
              <cylinderGeometry args={[0.028, 0.028, 0.014, 64]} />
              <meshStandardMaterial color="#C69D4B" metalness={0.84} roughness={0.26} />
            </mesh>
          </group>
        ))}

        <mesh position={[0, 0.472, 0]} castShadow receiveShadow raycast={noRaycast}>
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
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow raycast={noRaycast}>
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
              <mesh key={bz} position={[0, 0, bz]} rotation={[Math.PI / 2, 0, 0]} raycast={noRaycast}>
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
