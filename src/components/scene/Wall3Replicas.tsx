import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { LightingMode } from '../../types/museum';
import { useMonolithicMarblePbr, usePbrTextureSet } from '../../utils/pbrTextures';
import { getProceduralCanvasTexture } from '../../utils/proceduralTextures';

const FLUTE_ANGLES_12 = Array.from({ length: 12 }, (_, i) => (i * Math.PI * 2) / 12);
const GUILLOCHE_XS_FRONT = Array.from({ length: 11 }, (_, i) => -0.25 + i * 0.05);
const GUILLOCHE_ZS_SIDE = Array.from({ length: 9 }, (_, i) => -0.2 + i * 0.05);
const GUILLOCHE_BACK_TOP = Array.from({ length: 11 }, (_, i) => -0.24 + i * 0.048);
const GUILLOCHE_BACK_SIDE = Array.from({ length: 10 }, (_, i) => 0.04 + i * 0.052);

function FlutedLouisXviLeg({
  position,
  goldMat,
  recessMat,
}: {
  position: [number, number, number];
  goldMat: THREE.MeshStandardMaterial;
  recessMat: THREE.MeshStandardMaterial;
}) {
  return (
    <group position={position}>
      {/* Turned ball foot & ankle collar (64 segments) */}
      <mesh position={[0, 0.018, 0]} castShadow material={goldMat}>
        <cylinderGeometry args={[0.014, 0.011, 0.036, 64]} />
      </mesh>
      <mesh position={[0, 0.042, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow material={goldMat}>
        <torusGeometry args={[0.017, 0.006, 16, 64]} />
      </mesh>
      <mesh position={[0, 0.058, 0]} castShadow material={goldMat}>
        <cylinderGeometry args={[0.015, 0.018, 0.022, 64]} />
      </mesh>

      {/* Straight tapered fluted leg shaft (64 segments) + 12 carved flute ribs */}
      <mesh position={[0, 0.175, 0]} castShadow receiveShadow material={recessMat}>
        <cylinderGeometry args={[0.027, 0.016, 0.215, 64]} />
      </mesh>
      {FLUTE_ANGLES_12.map((ang) => (
        <mesh
          key={ang}
          position={[Math.cos(ang) * 0.022, 0.175, Math.sin(ang) * 0.022]}
          rotation={[
            Math.sin(ang) * -0.05,
            0,
            Math.cos(ang) * 0.05,
          ]}
          castShadow
          material={goldMat}
        >
          <cylinderGeometry args={[0.0032, 0.0022, 0.205, 16]} />
        </mesh>
      ))}

      {/* Upper beaded collar & Ionic necking */}
      <mesh position={[0, 0.292, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow material={goldMat}>
        <torusGeometry args={[0.029, 0.007, 16, 64]} />
      </mesh>
      <mesh position={[0, 0.312, 0]} castShadow material={goldMat}>
        <cylinderGeometry args={[0.033, 0.026, 0.03, 64]} />
      </mesh>
      <mesh position={[0, 0.334, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow material={goldMat}>
        <torusGeometry args={[0.032, 0.0065, 16, 64]} />
      </mesh>
    </group>
  );
}

function CornerRosetteBlock({
  position,
  frontFaceZ = 1,
  sideFaceX = 1,
  goldMat,
  recessMat,
}: {
  position: [number, number, number];
  frontFaceZ?: number;
  sideFaceX?: number;
  goldMat: THREE.MeshStandardMaterial;
  recessMat: THREE.MeshStandardMaterial;
}) {
  return (
    <group position={position}>
      <mesh castShadow receiveShadow material={goldMat}>
        <boxGeometry args={[0.072, 0.072, 0.072]} />
      </mesh>
      {/* Front & outer carved rosette medallions (64 segments) */}
      <mesh
        position={[0, 0, frontFaceZ * 0.038]}
        rotation={[Math.PI / 2, 0, 0]}
        material={recessMat}
      >
        <cylinderGeometry args={[0.024, 0.024, 0.006, 64]} />
      </mesh>
      <mesh
        position={[0, 0, frontFaceZ * 0.042]}
        rotation={[Math.PI / 2, 0, 0]}
        material={goldMat}
      >
        <cylinderGeometry args={[0.011, 0.015, 0.008, 64]} />
      </mesh>
      <mesh
        position={[sideFaceX * 0.038, 0, 0]}
        rotation={[0, 0, Math.PI / 2]}
        material={recessMat}
      >
        <cylinderGeometry args={[0.024, 0.024, 0.006, 64]} />
      </mesh>
      <mesh
        position={[sideFaceX * 0.042, 0, 0]}
        rotation={[0, 0, Math.PI / 2]}
        material={goldMat}
      >
        <cylinderGeometry args={[0.011, 0.015, 0.008, 64]} />
      </mesh>
    </group>
  );
}

/**
 * Historical 3D replica of Georges Jacob's giltwood Fauteuil (Met Inv. 07.225.107, 1788)
 * built with 64-segment classical geometry and custom cream-gold floral silk damask texture.
 */
export function GeorgesJacobArmchairReplica({
  position = [0, 0, 0],
  rotationY = -Math.PI * 0.44,
}: {
  position?: [number, number, number];
  rotationY?: number;
}) {
  const plasterTex = usePbrTextureSet('plastered_wall_02', 2, 2);
  const damaskTex = useMemo(() => getProceduralCanvasTexture('jacob-silk-damask'), []);

  const { goldMat, recessMat, silkMat } = useMemo(() => {
    const gold = new THREE.MeshStandardMaterial({
      color: '#D5AF59',
      metalness: 0.78,
      roughness: 0.3,
      normalMap: plasterTex.nor,
      normalScale: new THREE.Vector2(0.08, 0.08),
    });
    const recess = new THREE.MeshStandardMaterial({
      color: '#B28A39',
      metalness: 0.74,
      roughness: 0.36,
      normalMap: plasterTex.nor,
      normalScale: new THREE.Vector2(0.1, 0.1),
    });
    const silk = new THREE.MeshPhysicalMaterial({
      map: damaskTex,
      roughness: 0.6,
      metalness: 0.02,
      sheen: 0.75,
      sheenRoughness: 0.55,
      sheenColor: new THREE.Color('#FFF4C8'),
    });
    return { goldMat: gold, recessMat: recess, silkMat: silk };
  }, [damaskTex, plasterTex.nor]);

  const armGeometries = useMemo(() => {
    const createArm = (sideSign: number) => {
      const armCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sideSign * 0.295, 0.615, 0.23),
        new THREE.Vector3(sideSign * 0.305, 0.628, 0.08),
        new THREE.Vector3(sideSign * 0.295, 0.66, -0.1),
        new THREE.Vector3(sideSign * 0.285, 0.725, -0.24),
      ]);
      return new THREE.TubeGeometry(armCurve, 64, 0.022, 24, false);
    };
    const createFrontSupport = (sideSign: number) => {
      const supportCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sideSign * 0.295, 0.415, 0.255),
        new THREE.Vector3(sideSign * 0.295, 0.505, 0.245),
        new THREE.Vector3(sideSign * 0.295, 0.585, 0.235),
        new THREE.Vector3(sideSign * 0.295, 0.615, 0.228),
      ]);
      return new THREE.TubeGeometry(supportCurve, 64, 0.02, 24, false);
    };
    return {
      leftArm: createArm(-1),
      rightArm: createArm(1),
      leftSupport: createFrontSupport(-1),
      rightSupport: createFrontSupport(1),
    };
  }, []);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* 4 Straight Tapered Fluted Legs (y = 0..0.345) */}
      <FlutedLouisXviLeg position={[-0.295, 0, 0.255]} goldMat={goldMat} recessMat={recessMat} />
      <FlutedLouisXviLeg position={[0.295, 0, 0.255]} goldMat={goldMat} recessMat={recessMat} />
      <FlutedLouisXviLeg position={[-0.285, 0, -0.24]} goldMat={goldMat} recessMat={recessMat} />
      <FlutedLouisXviLeg position={[0.285, 0, -0.24]} goldMat={goldMat} recessMat={recessMat} />

      {/* 4 Carved Corner Rosette Blocks (y = 0.345..0.417) */}
      <CornerRosetteBlock position={[-0.295, 0.381, 0.255]} frontFaceZ={1} sideFaceX={-1} goldMat={goldMat} recessMat={recessMat} />
      <CornerRosetteBlock position={[0.295, 0.381, 0.255]} frontFaceZ={1} sideFaceX={1} goldMat={goldMat} recessMat={recessMat} />
      <CornerRosetteBlock position={[-0.285, 0.381, -0.24]} frontFaceZ={-1} sideFaceX={-1} goldMat={goldMat} recessMat={recessMat} />
      <CornerRosetteBlock position={[0.285, 0.381, -0.24]} frontFaceZ={-1} sideFaceX={1} goldMat={goldMat} recessMat={recessMat} />

      {/* Carved Giltwood Seat Apron Rails + Guilloche Medallion Frieze */}
      <mesh position={[0, 0.38, 0.26]} castShadow receiveShadow material={goldMat}>
        <boxGeometry args={[0.54, 0.068, 0.044]} />
      </mesh>
      <mesh position={[0, 0.38, -0.245]} castShadow receiveShadow material={goldMat}>
        <boxGeometry args={[0.52, 0.068, 0.044]} />
      </mesh>
      <mesh position={[-0.29, 0.38, 0.008]} castShadow receiveShadow material={goldMat}>
        <boxGeometry args={[0.044, 0.068, 0.45]} />
      </mesh>
      <mesh position={[0.29, 0.38, 0.008]} castShadow receiveShadow material={goldMat}>
        <boxGeometry args={[0.044, 0.068, 0.45]} />
      </mesh>

      {/* Guilloche carved rings along front & side apron rails */}
      {GUILLOCHE_XS_FRONT.map((gx) => (
        <mesh
          key={`gf-${gx}`}
          position={[gx, 0.38, 0.285]}
          material={recessMat}
        >
          <torusGeometry args={[0.015, 0.0042, 14, 64]} />
        </mesh>
      ))}
      {GUILLOCHE_ZS_SIDE.map((gz) => (
        <group key={`gs-${gz}`}>
          <mesh
            position={[-0.314, 0.38, gz]}
            rotation={[0, Math.PI / 2, 0]}
            material={recessMat}
          >
            <torusGeometry args={[0.015, 0.0042, 14, 64]} />
          </mesh>
          <mesh
            position={[0.314, 0.38, gz]}
            rotation={[0, Math.PI / 2, 0]}
            material={recessMat}
          >
            <torusGeometry args={[0.015, 0.0042, 14, 64]} />
          </mesh>
        </group>
      ))}

      {/* Upholstered Silk Damask Seat Deck & Plump Removable Seat Cushion */}
      <mesh position={[0, 0.425, 0.008]} castShadow receiveShadow material={silkMat}>
        <boxGeometry args={[0.57, 0.05, 0.5]} />
      </mesh>
      <mesh position={[0, 0.478, 0.012]} castShadow receiveShadow material={silkMat}>
        <boxGeometry args={[0.55, 0.072, 0.48]} />
      </mesh>
      {/* Rounded 64-segment cushion bolster edges & piping cord */}
      <mesh position={[0, 0.478, 0.252]} rotation={[0, 0, Math.PI / 2]} castShadow material={silkMat}>
        <cylinderGeometry args={[0.036, 0.036, 0.55, 64]} />
      </mesh>
      <mesh position={[-0.275, 0.478, 0.012]} rotation={[Math.PI / 2, 0, 0]} castShadow material={silkMat}>
        <cylinderGeometry args={[0.036, 0.036, 0.48, 64]} />
      </mesh>
      <mesh position={[0.275, 0.478, 0.012]} rotation={[Math.PI / 2, 0, 0]} castShadow material={silkMat}>
        <cylinderGeometry args={[0.036, 0.036, 0.48, 64]} />
      </mesh>
      {/* Golden silk cushion piping */}
      <mesh position={[0, 0.514, 0.25]} rotation={[0, 0, Math.PI / 2]} material={goldMat}>
        <cylinderGeometry args={[0.005, 0.005, 0.56, 32]} />
      </mesh>

      {/* Fluted Front Arm Posts, Swept Gilded Armrests, Ionic Volute Scrolls & Silk Manchettes */}
      <mesh geometry={armGeometries.leftArm} castShadow material={goldMat} />
      <mesh geometry={armGeometries.rightArm} castShadow material={goldMat} />
      <mesh geometry={armGeometries.leftSupport} castShadow material={goldMat} />
      <mesh geometry={armGeometries.rightSupport} castShadow material={goldMat} />

      {[-1, 1].map((side) => (
        <group key={`arm-${side}`}>
          {/* Carved Ionic Volute Scroll Handrest (64 segments) */}
          <mesh
            position={[side * 0.295, 0.625, 0.245]}
            rotation={[0, 0, Math.PI / 2]}
            castShadow
            material={goldMat}
          >
            <cylinderGeometry args={[0.025, 0.025, 0.044, 64]} />
          </mesh>
          <mesh
            position={[side * 0.318, 0.625, 0.245]}
            rotation={[0, Math.PI / 2, 0]}
            material={recessMat}
          >
            <torusGeometry args={[0.015, 0.004, 14, 64]} />
          </mesh>

          {/* Upholstered Damask Arm Pad (Manchette) */}
          <mesh
            position={[side * 0.3, 0.642, 0.06]}
            rotation={[Math.PI / 2 + 0.08, 0, 0]}
            castShadow
            material={silkMat}
          >
            <cylinderGeometry args={[0.026, 0.028, 0.23, 64]} />
          </mesh>
        </group>
      ))}

      {/* Rectangular Carved Giltwood Backrest a la Reine (tilted -0.13 rad backward) */}
      <group position={[0, 0.42, -0.24]} rotation={[-0.13, 0, 0]}>
        {/* Outer stepped giltwood frame */}
        <mesh position={[-0.28, 0.285, 0]} castShadow receiveShadow material={goldMat}>
          <boxGeometry args={[0.05, 0.59, 0.046]} />
        </mesh>
        <mesh position={[0.28, 0.285, 0]} castShadow receiveShadow material={goldMat}>
          <boxGeometry args={[0.05, 0.59, 0.046]} />
        </mesh>
        <mesh position={[0, 0.56, 0]} castShadow receiveShadow material={goldMat}>
          <boxGeometry args={[0.61, 0.052, 0.048]} />
        </mesh>
        <mesh position={[0, 0.03, 0]} castShadow receiveShadow material={goldMat}>
          <boxGeometry args={[0.56, 0.04, 0.042]} />
        </mesh>

        {/* Carved backrest top & side guilloche rings */}
        {GUILLOCHE_BACK_TOP.map((gx) => (
          <mesh key={`bt-${gx}`} position={[gx, 0.56, 0.026]} material={recessMat}>
            <torusGeometry args={[0.013, 0.0038, 12, 64]} />
          </mesh>
        ))}
        {GUILLOCHE_BACK_SIDE.map((gy) => (
          <group key={`bs-${gy}`}>
            <mesh position={[-0.28, gy, 0.025]} material={recessMat}>
              <torusGeometry args={[0.012, 0.0036, 12, 64]} />
            </mesh>
            <mesh position={[0.28, gy, 0.025]} material={recessMat}>
              <torusGeometry args={[0.012, 0.0036, 12, 64]} />
            </mesh>
          </group>
        ))}

        {/* Upholstered Cream-Gold Floral Silk Damask Backrest Panel */}
        <mesh position={[0, 0.295, 0.006]} castShadow receiveShadow material={silkMat}>
          <boxGeometry args={[0.51, 0.49, 0.042]} />
        </mesh>
      </group>
    </group>
  );
}

