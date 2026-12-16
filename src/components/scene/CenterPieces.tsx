import { useEffect, useMemo } from 'react';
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
import { NormalizedGltfModel } from './NormalizedGltfModel';
import { StationHotspot } from './StationHotspot';

interface CenterPiecesProps {
  station8: ExhibitStation;
  lightingMode: LightingMode;
  graphicsQuality: GraphicsQuality;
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
        <cylinderGeometry args={[0.12, 0.16, 1.52, 24]} />
        <meshStandardMaterial color="#F4F1EA" roughness={0.38} />
      </mesh>
      <mesh position={[0.17, 0.78, 0]} castShadow receiveShadow raycast={noRaycast}>
        <cylinderGeometry args={[0.11, 0.15, 1.44, 24]} />
        <meshStandardMaterial color="#F4F1EA" roughness={0.38} />
      </mesh>
    </group>
  );
}

export function CenterPieces({
  station8,
  lightingMode,
  graphicsQuality,
  activeStationId,
  showMarkers,
  hideLabels,
  highContrast,
  onSelectStation,
  onFocusPoint,
}: CenterPiecesProps) {
  const marble = useMonolithicMarblePbr();
  const isEvening = lightingMode === 'candlelight';
  const isHigh = graphicsQuality === 'high';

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

  const mergedCenter = useMemo(() => {
    // 1. Pedestal Marble (5 parts -> 1 mesh)
    const pedestalMarbleGeo = mergeOwnedGeometries([
      transformGeometry(new THREE.BoxGeometry(1.04, 0.09, 0.76), [0, 0.045, 0], [0, 0, 0], '#283330'),
      transformGeometry(new THREE.BoxGeometry(0.96, 0.05, 0.68), [0, 0.115, 0], [0, 0, 0], '#25302D'),
      transformGeometry(new THREE.BoxGeometry(0.88, 0.543, 0.6), [0, 0.4235, 0], [0, 0, 0], '#2E3A37'),
      transformGeometry(new THREE.BoxGeometry(0.92, 0.025, 0.64), [0, 0.7075, 0], [0, 0, 0], '#27322F'),
      transformGeometry(new THREE.BoxGeometry(0.9, 0.04, 0.62), [0, 0.74, 0], [0, 0, 0], '#313E3A'),
    ]);

    // 2. Pedestal Brass (collar + 2 plaques -> 1 mesh, no castShadow)
    const pedestalBrassGeo = mergeOwnedGeometries([
      transformGeometry(new THREE.BoxGeometry(0.93, 0.012, 0.65), [0, 0.146, 0], [0, 0, 0], '#B99752'),
      transformGeometry(new THREE.BoxGeometry(0.38, 0.1, 0.01), [0, 0.45, 0.304], [0, 0, 0], '#C4A05A'),
      transformGeometry(new THREE.BoxGeometry(0.38, 0.1, 0.01), [0, 0.45, -0.304], [0, 0, 0], '#C4A05A'),
    ]);

    // 3. Museum Bench (26 meshes -> 3 meshes)
    const benchWoodParts: THREE.BufferGeometry[] = [
      transformGeometry(new THREE.BoxGeometry(2.08, 0.075, 0.68), [0, 0.378, 0]),
    ];
    const benchBrassParts: THREE.BufferGeometry[] = [];
    for (const [lx, , lz] of [
      [-0.9, 0, -0.25],
      [0, 0, -0.25],
      [0.9, 0, -0.25],
      [-0.9, 0, 0.25],
      [0, 0, 0.25],
      [0.9, 0, 0.25],
    ]) {
      benchBrassParts.push(
        transformGeometry(new THREE.CylinderGeometry(0.023, 0.019, 0.05, 24), [lx, 0.025, lz])
      );
      benchWoodParts.push(
        transformGeometry(new THREE.CylinderGeometry(0.036, 0.023, 0.29, 24), [lx, 0.195, lz])
      );
    }
    for (const rx of [-0.9, 0, 0.9]) {
      benchBrassParts.push(
        transformGeometry(
          new THREE.CylinderGeometry(0.028, 0.028, 0.014, 24),
          [rx, 0.378, 0.345],
          [Math.PI / 2, 0, 0]
        ),
        transformGeometry(
          new THREE.CylinderGeometry(0.028, 0.028, 0.014, 24),
          [rx, 0.378, -0.345],
          [Math.PI / 2, 0, 0]
        )
      );
    }
    for (const bx of [-0.94, 0.94]) {
      for (const bz of [-0.295, 0.295]) {
        benchBrassParts.push(
          transformGeometry(
            new THREE.CylinderGeometry(0.02, 0.02, 0.015, 24),
            [bx, 0.57, bz],
            [Math.PI / 2, 0, 0]
          )
        );
      }
    }

    const benchVelvetGeo = mergeOwnedGeometries([
      transformGeometry(new THREE.BoxGeometry(2.04, 0.115, 0.65), [0, 0.472, 0]),
      transformGeometry(new THREE.CylinderGeometry(0.072, 0.072, 0.58, 28), [-0.94, 0.57, 0], [Math.PI / 2, 0, 0]),
      transformGeometry(new THREE.CylinderGeometry(0.072, 0.072, 0.58, 28), [0.94, 0.57, 0], [Math.PI / 2, 0, 0]),
    ]);

    return {
      pedestalMarbleGeo,
      pedestalBrassGeo,
      benchWoodGeo: mergeOwnedGeometries(benchWoodParts),
      benchBrassGeo: mergeOwnedGeometries(benchBrassParts),
      benchVelvetGeo,
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(mergedCenter).forEach((geo) => geo.dispose());
    };
  }, [mergedCenter]);

  return (
    <group>
      {/* Bilateral Gallery Lighting for Prinzessinnengruppe (High mode only) */}
      {isHigh && (
        <>
          <primitive object={steleTarget} />
          <primitive object={frontSpot} />
          <primitive object={backSpot} />
        </>
      )}

      {/* Station 8: Centered Sculpture at (x = 0, z = +0.55) */}
      <group position={[0, 0, 0.55]}>
        <group
          onClick={(e) => {
            e.stopPropagation();
            if (e.delta > 5) return;
            onFocusPoint([0, 1.65, 3.05], [0, 1.48, 0.55], 54);
          }}
        >
          <mesh geometry={mergedCenter.pedestalMarbleGeo} castShadow receiveShadow>
            <meshStandardMaterial
              vertexColors
              map={marble.diff}
              normalMap={marble.nor}
              roughnessMap={marble.rough}
              roughness={0.23}
              metalness={0.04}
            />
          </mesh>
          <mesh geometry={mergedCenter.pedestalBrassGeo}>
            <meshStandardMaterial vertexColors metalness={0.82} roughness={0.27} />
          </mesh>
        </group>

        <group>
          <NormalizedGltfModel
            url="/assets/models/custom/prinzessinnengruppe.glb"
            position={[0, 0.76, 0]}
            targetHeight={1.64}
            verticalAnchor="bottom"
            centerPlanarByBottomSliceRatio={0.035}
            rotationY={0}
            graphicsQuality={graphicsQuality}
            disableMeshRaycast
            fallback={<PrinzessinnenFallback />}
          />
          {/* Invisible Hitbox (0 draw calls) */}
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
            <meshBasicMaterial visible={false} />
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

      {/* Merged Neoclassical Mahogany & Bordeaux Velvet Museum Bench */}
      <group position={[0, 0, 2.35]}>
        <mesh geometry={mergedCenter.benchWoodGeo} castShadow receiveShadow raycast={noRaycast}>
          <meshStandardMaterial color="#3B2216" roughness={0.43} />
        </mesh>
        <mesh geometry={mergedCenter.benchBrassGeo} raycast={noRaycast}>
          <meshStandardMaterial color="#C69D4B" metalness={0.85} roughness={0.25} />
        </mesh>
        <mesh geometry={mergedCenter.benchVelvetGeo} castShadow receiveShadow raycast={noRaycast}>
          {isHigh ? (
            <meshPhysicalMaterial
              color="#5E1F28"
              roughness={0.86}
              sheen={0.75}
              sheenRoughness={0.6}
              sheenColor="#9D4552"
            />
          ) : (
            <meshStandardMaterial color="#68232D" roughness={0.84} metalness={0.02} />
          )}
        </mesh>
      </group>
    </group>
  );
}
