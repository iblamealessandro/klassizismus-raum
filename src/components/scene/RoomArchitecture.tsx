import { useEffect, useMemo, useRef, useState } from 'react';
import { Html } from '@react-three/drei';
import { type ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { GraphicsQuality, LightingMode } from '../../types/museum';
import {
  mergeOwnedGeometries,
  transformGeometry,
  transformGeometryByMatrix,
} from '../../utils/mergeStaticMeshes';
import { useMonolithicMarblePbr, usePbrTextureSet } from '../../utils/pbrTextures';
import { getProceduralCanvasTexture } from '../../utils/proceduralTextures';
import { clampToValidWalkPoint, isValidWalkPoint } from '../../utils/walkBounds';

interface RoomArchitectureProps {
  lightingMode: LightingMode;
  graphicsQuality: GraphicsQuality;
  showMarkers: boolean;
  hideLabels: boolean;
  highContrast: boolean;
  onFocusPoint: (
    cameraPos: [number, number, number],
    lookTarget: [number, number, number],
    fov?: number
  ) => void;
  onWalkToFloorPoint: (
    point: [number, number, number],
    lookTarget?: [number, number, number] | null
  ) => void;
  onSelectSouthPlaque: () => void;
}

const WALL_COLOR = '#495D69';
const TRIM_COLOR = '#E6DFD2';
const FLUTE_RECESS_COLOR = '#CBC1B0';
const CEILING_COLOR = '#EAE3D6';
const GOLD_COLOR = '#C4A05A';

const PARQUET_NORMAL_SCALE = new THREE.Vector2(0.45, 0.45);
const WALL_NORMAL_SCALE = new THREE.Vector2(0.35, 0.35);
const TRIM_NORMAL_SCALE = new THREE.Vector2(0.14, 0.14);
const MOLDING_NORMAL_SCALE = new THREE.Vector2(0.12, 0.12);
const WINDOW_NORMAL_SCALE = new THREE.Vector2(0.2, 0.2);
const DOOR_NORMAL_SCALE = new THREE.Vector2(0.24, 0.24);

const noRaycast = () => null;

const OUTER_PETAL_ANGLES = Array.from({ length: 16 }, (_, i) => (i * Math.PI * 2) / 16);
const INNER_PETAL_ANGLES = Array.from({ length: 12 }, (_, i) => (i * Math.PI * 2) / 12);

function makeTransformMatrix(
  pos: [number, number, number],
  rot: [number, number, number] = [0, 0, 0]
): THREE.Matrix4 {
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion().setFromEuler(
    new THREE.Euler(rot[0], rot[1], rot[2], 'XYZ')
  );
  m.compose(new THREE.Vector3(...pos), q, new THREE.Vector3(1, 1, 1));
  return m;
}

export function RoomArchitecture({
  lightingMode,
  graphicsQuality,
  showMarkers,
  hideLabels,
  highContrast,
  onFocusPoint,
  onWalkToFloorPoint,
  onSelectSouthPlaque,
}: RoomArchitectureProps) {
  const { gl, invalidate } = useThree();
  const parquet = usePbrTextureSet('herringbone_parquet', 5, 4);
  const marble = useMonolithicMarblePbr();
  const wallPlaster = usePbrTextureSet('plastered_wall_02', 6, 3);
  const trimPlaster = usePbrTextureSet('plastered_wall_02', 12, 12);
  const doorPlaster = usePbrTextureSet('plastered_wall_02', 8, 14);
  const doorWoodTex = useMemo(() => getProceduralCanvasTexture('lacquered-door-wood'), []);
  const southPlaqueTex = useMemo(() => getProceduralCanvasTexture('south-plaque'), []);
  const daylightSkyTex = useMemo(() => getProceduralCanvasTexture('daylight-sky'), []);
  const eveningSkyTex = useMemo(() => getProceduralCanvasTexture('evening-sky'), []);

  const hoverMeshRef = useRef<THREE.Mesh>(null);
  const hoverMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const lastHoverMoveTimeRef = useRef(0);
  const pulseMeshRef = useRef<THREE.Mesh>(null);
  const pulseMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const clickPulseRef = useRef<{ x: number; z: number; startTime: number } | null>(null);
  const [plaqueHovered, setPlaqueHovered] = useState(false);
  const pointerDownPosRef = useRef<{ x: number; y: number } | null>(null);

  const isEvening = lightingMode === 'candlelight';

  const mergedArch = useMemo(() => {
    // 1. South Wall (7 cutout segments -> 1 mesh)
    const southWallParts: THREE.BufferGeometry[] = [
      transformGeometry(new THREE.BoxGeometry(1.87, 4.8, 0.22), [-5.285, 2.4, 5.11]),
      transformGeometry(new THREE.BoxGeometry(5.1, 4.8, 0.22), [0, 2.4, 5.11]),
      transformGeometry(new THREE.BoxGeometry(1.87, 4.8, 0.22), [5.285, 2.4, 5.11]),
      transformGeometry(new THREE.BoxGeometry(1.8, 0.92, 0.22), [-3.45, 0.46, 5.11]),
      transformGeometry(new THREE.BoxGeometry(1.8, 0.68, 0.22), [-3.45, 4.46, 5.11]),
      transformGeometry(new THREE.BoxGeometry(1.8, 0.92, 0.22), [3.45, 0.46, 5.11]),
      transformGeometry(new THREE.BoxGeometry(1.8, 0.68, 0.22), [3.45, 4.46, 5.11]),
    ];

    // 2. Both South Casement Windows
    const windowSillParts: THREE.BufferGeometry[] = [];
    const windowFrameParts: THREE.BufferGeometry[] = [];
    const windowRevealParts: THREE.BufferGeometry[] = [];
    const windowBrassParts: THREE.BufferGeometry[] = [];
    const windowGlassParts: THREE.BufferGeometry[] = [];
    const transomYs = [1.72, 2.52, 3.32];

    for (const wx of [-3.45, 3.45]) {
      const wz = 5.14;
      windowSillParts.push(
        transformGeometry(new THREE.BoxGeometry(1.98, 0.055, 0.48), [wx, 0.91, wz])
      );
      windowFrameParts.push(
        transformGeometry(new THREE.BoxGeometry(0.045, 3.2, 0.42), [wx - 0.89, 2.52, wz + 0.04]),
        transformGeometry(new THREE.BoxGeometry(0.045, 3.2, 0.42), [wx + 0.89, 2.52, wz + 0.04]),
        transformGeometry(new THREE.BoxGeometry(1.82, 0.045, 0.42), [wx, 4.11, wz + 0.04]),
        transformGeometry(new THREE.BoxGeometry(0.11, 3.34, 0.05), [wx - 0.96, 2.52, wz - 0.15]),
        transformGeometry(new THREE.BoxGeometry(0.11, 3.34, 0.05), [wx + 0.96, 2.52, wz - 0.15]),
        transformGeometry(new THREE.BoxGeometry(2.06, 0.13, 0.07), [wx, 4.19, wz - 0.15]),
        // Exterior sash stiles & rails (z = wz + 0.14)
        transformGeometry(new THREE.BoxGeometry(0.055, 3.16, 0.065), [wx - 0.84, 2.52, wz + 0.14]),
        transformGeometry(new THREE.BoxGeometry(0.055, 3.16, 0.065), [wx + 0.84, 2.52, wz + 0.14]),
        transformGeometry(new THREE.BoxGeometry(1.72, 0.055, 0.065), [wx, 4.06, wz + 0.14]),
        transformGeometry(new THREE.BoxGeometry(1.72, 0.065, 0.065), [wx, 0.96, wz + 0.14]),
        transformGeometry(new THREE.BoxGeometry(0.062, 3.14, 0.07), [wx, 2.52, wz + 0.14])
      );
      for (const ty of transomYs) {
        windowFrameParts.push(
          transformGeometry(new THREE.BoxGeometry(1.72, 0.042, 0.056), [wx, ty, wz + 0.14])
        );
      }
      windowRevealParts.push(
        transformGeometry(new THREE.BoxGeometry(0.015, 2.94, 0.24), [wx - 0.865, 2.52, wz - 0.02]),
        transformGeometry(new THREE.BoxGeometry(0.015, 2.94, 0.24), [wx + 0.865, 2.52, wz - 0.02])
      );
      windowBrassParts.push(
        transformGeometry(new THREE.CylinderGeometry(0.008, 0.008, 3.04, 16), [
          wx,
          2.52,
          wz + 0.1,
        ]),
        transformGeometry(
          new THREE.CylinderGeometry(0.009, 0.009, 0.11, 16),
          [wx, 1.56, wz + 0.082],
          [0, 0, 0.2]
        )
      );
      windowGlassParts.push(
        transformGeometry(new THREE.PlaneGeometry(1.64, 3.06), [wx, 2.52, wz + 0.15])
      );
    }

    // 3. Baseboards (5) + Dado Rails (3) + 9 outer coffer frames (36) -> 1 mesh
    const trimDetailParts: THREE.BufferGeometry[] = [
      transformGeometry(new THREE.BoxGeometry(12, 0.28, 0.04), [0, 0.14, -4.98]),
      transformGeometry(new THREE.BoxGeometry(4.92, 0.28, 0.04), [-3.54, 0.14, 4.98]),
      transformGeometry(new THREE.BoxGeometry(4.92, 0.28, 0.04), [3.54, 0.14, 4.98]),
      transformGeometry(new THREE.BoxGeometry(0.04, 0.28, 10), [-5.98, 0.14, 0]),
      transformGeometry(new THREE.BoxGeometry(0.04, 0.28, 10), [5.98, 0.14, 0]),
      transformGeometry(new THREE.BoxGeometry(12, 0.06, 0.03), [0, 0.85, -4.985]),
      transformGeometry(new THREE.BoxGeometry(0.03, 0.06, 10), [-5.985, 0.85, 0]),
      transformGeometry(new THREE.BoxGeometry(0.03, 0.06, 10), [5.985, 0.85, 0]),
    ];

    // 4. Crown cornice (4) + 8 main ceiling beams (12 boxes) -> 1 shadow-casting mesh
    const crownBeamParts: THREE.BufferGeometry[] = [
      transformGeometry(new THREE.BoxGeometry(12, 0.28, 0.16), [0, 4.66, -4.92]),
      transformGeometry(new THREE.BoxGeometry(12, 0.28, 0.16), [0, 4.66, 4.92]),
      transformGeometry(new THREE.BoxGeometry(0.16, 0.28, 10), [-5.92, 4.66, 0]),
      transformGeometry(new THREE.BoxGeometry(0.16, 0.28, 10), [5.92, 4.66, 0]),
    ];
    for (const bx of [-5.6, -1.8, 1.8, 5.6]) {
      crownBeamParts.push(
        transformGeometry(new THREE.BoxGeometry(0.42, 0.25, 10), [bx, 4.675, 0])
      );
    }
    for (const bz of [-4.6, -1.5, 1.5, 4.6]) {
      crownBeamParts.push(
        transformGeometry(new THREE.BoxGeometry(12, 0.25, 0.4), [0, 4.675, bz])
      );
    }

    // 5. Dentil Frieze (164 boxes -> 1 mesh, no shadow cast)
    const dentilParts: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 45; i += 1) {
      const dx = (i - 22) * 0.25;
      dentilParts.push(
        transformGeometry(new THREE.BoxGeometry(0.11, 0.06, 0.06), [dx, 4.5, -4.91]),
        transformGeometry(new THREE.BoxGeometry(0.11, 0.06, 0.06), [dx, 4.5, 4.91])
      );
    }
    for (let i = 0; i < 37; i += 1) {
      const dz = (i - 18) * 0.25;
      dentilParts.push(
        transformGeometry(new THREE.BoxGeometry(0.06, 0.06, 0.11), [-5.91, 4.5, dz]),
        transformGeometry(new THREE.BoxGeometry(0.06, 0.06, 0.11), [5.91, 4.5, dz])
      );
    }

    // 6. 16 Pilasters (176 meshes -> 3 meshes)
    const pilasterTrimParts: THREE.BufferGeometry[] = [];
    const pilasterFluteParts: THREE.BufferGeometry[] = [];
    const pilasterGoldParts: THREE.BufferGeometry[] = [];
    const pilasterConfigs: Array<{ pos: [number, number, number]; rotY: number }> = [
      ...[-5.1, -1.7, 1.7, 5.1].map((px) => ({
        pos: [px, 0, -5.0] as [number, number, number],
        rotY: 0,
      })),
      ...[-5.5, -1.45, 1.45, 5.5].map((px) => ({
        pos: [px, 0, 5.0] as [number, number, number],
        rotY: Math.PI,
      })),
      ...[-4.8, -1.6, 1.6, 4.8].map((pz) => ({
        pos: [-6.0, 0, pz] as [number, number, number],
        rotY: Math.PI / 2,
      })),
      ...[-4.8, -1.6, 1.6, 4.8].map((pz) => ({
        pos: [6.0, 0, pz] as [number, number, number],
        rotY: -Math.PI / 2,
      })),
    ];
    const fluteRibXs = [-0.12, -0.06, 0.0, 0.06, 0.12];

    for (const p of pilasterConfigs) {
      const groupMat = makeTransformMatrix(p.pos, [0, p.rotY, 0]);
      const localTrim: THREE.BufferGeometry[] = [
        transformGeometry(new THREE.BoxGeometry(0.4, 0.36, 0.11), [0, 0.18, 0.055]),
        transformGeometry(new THREE.BoxGeometry(0.35, 0.12, 0.095), [0, 0.42, 0.048]),
        transformGeometry(new THREE.BoxGeometry(0.34, 0.055, 0.104), [0, 4.28, 0.052]),
        transformGeometry(new THREE.BoxGeometry(0.42, 0.14, 0.116), [0, 4.43, 0.058]),
      ];
      for (const fx of fluteRibXs) {
        localTrim.push(
          transformGeometry(new THREE.BoxGeometry(0.028, 3.66, 0.022), [fx, 2.4, 0.078])
        );
      }
      for (const g of localTrim) {
        pilasterTrimParts.push(transformGeometryByMatrix(g, groupMat));
      }

      pilasterFluteParts.push(
        transformGeometryByMatrix(
          transformGeometry(new THREE.BoxGeometry(0.3, 3.84, 0.072), [0, 2.4, 0.036]),
          groupMat
        )
      );
      pilasterGoldParts.push(
        transformGeometryByMatrix(
          transformGeometry(new THREE.BoxGeometry(0.35, 0.036, 0.08), [0, 4.35, 0.075]),
          groupMat
        )
      );
    }

    // 7. 9 WallPanelMoldings (54 meshes -> 2 meshes)
    const moldingTrimParts: THREE.BufferGeometry[] = [];
    const moldingGoldParts: THREE.BufferGeometry[] = [];
    const moldingConfigs: Array<{
      pos: [number, number, number];
      rotY: number;
      width: number;
      height: number;
    }> = [
      { pos: [-3.4, 2.36, -5.0], rotY: 0, width: 2.68, height: 2.52 },
      { pos: [0.0, 2.36, -5.0], rotY: 0, width: 2.68, height: 2.52 },
      { pos: [3.4, 2.36, -5.0], rotY: 0, width: 2.68, height: 2.52 },
      { pos: [-6.0, 2.36, 3.2], rotY: Math.PI / 2, width: 2.36, height: 2.52 },
      { pos: [-6.0, 2.36, 0.0], rotY: Math.PI / 2, width: 2.36, height: 2.52 },
      { pos: [-6.0, 2.36, -3.2], rotY: Math.PI / 2, width: 2.36, height: 2.52 },
      { pos: [6.0, 2.36, -3.2], rotY: -Math.PI / 2, width: 2.36, height: 2.52 },
      { pos: [6.0, 2.36, 0.0], rotY: -Math.PI / 2, width: 2.36, height: 2.52 },
      { pos: [6.0, 2.36, 3.2], rotY: -Math.PI / 2, width: 2.36, height: 2.52 },
    ];
    const barT = 0.048;
    const barD = 0.024;
    for (const m of moldingConfigs) {
      const groupMat = makeTransformMatrix(m.pos, [0, m.rotY, 0]);
      const localTrim = [
        transformGeometry(new THREE.BoxGeometry(m.width, barT, barD), [0, m.height / 2, barD / 2]),
        transformGeometry(new THREE.BoxGeometry(m.width, barT, barD), [0, -m.height / 2, barD / 2]),
        transformGeometry(new THREE.BoxGeometry(barT, m.height + barT, barD), [-m.width / 2, 0, barD / 2]),
        transformGeometry(new THREE.BoxGeometry(barT, m.height + barT, barD), [m.width / 2, 0, barD / 2]),
      ];
      for (const g of localTrim) {
        moldingTrimParts.push(transformGeometryByMatrix(g, groupMat));
      }
      const localGold = [
        transformGeometry(new THREE.BoxGeometry(m.width - 0.1, 0.014, 0.012), [
          0,
          m.height / 2 - 0.055,
          barD * 0.45,
        ]),
        transformGeometry(new THREE.BoxGeometry(m.width - 0.1, 0.014, 0.012), [
          0,
          -m.height / 2 + 0.055,
          barD * 0.45,
        ]),
      ];
      for (const g of localGold) {
        moldingGoldParts.push(transformGeometryByMatrix(g, groupMat));
      }
    }

    // 8. 9 Stepped Coffers + 8 Ceiling Rosettes -> outer frames into trimDetailParts, stucco & gold rosettes
    const rosetteStuccoParts: THREE.BufferGeometry[] = [];
    const ceilingGoldParts: THREE.BufferGeometry[] = [];
    for (const cx of [-3.6, 0, 3.6]) {
      for (const cz of [-3.0, 0, 3.0]) {
        const y = 4.79;
        trimDetailParts.push(
          transformGeometry(new THREE.BoxGeometry(3.04, 0.08, 0.1), [cx, y - 0.04, cz - 1.24]),
          transformGeometry(new THREE.BoxGeometry(3.04, 0.08, 0.1), [cx, y - 0.04, cz + 1.24]),
          transformGeometry(new THREE.BoxGeometry(0.1, 0.08, 2.58), [cx - 1.47, y - 0.04, cz]),
          transformGeometry(new THREE.BoxGeometry(0.1, 0.08, 2.58), [cx + 1.47, y - 0.04, cz])
        );
        ceilingGoldParts.push(
          transformGeometry(new THREE.BoxGeometry(2.76, 0.04, 0.045), [cx, y - 0.02, cz - 1.14], [0, 0, 0], GOLD_COLOR),
          transformGeometry(new THREE.BoxGeometry(2.76, 0.04, 0.045), [cx, y - 0.02, cz + 1.14], [0, 0, 0], GOLD_COLOR),
          transformGeometry(new THREE.BoxGeometry(0.045, 0.04, 2.32), [cx - 1.36, y - 0.02, cz], [0, 0, 0], GOLD_COLOR),
          transformGeometry(new THREE.BoxGeometry(0.045, 0.04, 2.32), [cx + 1.36, y - 0.02, cz], [0, 0, 0], GOLD_COLOR)
        );

        if (!(cx === 0 && cz === 0)) {
          rosetteStuccoParts.push(
            transformGeometry(
              new THREE.TorusGeometry(0.38, 0.022, 14, 32),
              [cx, y - 0.014, cz],
              [Math.PI / 2, 0, 0]
            ),
            transformGeometry(
              new THREE.CylinderGeometry(0.31, 0.33, 0.026, 32),
              [cx, y - 0.018, cz]
            )
          );
          ceilingGoldParts.push(
            transformGeometry(
              new THREE.TorusGeometry(0.33, 0.014, 14, 32),
              [cx, y - 0.022, cz],
              [Math.PI / 2, 0, 0],
              '#BA954E'
            ),
            transformGeometry(
              new THREE.TorusGeometry(0.145, 0.013, 12, 32),
              [cx, y - 0.036, cz],
              [Math.PI / 2, 0, 0],
              '#C29D54'
            ),
            transformGeometry(
              new THREE.CylinderGeometry(0.046, 0.054, 0.02, 32),
              [cx, y - 0.048, cz],
              [0, 0, 0],
              '#C8A45E'
            )
          );
          for (const ang of OUTER_PETAL_ANGLES) {
            ceilingGoldParts.push(
              transformGeometry(
                new THREE.BoxGeometry(0.125, 0.016, 0.034),
                [cx + Math.cos(ang) * 0.225, y - 0.034, cz + Math.sin(ang) * 0.225],
                [0, -ang, 0],
                '#C8A45C'
              )
            );
          }
          for (const ang of INNER_PETAL_ANGLES) {
            ceilingGoldParts.push(
              transformGeometry(
                new THREE.BoxGeometry(0.072, 0.014, 0.024),
                [cx + Math.cos(ang) * 0.092, y - 0.044, cz + Math.sin(ang) * 0.092],
                [0, -ang, 0],
                '#D4B26C'
              )
            );
          }
        }
      }
    }

    // 9. South Double Door (56 meshes -> 4 visible meshes in door group [0, 0, 5.0] rotY Math.PI)
    const doorWoodOuterParts: THREE.BufferGeometry[] = [
      transformGeometry(new THREE.BoxGeometry(0.14, 2.74, 0.1), [-1.02, 1.37, 0.05], [0, 0, 0], '#F2ECE0'),
      transformGeometry(new THREE.BoxGeometry(0.14, 2.74, 0.1), [1.02, 1.37, 0.05], [0, 0, 0], '#F2ECE0'),
      transformGeometry(new THREE.BoxGeometry(2.18, 0.14, 0.104), [0, 2.66, 0.052], [0, 0, 0], '#F2ECE0'),
      transformGeometry(new THREE.BoxGeometry(0.034, 2.56, 0.016), [0, 1.28, 0.072], [0, 0, 0], '#EFE8D8'),
      transformGeometry(new THREE.BoxGeometry(0.14, 0.64, 0.096), [-1.02, 3.05, 0.048], [0, 0, 0], '#F2ECE0'),
      transformGeometry(new THREE.BoxGeometry(0.14, 0.64, 0.096), [1.02, 3.05, 0.048], [0, 0, 0], '#F2ECE0'),
      transformGeometry(new THREE.BoxGeometry(2.38, 0.14, 0.18), [0, 3.44, 0.09], [0, 0, 0], '#F2ECE0'),
    ];
    for (const mx of [-0.46, 0, 0.46]) {
      doorWoodOuterParts.push(
        transformGeometry(new THREE.BoxGeometry(0.032, 0.56, 0.036), [mx, 3.05, 0.045], [0, 0, 0], '#F2ECE0')
      );
    }
    const doorWoodPanelParts: THREE.BufferGeometry[] = [];
    const doorGoldParts: THREE.BufferGeometry[] = [];

    for (const dx of [-0.465, 0.465]) {
      const leafMat = makeTransformMatrix([dx, 1.28, 0]);
      doorWoodPanelParts.push(
        transformGeometryByMatrix(
          transformGeometry(new THREE.BoxGeometry(0.91, 2.56, 0.016), [0, 0, 0.01], [0, 0, 0], '#CFC5AF'),
          leafMat
        )
      );
      const stiles = [
        transformGeometry(new THREE.BoxGeometry(0.15, 2.56, 0.05), [-0.38, 0, 0.043], [0, 0, 0], '#EFE8D8'),
        transformGeometry(new THREE.BoxGeometry(0.15, 2.56, 0.05), [0.38, 0, 0.043], [0, 0, 0], '#EFE8D8'),
        transformGeometry(new THREE.BoxGeometry(0.61, 0.2, 0.05), [0, 1.18, 0.043], [0, 0, 0], '#EFE8D8'),
        transformGeometry(new THREE.BoxGeometry(0.61, 0.22, 0.05), [0, -0.14, 0.043], [0, 0, 0], '#EFE8D8'),
        transformGeometry(new THREE.BoxGeometry(0.61, 0.28, 0.05), [0, -1.14, 0.043], [0, 0, 0], '#EFE8D8'),
      ];
      for (const g of stiles) {
        doorWoodOuterParts.push(transformGeometryByMatrix(g, leafMat));
      }

      for (const panel of [
        { cy: 0.525, w: 0.61, h: 1.11 },
        { cy: -0.625, w: 0.61, h: 0.75 },
      ]) {
        const panelMat = makeTransformMatrix([dx, 1.28 + panel.cy, 0]);
        const step1T = 0.028;
        const step2T = 0.014;
        const innerW1 = panel.w - step1T;
        const innerH1 = panel.h - step1T;
        const innerW2 = panel.w - step1T * 2 - step2T;
        const innerH2 = panel.h - step1T * 2 - step2T;

        for (const g of [
          transformGeometry(new THREE.BoxGeometry(panel.w, step1T, 0.034), [0, innerH1 / 2, 0.035], [0, 0, 0], '#E6DEC9'),
          transformGeometry(new THREE.BoxGeometry(panel.w, step1T, 0.034), [0, -innerH1 / 2, 0.035], [0, 0, 0], '#E6DEC9'),
          transformGeometry(new THREE.BoxGeometry(step1T, panel.h - step1T * 2, 0.034), [-innerW1 / 2, 0, 0.035], [0, 0, 0], '#E6DEC9'),
          transformGeometry(new THREE.BoxGeometry(step1T, panel.h - step1T * 2, 0.034), [innerW1 / 2, 0, 0.035], [0, 0, 0], '#E6DEC9'),
        ]) {
          doorWoodOuterParts.push(transformGeometryByMatrix(g, panelMat));
        }

        for (const g of [
          transformGeometry(new THREE.BoxGeometry(panel.w - step1T * 2, step2T, 0.018), [0, innerH2 / 2, 0.027], [0, 0, 0], '#B89652'),
          transformGeometry(new THREE.BoxGeometry(panel.w - step1T * 2, step2T, 0.018), [0, -innerH2 / 2, 0.027], [0, 0, 0], '#B89652'),
          transformGeometry(new THREE.BoxGeometry(step2T, panel.h - step1T * 2 - step2T * 2, 0.018), [-innerW2 / 2, 0, 0.027], [0, 0, 0], '#B89652'),
          transformGeometry(new THREE.BoxGeometry(step2T, panel.h - step1T * 2 - step2T * 2, 0.018), [innerW2 / 2, 0, 0.027], [0, 0, 0], '#B89652'),
        ]) {
          doorGoldParts.push(transformGeometryByMatrix(g, panelMat));
        }

        doorWoodPanelParts.push(
          transformGeometryByMatrix(
            transformGeometry(
              new THREE.BoxGeometry(panel.w - 0.145, panel.h - 0.145, 0.012),
              [0, 0, 0.024],
              [0, 0, 0],
              '#E3DAC7'
            ),
            panelMat
          )
        );
      }

      const knobX = dx < 0 ? 0.36 : -0.36;
      doorGoldParts.push(
        transformGeometryByMatrix(
          transformGeometry(
            new THREE.CylinderGeometry(0.032, 0.036, 0.008, 24),
            [knobX, -0.14, 0.072],
            [Math.PI / 2, 0, 0],
            GOLD_COLOR
          ),
          leafMat
        ),
        transformGeometryByMatrix(
          transformGeometry(
            new THREE.SphereGeometry(0.036, 20, 14),
            [knobX, -0.14, 0.098],
            [0, 0, 0],
            GOLD_COLOR
          ),
          leafMat
        )
      );
    }

    // 10. South Plaque backing + 4 studs
    const plaqueBrassParts: THREE.BufferGeometry[] = [
      transformGeometry(new THREE.BoxGeometry(0.56, 0.29, 0.022), [0, 0, 0], [0, 0, 0], GOLD_COLOR),
    ];
    for (const [sx, sy] of [
      [-0.265, 0.13],
      [0.265, 0.13],
      [-0.265, -0.13],
      [0.265, -0.13],
    ]) {
      plaqueBrassParts.push(
        transformGeometry(
          new THREE.CylinderGeometry(0.006, 0.006, 0.006, 12),
          [sx, sy, 0.013],
          [Math.PI / 2, 0, 0],
          '#DFBA66'
        )
      );
    }

    return {
      southWallGeo: mergeOwnedGeometries(southWallParts),
      windowSillsGeo: mergeOwnedGeometries(windowSillParts),
      windowFramesGeo: mergeOwnedGeometries(windowFrameParts),
      windowRevealGeo: mergeOwnedGeometries(windowRevealParts),
      windowBrassGeo: mergeOwnedGeometries(windowBrassParts),
      windowGlassGeo: mergeOwnedGeometries(windowGlassParts),
      trimDetailGeo: mergeOwnedGeometries(trimDetailParts),
      crownBeamGeo: mergeOwnedGeometries(crownBeamParts),
      dentilGeo: mergeOwnedGeometries(dentilParts),
      pilasterTrimGeo: mergeOwnedGeometries(pilasterTrimParts),
      pilasterFluteGeo: mergeOwnedGeometries(pilasterFluteParts),
      pilasterGoldGeo: mergeOwnedGeometries(pilasterGoldParts),
      moldingTrimGeo: mergeOwnedGeometries(moldingTrimParts),
      moldingGoldGeo: mergeOwnedGeometries(moldingGoldParts),
      rosetteStuccoGeo: mergeOwnedGeometries(rosetteStuccoParts),
      ceilingGoldGeo: mergeOwnedGeometries(ceilingGoldParts),
      doorWoodOuterGeo: mergeOwnedGeometries(doorWoodOuterParts),
      doorWoodPanelGeo: mergeOwnedGeometries(doorWoodPanelParts),
      doorGoldGeo: mergeOwnedGeometries(doorGoldParts),
      plaqueBrassGeo: mergeOwnedGeometries(plaqueBrassParts),
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(mergedArch).forEach((geo) => geo.dispose());
    };
  }, [mergedArch]);

  // Clear hover target ring immediately whenever pointer leaves the WebGL canvas or UI overlay intercepts
  useEffect(() => {
    const hideHoverRing = () => {
      lastHoverMoveTimeRef.current = 0;
      if (hoverMeshRef.current && hoverMeshRef.current.visible) {
        hoverMeshRef.current.visible = false;
        invalidate();
      }
    };
    const onWindowPointerMove = (e: PointerEvent) => {
      if (e.target !== gl.domElement) {
        hideHoverRing();
      }
    };
    window.addEventListener('pointermove', onWindowPointerMove);
    window.addEventListener('blur', hideHoverRing);
    return () => {
      window.removeEventListener('pointermove', onWindowPointerMove);
      window.removeEventListener('blur', hideHoverRing);
    };
  }, [gl.domElement, invalidate]);

  useEffect(() => {
    if (hideLabels && hoverMeshRef.current) {
      lastHoverMoveTimeRef.current = 0;
      if (hoverMeshRef.current.visible) {
        hoverMeshRef.current.visible = false;
        invalidate();
      }
    }
  }, [hideLabels, invalidate]);

  useFrame(() => {
    const now = performance.now();
    let keepAnimating = false;

    const hoverMesh = hoverMeshRef.current;
    const hoverMat = hoverMatRef.current;
    if (hoverMesh && hoverMat) {
      const hoverAge = now - lastHoverMoveTimeRef.current;
      if (lastHoverMoveTimeRef.current === 0 || hoverAge > 260) {
        hoverMesh.visible = false;
      } else {
        hoverMesh.visible = true;
        hoverMat.opacity = 0.45 * (1 - hoverAge / 260);
        keepAnimating = true;
      }
    }

    const pulse = clickPulseRef.current;
    const mesh = pulseMeshRef.current;
    const mat = pulseMatRef.current;
    if (mesh && mat) {
      if (!pulse) {
        mesh.visible = false;
      } else {
        const elapsed = now - pulse.startTime;
        const t = elapsed / 360;
        if (t >= 1) {
          clickPulseRef.current = null;
          mesh.visible = false;
        } else {
          const easeOut = 1 - Math.pow(1 - t, 2);
          mesh.visible = true;
          mesh.position.set(pulse.x, 0.012, pulse.z);
          mesh.scale.setScalar(0.92 + easeOut * 0.34);
          mat.opacity = 0.65 * (1 - easeOut);
          keepAnimating = true;
        }
      }
    }

    if (keepAnimating) {
      invalidate();
    }
  });

  const handleFloorPointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (e.button !== 0) return;
    lastHoverMoveTimeRef.current = 0;
    if (hoverMeshRef.current && hoverMeshRef.current.visible) {
      hoverMeshRef.current.visible = false;
      invalidate();
    }
    pointerDownPosRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleFloorPointerUp = (e: ThreeEvent<PointerEvent>) => {
    if (e.button !== 0 || !pointerDownPosRef.current) return;
    const dx = e.clientX - pointerDownPosRef.current.x;
    const dy = e.clientY - pointerDownPosRef.current.y;
    pointerDownPosRef.current = null;
    if (Math.hypot(dx, dy) < 6) {
      e.stopPropagation();
      lastHoverMoveTimeRef.current = 0;
      if (hoverMeshRef.current) {
        hoverMeshRef.current.visible = false;
      }
      const rawX = e.point.x;
      const rawZ = e.point.z;
      const [cx, cz] = clampToValidWalkPoint(rawX, rawZ);

      let lookTarget: [number, number, number] | null = null;
      if (rawX < -4.15) {
        lookTarget = [-6.0, 1.85, cz];
      } else if (rawX > 4.15) {
        lookTarget = [6.0, 1.85, cz];
      } else if (rawZ < -3.15) {
        lookTarget = [cx, 1.95, -5.0];
      } else if (rawZ > 3.5) {
        lookTarget = [cx, 1.95, 5.0];
      }

      clickPulseRef.current = { x: cx, z: cz, startTime: performance.now() };
      invalidate();
      onWalkToFloorPoint([cx, 1.65, cz], lookTarget);
    }
  };

  const handleWallClick = (
    e: ThreeEvent<MouseEvent>,
    wall: 'north' | 'west' | 'east' | 'south'
  ) => {
    e.stopPropagation();
    if (e.delta > 5) return;
    const hx = THREE.MathUtils.clamp(e.point.x, -4.2, 4.2);
    const hz = THREE.MathUtils.clamp(e.point.z, -3.2, 3.2);
    const hy = THREE.MathUtils.clamp(e.point.y, 1.55, 2.35);

    if (wall === 'west') {
      onFocusPoint([-3.4, 1.65, hz], [-6.0, hy, hz], 52);
    } else if (wall === 'east') {
      onFocusPoint([3.4, 1.65, hz], [6.0, hy, hz], 52);
    } else if (wall === 'north') {
      onFocusPoint([hx, 1.65, -2.5], [hx, hy, -5.0], 52);
    } else {
      onFocusPoint([hx, 1.65, 3.15], [hx, hy, 5.0], 52);
    }
  };

  return (
    <group>
      {/* Pure Matte Oiled Museum Herringbone Parquet Floor (y = 0) */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        receiveShadow
        onPointerMove={(e) => {
          if (hideLabels || e.buttons !== 0 || !isValidWalkPoint(e.point.x, e.point.z)) {
            lastHoverMoveTimeRef.current = 0;
            if (hoverMeshRef.current && hoverMeshRef.current.visible) {
              hoverMeshRef.current.visible = false;
              invalidate();
            }
            return;
          }
          if (hoverMeshRef.current) {
            hoverMeshRef.current.position.set(e.point.x, 0.011, e.point.z);
            lastHoverMoveTimeRef.current = performance.now();
            hoverMeshRef.current.visible = true;
            invalidate();
          }
        }}
        onPointerLeave={() => {
          lastHoverMoveTimeRef.current = 0;
          if (hoverMeshRef.current && hoverMeshRef.current.visible) {
            hoverMeshRef.current.visible = false;
            invalidate();
          }
        }}
        onPointerDown={handleFloorPointerDown}
        onPointerUp={handleFloorPointerUp}
      >
        <planeGeometry args={[12, 10]} />
        <meshStandardMaterial
          map={parquet.diff}
          normalMap={parquet.nor}
          roughnessMap={parquet.rough}
          roughness={0.93}
          metalness={0.0}
          envMapIntensity={0.06}
          normalScale={PARQUET_NORMAL_SCALE}
        />
      </mesh>

      {/* Transient Golden Floor Hover Ring */}
      <mesh
        ref={hoverMeshRef}
        visible={false}
        rotation={[-Math.PI / 2, 0, 0]}
        raycast={noRaycast}
      >
        <ringGeometry args={[0.13, 0.17, 32]} />
        <meshBasicMaterial
          ref={hoverMatRef}
          color="#D6B268"
          transparent
          opacity={0.45}
          depthWrite={false}
        />
      </mesh>

      {/* Brief 360 ms Click Signal Fade-Out Ring */}
      <mesh
        ref={pulseMeshRef}
        visible={false}
        rotation={[-Math.PI / 2, 0, 0]}
        raycast={noRaycast}
      >
        <ringGeometry args={[0.13, 0.17, 32]} />
        <meshBasicMaterial
          ref={pulseMatRef}
          color="#D6B268"
          transparent
          opacity={0.65}
          depthWrite={false}
        />
      </mesh>

      {/* Main Walls */}
      <mesh
        position={[0, 2.4, -5.11]}
        castShadow
        receiveShadow
        onClick={(e) => handleWallClick(e, 'north')}
      >
        <boxGeometry args={[12.44, 4.8, 0.22]} />
        <meshStandardMaterial
          color={WALL_COLOR}
          normalMap={wallPlaster.nor}
          normalScale={WALL_NORMAL_SCALE}
          roughnessMap={wallPlaster.rough}
          roughness={0.9}
        />
      </mesh>

      <mesh
        position={[-6.11, 2.4, 0]}
        castShadow
        receiveShadow
        onClick={(e) => handleWallClick(e, 'west')}
      >
        <boxGeometry args={[0.22, 4.8, 10.44]} />
        <meshStandardMaterial
          color={WALL_COLOR}
          normalMap={wallPlaster.nor}
          normalScale={WALL_NORMAL_SCALE}
          roughnessMap={wallPlaster.rough}
          roughness={0.9}
        />
      </mesh>

      <mesh
        position={[6.11, 2.4, 0]}
        castShadow
        receiveShadow
        onClick={(e) => handleWallClick(e, 'east')}
      >
        <boxGeometry args={[0.22, 4.8, 10.44]} />
        <meshStandardMaterial
          color={WALL_COLOR}
          normalMap={wallPlaster.nor}
          normalScale={WALL_NORMAL_SCALE}
          roughnessMap={wallPlaster.rough}
          roughness={0.9}
        />
      </mesh>

      {/* Merged South Wall with Window Cutouts */}
      <mesh
        geometry={mergedArch.southWallGeo}
        castShadow
        receiveShadow
        onClick={(e) => handleWallClick(e, 'south')}
      >
        <meshStandardMaterial
          color={WALL_COLOR}
          normalMap={wallPlaster.nor}
          normalScale={WALL_NORMAL_SCALE}
          roughnessMap={wallPlaster.rough}
          roughness={0.9}
        />
      </mesh>

      {/* Merged South Casement Windows */}
      <mesh geometry={mergedArch.windowSillsGeo} castShadow receiveShadow>
        <meshStandardMaterial
          color="#EFEAE0"
          map={marble.diff}
          normalMap={marble.nor}
          roughnessMap={marble.rough}
          roughness={0.38}
        />
      </mesh>
      <mesh geometry={mergedArch.windowFramesGeo} castShadow receiveShadow>
        <meshStandardMaterial
          color={TRIM_COLOR}
          roughnessMap={trimPlaster.rough}
          normalMap={trimPlaster.nor}
          normalScale={WINDOW_NORMAL_SCALE}
          roughness={0.81}
        />
      </mesh>
      <mesh geometry={mergedArch.windowRevealGeo} receiveShadow raycast={noRaycast}>
        <meshStandardMaterial
          color="#DCD4C4"
          roughnessMap={trimPlaster.rough}
          roughness={0.86}
        />
      </mesh>
      <mesh geometry={mergedArch.windowBrassGeo} raycast={noRaycast}>
        <meshStandardMaterial color={GOLD_COLOR} metalness={0.82} roughness={0.26} />
      </mesh>
      <mesh geometry={mergedArch.windowGlassGeo} raycast={noRaycast}>
        {graphicsQuality === 'high' ? (
          <meshPhysicalMaterial
            color={isEvening ? '#1B2940' : '#E6F2FA'}
            transparent
            opacity={isEvening ? 0.22 : 0.15}
            roughness={0.08}
            metalness={0.12}
            reflectivity={0.7}
            envMapIntensity={0.95}
            depthWrite={false}
          />
        ) : (
          <meshStandardMaterial
            color={isEvening ? '#1B2940' : '#DCEAF4'}
            transparent
            opacity={isEvening ? 0.24 : 0.16}
            roughness={0.14}
            metalness={0.1}
            depthWrite={false}
          />
        )}
      </mesh>

      {/* Sky Backdrop outside South Windows */}
      <mesh position={[0, 2.7, 8.0]} rotation={[0, Math.PI, 0]} raycast={noRaycast}>
        <planeGeometry args={[24, 14]} />
        <meshBasicMaterial
          map={isEvening ? eveningSkyTex : daylightSkyTex}
          toneMapped={false}
        />
      </mesh>

      {/* Merged Baseboards, Dado Rails & Outer Coffer Frames */}
      <mesh geometry={mergedArch.trimDetailGeo} receiveShadow raycast={noRaycast}>
        <meshStandardMaterial
          color={TRIM_COLOR}
          roughnessMap={trimPlaster.rough}
          roughness={0.82}
        />
      </mesh>

      {/* Merged Crown Cornice & Main Ceiling Beams */}
      <mesh geometry={mergedArch.crownBeamGeo} castShadow receiveShadow raycast={noRaycast}>
        <meshStandardMaterial
          color={TRIM_COLOR}
          roughnessMap={trimPlaster.rough}
          roughness={0.82}
        />
      </mesh>

      {/* Merged 3D Dentil Frieze (Zahnfries) */}
      <mesh geometry={mergedArch.dentilGeo} raycast={noRaycast}>
        <meshStandardMaterial color={TRIM_COLOR} roughness={0.82} />
      </mesh>

      {/* Merged 16 Pilasters */}
      <mesh geometry={mergedArch.pilasterTrimGeo} receiveShadow raycast={noRaycast}>
        <meshStandardMaterial
          color={TRIM_COLOR}
          roughnessMap={trimPlaster.rough}
          normalMap={trimPlaster.nor}
          normalScale={TRIM_NORMAL_SCALE}
          roughness={0.82}
        />
      </mesh>
      <mesh geometry={mergedArch.pilasterFluteGeo} receiveShadow raycast={noRaycast}>
        <meshStandardMaterial
          color={FLUTE_RECESS_COLOR}
          roughnessMap={trimPlaster.rough}
          roughness={0.88}
        />
      </mesh>
      <mesh geometry={mergedArch.pilasterGoldGeo} raycast={noRaycast}>
        <meshStandardMaterial color={GOLD_COLOR} metalness={0.72} roughness={0.32} />
      </mesh>

      {/* Merged 9 Wall Moldings (Boiserie) */}
      <mesh geometry={mergedArch.moldingTrimGeo} receiveShadow raycast={noRaycast}>
        <meshStandardMaterial
          color={TRIM_COLOR}
          roughnessMap={trimPlaster.rough}
          normalMap={trimPlaster.nor}
          normalScale={MOLDING_NORMAL_SCALE}
          roughness={0.82}
        />
      </mesh>
      <mesh geometry={mergedArch.moldingGoldGeo} raycast={noRaycast}>
        <meshStandardMaterial color={GOLD_COLOR} metalness={0.68} roughness={0.34} />
      </mesh>

      {/* Merged South Double Door */}
      <group position={[0, 0, 5.0]} rotation={[0, Math.PI, 0]}>
        <mesh
          position={[0, 1.78, 0.06]}
          onClick={(e) => {
            e.stopPropagation();
            if (e.delta > 5) return;
            onFocusPoint([0, 1.65, 2.8], [0, 1.72, 5.0], 52);
          }}
        >
          <boxGeometry args={[2.42, 3.58, 0.22]} />
          <meshBasicMaterial visible={false} />
        </mesh>

        <mesh geometry={mergedArch.doorWoodOuterGeo} receiveShadow raycast={noRaycast}>
          <meshStandardMaterial
            map={doorWoodTex}
            vertexColors
            roughnessMap={doorPlaster.rough}
            normalMap={doorPlaster.nor}
            normalScale={DOOR_NORMAL_SCALE}
            roughness={0.48}
            envMapIntensity={0.25}
          />
        </mesh>
        <mesh geometry={mergedArch.doorWoodPanelGeo} receiveShadow raycast={noRaycast}>
          <meshStandardMaterial
            map={doorWoodTex}
            vertexColors
            roughnessMap={doorPlaster.rough}
            normalMap={doorPlaster.nor}
            normalScale={DOOR_NORMAL_SCALE}
            roughness={0.52}
            envMapIntensity={0.22}
          />
        </mesh>
        <mesh geometry={mergedArch.doorGoldGeo} raycast={noRaycast}>
          <meshStandardMaterial vertexColors metalness={0.76} roughness={0.29} />
        </mesh>
        <mesh position={[0, 3.05, 0.022]} raycast={noRaycast}>
          <boxGeometry args={[1.9, 0.56, 0.014]} />
          <meshStandardMaterial color="#9BB1C0" roughness={0.24} metalness={0.12} />
        </mesh>
      </group>

      {/* Merged South Wall Brass & Alabaster Plaque */}
      <group
        position={[2.04, 1.58, 4.97]}
        rotation={[0, Math.PI, 0]}
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta > 5) return;
          onSelectSouthPlaque();
        }}
        onPointerEnter={(e) => {
          e.stopPropagation();
          setPlaqueHovered(true);
          document.body.style.cursor = 'pointer';
          invalidate();
        }}
        onPointerLeave={() => {
          setPlaqueHovered(false);
          document.body.style.cursor = 'auto';
          invalidate();
        }}
      >
        <mesh geometry={mergedArch.plaqueBrassGeo}>
          <meshStandardMaterial vertexColors metalness={0.85} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0, 0.013]}>
          <planeGeometry args={[0.52, 0.26]} />
          <meshStandardMaterial map={southPlaqueTex} roughness={0.42} />
        </mesh>
        {plaqueHovered && showMarkers && !hideLabels && (
          <Html
            position={[0, -0.22, 0.03]}
            center
            zIndexRange={[15, 0]}
            wrapperClass="r3f-tooltip-wrapper"
            style={{ pointerEvents: 'none' }}
          >
            <div
              style={{ pointerEvents: 'none' }}
              className={`pointer-events-none whitespace-nowrap rounded-md border px-2 py-0.5 text-[11px] font-semibold shadow-lg select-none ${
                highContrast
                  ? 'border-black bg-white text-black'
                  : 'border-[#B8965A]/70 bg-[#181B20]/92 text-[#F7F4EE]'
              }`}
            >
              Didaktische Rekonstruktion (Leseposition)
            </div>
          </Html>
        )}
      </group>

      {/* Ceiling Plane */}
      <mesh
        rotation={[Math.PI / 2, 0, 0]}
        position={[0, 4.82, 0]}
        castShadow
        receiveShadow
        raycast={noRaycast}
      >
        <planeGeometry args={[12.4, 10.4]} />
        <meshStandardMaterial
          color={CEILING_COLOR}
          roughnessMap={trimPlaster.rough}
          roughness={0.86}
        />
      </mesh>

      {/* Merged Ceiling Rosettes & Inner Coffer Gold Trim */}
      <mesh geometry={mergedArch.rosetteStuccoGeo} receiveShadow raycast={noRaycast}>
        <meshStandardMaterial
          color={TRIM_COLOR}
          roughnessMap={trimPlaster.rough}
          roughness={0.82}
        />
      </mesh>
      <mesh geometry={mergedArch.ceilingGoldGeo} raycast={noRaycast}>
        <meshStandardMaterial vertexColors metalness={0.68} roughness={0.4} />
      </mesh>
    </group>
  );
}