const SWAG_BASE_ANGLES = [0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2];
const TRIPOD_ANGLES = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];
const FOUR_ARM_ANGLES = [
  Math.PI / 4,
  (Math.PI * 3) / 4,
  (Math.PI * 5) / 4,
  (Math.PI * 7) / 4,
];
const PETAL_CUP_ANGLES = Array.from({ length: 12 }, (_, i) => (i * Math.PI * 2) / 12);

/**
 * Historical 3D replica of Luigi Valadier's five-light porphyry & gilt-bronze candelabra
 * (Met Inv. 1994.14.1, .2, Rome 1774) mounted above the y = 0.60 marble pedestal.
 */
export function ValadierCandelabraReplica({
  lightingMode,
  phaseOffset = 0,
}: {
  lightingMode: LightingMode;
  phaseOffset?: number;
}) {
  const marble = useMonolithicMarblePbr();
  const porphyryTexture = useMemo(() => getProceduralCanvasTexture('red-porphyry'), []);
  const lightRef = useRef<THREE.PointLight>(null);
  const isEvening = lightingMode === 'candlelight';

  useFrame(({ clock }) => {
    if (!lightRef.current) return;
    if (!isEvening) {
      lightRef.current.intensity = THREE.MathUtils.lerp(lightRef.current.intensity, 0.0, 0.12);
      return;
    }
    const t = clock.getElapsedTime() + phaseOffset;
    const target = 2.6 + Math.sin(t * 6.5) * 0.32;
    lightRef.current.intensity = THREE.MathUtils.lerp(
      lightRef.current.intensity,
      target,
      0.12
    );
  });

  const { porphyryMat, giltBronzeMat, giltAccentMat, candleMat, flameMat } = useMemo(() => {
    const porphyry = new THREE.MeshStandardMaterial({
      map: porphyryTexture,
      normalMap: marble.nor,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughnessMap: marble.rough,
      roughness: 0.26,
      metalness: 0.06,
    });
    const gilt = new THREE.MeshStandardMaterial({
      color: '#D5AE56',
      metalness: 0.86,
      roughness: 0.24,
    });
    const accent = new THREE.MeshStandardMaterial({
      color: '#B98E38',
      metalness: 0.84,
      roughness: 0.3,
    });
    const wax = new THREE.MeshStandardMaterial({
      color: '#F5EFE1',
      roughness: 0.65,
      metalness: 0.0,
    });
    const flame = new THREE.MeshStandardMaterial({
      color: '#FFE6A8',
      emissive: '#FFAA3B',
      emissiveIntensity: 0.35,
      roughness: 0.2,
    });
    return {
      porphyryMat: porphyry,
      giltBronzeMat: gilt,
      giltAccentMat: accent,
      candleMat: wax,
      flameMat: flame,
    };
  }, [marble.nor, marble.rough, porphyryTexture]);

  flameMat.emissiveIntensity = isEvening ? 3.2 : 0.35;

  const {
    balusterGeo,
    swagGeo,
    clawFootGeo,
    armScrollGeo,
    armTendrilGeo,
    armTipPos,
  } = useMemo(() => {
    // Turned classical baluster shaft profile (y = 0.985..1.355)
    const lathePts = [
      new THREE.Vector2(0.11, 0.0),
      new THREE.Vector2(0.085, 0.025),
      new THREE.Vector2(0.052, 0.06),
      new THREE.Vector2(0.068, 0.14),
      new THREE.Vector2(0.072, 0.2),
      new THREE.Vector2(0.044, 0.29),
      new THREE.Vector2(0.062, 0.35),
      new THREE.Vector2(0.135, 0.37),
    ];
    const baluster = new THREE.LatheGeometry(lathePts, 64);

    // Draped gilt-bronze swag garland along drum face
    const swagCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.112, 0.94, 0.112),
      new THREE.Vector3(-0.07, 0.87, 0.148),
      new THREE.Vector3(0.0, 0.835, 0.165),
      new THREE.Vector3(0.07, 0.87, 0.148),
      new THREE.Vector3(0.112, 0.94, 0.112),
    ]);
    const swag = new THREE.TubeGeometry(swagCurve, 64, 0.008, 16, false);

    // Sculpted claw/volute support foot at tripod base
    const clawCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.048, 1.03, 0),
      new THREE.Vector3(0.105, 1.01, 0),
      new THREE.Vector3(0.122, 0.992, 0),
      new THREE.Vector3(0.085, 0.992, 0),
    ]);
    const claw = new THREE.TubeGeometry(clawCurve, 32, 0.011, 16, false);

    // Graceful double-curved S/U scroll candle arm (origin at calyx y = 1.48)
    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.045, 1.47, 0),
      new THREE.Vector3(0.115, 1.565, 0),
      new THREE.Vector3(0.175, 1.53, 0),
      new THREE.Vector3(0.215, 1.445, 0),
      new THREE.Vector3(0.258, 1.48, 0),
      new THREE.Vector3(0.265, 1.57, 0),
    ]);
    const armScroll = new THREE.TubeGeometry(armCurve, 64, 0.013, 24, false);

    // Inner acanthus scroll tendril hugging the arm
    const tendrilCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.05, 1.49, 0),
      new THREE.Vector3(0.105, 1.585, 0),
      new THREE.Vector3(0.155, 1.56, 0),
    ]);
    const tendril = new THREE.TubeGeometry(tendrilCurve, 32, 0.008, 14, false);

    return {
      balusterGeo: baluster,
      swagGeo: swag,
      clawFootGeo: claw,
      armScrollGeo: armScroll,
      armTendrilGeo: tendril,
      armTipPos: [0.265, 1.57, 0] as [number, number, number],
    };
  }, []);

  const renderCandleCup = (cx: number, cy: number, cz: number) => (
    <group position={[cx, cy, cz]}>
      {/* Flared acanthus petal drip-cup (64 segments) */}
      <mesh position={[0, 0.025, 0]} castShadow material={giltBronzeMat}>
        <cylinderGeometry args={[0.048, 0.022, 0.05, 64]} />
      </mesh>
      <mesh position={[0, 0.052, 0]} rotation={[Math.PI / 2, 0, 0]} material={giltBronzeMat}>
        <torusGeometry args={[0.049, 0.005, 14, 64]} />
      </mesh>
      {PETAL_CUP_ANGLES.map((ang) => (
        <mesh
          key={`pc-${ang}`}
          position={[Math.cos(ang) * 0.036, 0.032, Math.sin(ang) * 0.036]}
          rotation={[0, -ang, 0.35]}
          material={giltAccentMat}
        >
          <boxGeometry args={[0.008, 0.042, 0.014]} />
        </mesh>
      ))}
      {/* Beeswax candle & teardrop flame */}
      <mesh position={[0, 0.078, 0]} castShadow material={candleMat}>
        <cylinderGeometry args={[0.015, 0.016, 0.06, 32]} />
      </mesh>
      <mesh position={[0, 0.122, 0]} material={flameMat}>
        <coneGeometry args={[0.008, 0.028, 32]} />
      </mesh>
    </group>
  );

  return (
    <group>
      {/* Octagonal Gilt-Bronze Plinth (y = 0.60..0.655) */}
      <mesh position={[0, 0.6275, 0]} castShadow receiveShadow material={giltBronzeMat}>
        <cylinderGeometry args={[0.208, 0.212, 0.055, 8]} />
      </mesh>

      {/* Profiled Dark-Red Imperial Porphyry Lower Base & Laurel Ring (64 segments) */}
      <mesh position={[0, 0.678, 0]} castShadow receiveShadow material={porphyryMat}>
        <cylinderGeometry args={[0.168, 0.184, 0.046, 64]} />
      </mesh>
      <mesh position={[0, 0.712, 0]} castShadow material={giltBronzeMat}>
        <cylinderGeometry args={[0.164, 0.172, 0.024, 64]} />
      </mesh>
      <mesh position={[0, 0.726, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow material={giltAccentMat}>
        <torusGeometry args={[0.165, 0.011, 20, 64]} />
      </mesh>

      {/* Tall Red Imperial Porphyry Cylinder Drum (y = 0.73..0.985, 64 segments) */}
      <mesh position={[0, 0.858, 0]} castShadow receiveShadow material={porphyryMat}>
        <cylinderGeometry args={[0.156, 0.16, 0.255, 64]} />
      </mesh>

      {/* 4 Draped Gilt-Bronze Swag Garlands & Rosette Ribbons around Porphyry Drum */}
      {SWAG_BASE_ANGLES.map((ang) => (
        <group key={`swag-${ang}`} rotation={[0, ang, 0]}>
          <mesh geometry={swagGeo} castShadow material={giltBronzeMat} />
          <mesh position={[0.112, 0.945, 0.112]} rotation={[0, Math.PI / 4, Math.PI / 2]} material={giltAccentMat}>
            <cylinderGeometry args={[0.013, 0.013, 0.012, 32]} />
          </mesh>
          <mesh position={[0.114, 0.895, 0.114]} material={giltBronzeMat}>
            <boxGeometry args={[0.014, 0.07, 0.014]} />
          </mesh>
        </group>
      ))}

      {/* Upper Porphyry Drum Cornice Ring (64 segments) */}
      <mesh position={[0, 0.986, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow material={giltBronzeMat}>
        <torusGeometry args={[0.158, 0.011, 20, 64]} />
      </mesh>

      {/* Turned Porphyry Baluster Shaft (LatheGeometry, 64 segments) */}
      <mesh position={[0, 0.985, 0]} geometry={balusterGeo} castShadow receiveShadow material={porphyryMat} />

      {/* 3 Sculpted Gilt-Bronze Claw/Volute Feet & Support Caryatid Struts at 120 deg */}
      {TRIPOD_ANGLES.map((ang) => (
        <group key={`tripod-${ang}`} rotation={[0, ang, 0]}>
          <mesh geometry={clawFootGeo} castShadow material={giltBronzeMat} />
          <mesh position={[0.095, 1.19, 0]} rotation={[0, 0, -0.09]} castShadow material={giltBronzeMat}>
            <cylinderGeometry args={[0.017, 0.022, 0.34, 64]} />
          </mesh>
          <mesh position={[0.112, 1.32, 0]} rotation={[0, 0, -0.35]} castShadow material={giltAccentMat}>
            <cylinderGeometry args={[0.012, 0.016, 0.11, 32]} />
          </mesh>
        </group>
      ))}

      {/* Upper Red Porphyry Tazza Bowl (y = 1.34..1.43, 64 segments) */}
      <mesh position={[0, 1.385, 0]} castShadow receiveShadow material={porphyryMat}>
        <cylinderGeometry args={[0.158, 0.095, 0.085, 64]} />
      </mesh>
      <mesh position={[0, 1.43, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow material={giltBronzeMat}>
        <torusGeometry args={[0.158, 0.012, 20, 64]} />
      </mesh>
      {/* 3 Gilt-Bronze Lion-Mask Drop Rings on Tazza Bowl */}
      {TRIPOD_ANGLES.map((ang) => (
        <group key={`mask-${ang}`} rotation={[0, ang + Math.PI / 3, 0]}>
          <mesh position={[0.145, 1.39, 0]} rotation={[0, Math.PI / 2, 0]} material={giltAccentMat}>
            <cylinderGeometry args={[0.016, 0.016, 0.015, 32]} />
          </mesh>
          <mesh position={[0.154, 1.372, 0]} rotation={[0, Math.PI / 2, 0]} material={giltBronzeMat}>
            <torusGeometry args={[0.013, 0.0035, 14, 64]} />
          </mesh>
        </group>
      ))}

      {/* Sculpted Gilt-Bronze Acanthus Calyx Crown (y = 1.43..1.53) */}
      <mesh position={[0, 1.48, 0]} castShadow material={giltBronzeMat}>
        <cylinderGeometry args={[0.068, 0.095, 0.095, 64]} />
      </mesh>

      {/* 4 Curved Gilt-Bronze Scroll Candle Arms (45-deg offset for optimal silhouette) */}
      {FOUR_ARM_ANGLES.map((ang) => (
        <group key={`arm-${ang}`} rotation={[0, ang, 0]}>
          <mesh geometry={armScrollGeo} castShadow material={giltBronzeMat} />
          <mesh geometry={armTendrilGeo} castShadow material={giltAccentMat} />
          {renderCandleCup(armTipPos[0], armTipPos[1], armTipPos[2])}
        </group>
      ))}

      {/* 1 Raised Central Fluted Gilt-Bronze Candle Nozzle (5th light) */}
      <mesh position={[0, 1.59, 0]} castShadow material={giltBronzeMat}>
        <cylinderGeometry args={[0.022, 0.036, 0.14, 64]} />
      </mesh>
      {renderCandleCup(0, 1.66, 0)}

      {/* Warm Candlelight Glow (active in evening mode, off in daylight so zero floor spots appear) */}
      <pointLight
        ref={lightRef}
        position={[0, 1.88, 0]}
        color="#FFC470"
        intensity={isEvening ? 2.6 : 0.0}
        distance={5.5}
        decay={1.8}
      />
    </group>
  );
}
