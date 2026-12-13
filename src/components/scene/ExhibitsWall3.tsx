import { useCallback, useMemo, useState } from 'react';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type {
  ExhibitStation,
  LightingMode,
  MaterialSampleId,
  StationId,
} from '../../types/museum';
import { useMonolithicMarblePbr, usePbrTextureSet } from '../../utils/pbrTextures';
import { getProceduralCanvasTexture } from '../../utils/proceduralTextures';
import { FramedArtwork } from './FramedArtwork';
import { InteractiveHintBadge } from './InteractiveHintBadge';
import { NormalizedGltfModel } from './NormalizedGltfModel';
import { StationHotspot } from './StationHotspot';
import {
  GeorgesJacobArmchairReplica,
  ValadierCandelabraReplica,
} from './Wall3Replicas';

const SAMPLE_MARBLE_NORMAL = new THREE.Vector2(0.5, 0.5);
const SAMPLE_GOLD_NORMAL = new THREE.Vector2(0.16, 0.16);
const SAMPLE_STUCCO_NORMAL = new THREE.Vector2(0.24, 0.24);
const SAMPLE_ROSETTE_OUTER = Array.from({ length: 16 }, (_, i) => (i * Math.PI * 2) / 16);
const SAMPLE_ROSETTE_INNER = Array.from({ length: 12 }, (_, i) => (i * Math.PI * 2) / 12);
const SAMPLE_PEARL_ZS = Array.from({ length: 7 }, (_, i) => -0.048 + i * 0.016);

interface ExhibitsWall3Props {
  stations: ExhibitStation[];
  activeStationId: StationId | null;
  lightingMode: LightingMode;
  showMarkers: boolean;
  hideLabels: boolean;
  highContrast: boolean;
  onSelectStation: (id: StationId) => void;
  onFocusPoint: (
    cameraPos: [number, number, number],
    lookTarget: [number, number, number],
    fov?: number
  ) => void;
  onSelectMaterialSample: (id: MaterialSampleId) => void;
  onOpenAnalogDigital: () => void;
}

const wedgwoodTextureCache = new WeakMap<THREE.Texture, THREE.CanvasTexture>();

function createMidnightWedgwoodTexture(sourceTex: THREE.Texture): THREE.CanvasTexture {
  const cached = wedgwoodTextureCache.get(sourceTex);
  if (cached) return cached;

  const img = sourceTex.image as HTMLImageElement | HTMLCanvasElement | undefined;
  if (!img || !('width' in img) || !img.width || !img.height) {
    const fallbackCanvas = document.createElement('canvas');
    fallbackCanvas.width = 4;
    fallbackCanvas.height = 4;
    const fCtx = fallbackCanvas.getContext('2d');
    if (fCtx) {
      fCtx.fillStyle = '#181F2A';
      fCtx.fillRect(0, 0, 4, 4);
    }
    const fTex = new THREE.CanvasTexture(fallbackCanvas);
    fTex.colorSpace = THREE.SRGBColorSpace;
    return fTex;
  }

  const canvas = document.createElement('canvas');
  canvas.width = img.width;
  canvas.height = img.height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.drawImage(img as CanvasImageSource, 0, 0, canvas.width, canvas.height);
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imgData.data;

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      const blueExcess = b - (r * 0.65 + g * 0.35);
      const t = Math.min(1, Math.max(0, (blueExcess - 10) / 28));
      if (t > 0.01) {
        const shade = Math.min(1.12, Math.max(0.48, Math.max(r, g, b) / 210));
        const targetR = 23 * shade;
        const targetG = 30 * shade;
        const targetB = 42 * shade;

        data[i] = Math.round(r * (1 - t) + targetR * t);
        data[i + 1] = Math.round(g * (1 - t) + targetG * t);
        data[i + 2] = Math.round(b * (1 - t) + targetB * t);
      } else {
        // Slightly warm matte white cameo reliefs so they never blow out
        data[i] = Math.round(r * 0.94);
        data[i + 1] = Math.round(g * 0.93);
        data[i + 2] = Math.round(b * 0.89);
      }
    }
    ctx.putImageData(imgData, 0, 0);
  }

  const outTex = new THREE.CanvasTexture(canvas);
  outTex.colorSpace = THREE.SRGBColorSpace;
  outTex.flipY = sourceTex.flipY;
  outTex.anisotropy = 8;
  outTex.needsUpdate = true;
  wedgwoodTextureCache.set(sourceTex, outTex);
  return outTex;
}

function CandelabraPedestal({
  position,
  lightingMode,
  phaseOffset,
  onFocus,
}: {
  position: [number, number, number];
  lightingMode: LightingMode;
  phaseOffset: number;
  onFocus: () => void;
}) {
  const marble = useMonolithicMarblePbr();

  return (
    <group
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        if (e.delta > 5) return;
        onFocus();
      }}
    >
      {/* Profiled Cream-White Marble Foot (y = 0..0.60) */}
      <mesh position={[0, 0.035, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.56, 0.07, 0.56]} />
        <meshStandardMaterial
          color="#F2ECE1"
          map={marble.diff}
          normalMap={marble.nor}
          roughnessMap={marble.rough}
          roughness={0.34}
        />
      </mesh>
      <mesh position={[0, 0.092, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.49, 0.045, 0.49]} />
        <meshStandardMaterial
          color="#ECE5D8"
          map={marble.diff}
          normalMap={marble.nor}
          roughnessMap={marble.rough}
          roughness={0.34}
        />
      </mesh>
      <mesh position={[0, 0.325, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.41, 0.42, 0.41]} />
        <meshStandardMaterial
          color="#F0EAE0"
          map={marble.diff}
          normalMap={marble.nor}
          roughnessMap={marble.rough}
          roughness={0.32}
        />
      </mesh>
      <mesh position={[0, 0.565, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.5, 0.06, 0.5]} />
        <meshStandardMaterial
          color="#F4EFE6"
          map={marble.diff}
          normalMap={marble.nor}
          roughnessMap={marble.rough}
          roughness={0.3}
        />
      </mesh>

      {/* Custom 64-segment Valadier Porphyry & Gilt-Bronze 5-Light Candelabra Replica */}
      <ValadierCandelabraReplica
        lightingMode={lightingMode}
        phaseOffset={phaseOffset}
      />
    </group>
  );
}

function MaterialStationConsole({
  showMarkers,
  hideLabels,
  highContrast,
  onFocusConsole,
  onSelectSample,
  onOpenAnalogDigital,
}: {
  showMarkers: boolean;
  hideLabels: boolean;
  highContrast: boolean;
  onFocusConsole: () => void;
  onSelectSample: (id: MaterialSampleId) => void;
  onOpenAnalogDigital: () => void;
}) {
  const marble = useMonolithicMarblePbr();
  const finePlaster = usePbrTextureSet('plastered_wall_02', 6, 6);
  const qrTexture = useMemo(() => getProceduralCanvasTexture('qr-board'), []);
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  const chamferedMarbleGeo = useMemo(() => {
    const w = 0.11;
    const d = 0.095;
    const shape = new THREE.Shape();
    shape.moveTo(-w / 2, -d / 2);
    shape.lineTo(w / 2, -d / 2);
    shape.lineTo(w / 2, d / 2);
    shape.lineTo(-w / 2, d / 2);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.048,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 4,
    });
    geo.rotateX(-Math.PI / 2);
    geo.computeBoundingBox();

    const posAttr = geo.getAttribute('position');
    const normAttr = geo.getAttribute('normal');
    const uvAttr = geo.getAttribute('uv');
    const box = geo.boundingBox!;
    const sx = Math.max(box.max.x - box.min.x, 0.001);
    const sy = Math.max(box.max.y - box.min.y, 0.001);
    const sz = Math.max(box.max.z - box.min.z, 0.001);

    for (let i = 0; i < posAttr.count; i += 1) {
      const px = (posAttr.getX(i) - box.min.x) / sx;
      const py = (posAttr.getY(i) - box.min.y) / sy;
      const pz = (posAttr.getZ(i) - box.min.z) / sz;
      const nx = Math.abs(normAttr.getX(i));
      const ny = Math.abs(normAttr.getY(i));
      const nz = Math.abs(normAttr.getZ(i));

      if (ny >= nx && ny >= nz) {
        uvAttr.setXY(i, px, pz);
      } else if (nx >= nz) {
        uvAttr.setXY(i, pz, py);
      } else {
        uvAttr.setXY(i, px, py);
      }
    }
    uvAttr.needsUpdate = true;
    return geo;
  }, []);

  const tweakPortlandVaseMaterial = useCallback((mesh: THREE.Mesh) => {
    const oldMat = mesh.material as THREE.MeshStandardMaterial | THREE.MeshBasicMaterial;
    if (!oldMat) return;
    const origMap = oldMat.map;
    const remapped = origMap ? createMidnightWedgwoodTexture(origMap) : null;
    mesh.material = new THREE.MeshStandardMaterial({
      color: remapped ? '#FFFFFF' : '#181F2A',
      map: remapped,
      roughness: 0.82,
      metalness: 0.02,
      side: THREE.DoubleSide,
    });
  }, []);

  // Console sits on floor at [5.24, 0, 3.2], facing -X; tabletop height normalized to y = 0.88
  return (
    <group position={[5.24, 0, 3.2]} rotation={[0, -Math.PI / 2, 0]}>
      {/* Poly Haven ClassicConsole_01: clicking table focuses view without opening ExhibitCardPanel */}
      <group
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta > 5) return;
          onFocusConsole();
        }}
      >
        <NormalizedGltfModel
          url="/assets/models/ClassicConsole_01/ClassicConsole_01_1k.gltf"
          position={[0, 0, 0]}
          targetHeight={0.88}
          targetMaxPlanarSpan={1.58}
          verticalAnchor="bottom"
        />
      </group>

      {/* Sample 1 (x = -0.52): Chamfered Carrara Marble Block with marble_01 PBR + rough-chiseled lower strip */}
      <group
        position={[-0.52, 0.88, 0.02]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectSample('sample-marble');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredItem('Carrara-Marmor');
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHoveredItem(null);
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh position={[0, 0.012, 0]} castShadow>
          <boxGeometry args={[0.2, 0.024, 0.18]} />
          <meshStandardMaterial color="#1F242C" roughness={0.68} />
        </mesh>
        {/* Rough-sawn lower edge of the Carrara sample */}
        <mesh position={[0, 0.032, 0]} castShadow>
          <boxGeometry args={[0.136, 0.016, 0.12]} />
          <meshStandardMaterial
            color="#E5DFD3"
            map={marble.diff}
            normalMap={finePlaster.nor}
            normalScale={SAMPLE_MARBLE_NORMAL}
            roughnessMap={marble.rough}
            roughness={0.72}
          />
        </mesh>
        {/* Polished beveled Carrara marble upper block */}
        <mesh position={[0, 0.052, 0]} geometry={chamferedMarbleGeo} castShadow receiveShadow>
          <meshStandardMaterial
            color="#F5F1E9"
            map={marble.diff}
            normalMap={marble.nor}
            normalScale={SAMPLE_MARBLE_NORMAL}
            roughnessMap={marble.rough}
            roughness={0.22}
          />
        </mesh>
        {hoveredItem === 'Carrara-Marmor' && (
          <Html
            position={[0, 0.22, 0]}
            center
            zIndexRange={[15, 0]}
            wrapperClass="r3f-tooltip-wrapper"
            style={{ pointerEvents: 'none' }}
          >
            <div className="pointer-events-none whitespace-nowrap rounded-md border border-[#B8965A]/70 bg-[#181B20]/92 px-2 py-0.5 text-[11px] font-semibold text-[#F7F4EE] shadow-lg select-none">
              Materialprobe: Carrara-Marmor
            </div>
          </Html>
        )}
      </group>

      {/* Sample 2 (x = -0.26): Multi-Stepped Classical Profiled Walnut & Gold-Leaf Molding */}
      <group
        position={[-0.26, 0.88, 0.02]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectSample('sample-gilded-wood');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredItem('Vergoldetes Nussbaumholz');
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHoveredItem(null);
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh position={[0, 0.012, 0]} castShadow>
          <boxGeometry args={[0.2, 0.024, 0.18]} />
          <meshStandardMaterial color="#1F242C" roughness={0.68} />
        </mesh>
        {/* Left Carved Walnut Half: stepped plinth, cove, pearl beads & cyma profile */}
        <group position={[-0.036, 0.024, 0]}>
          <mesh position={[0, 0.01, 0]} castShadow>
            <boxGeometry args={[0.068, 0.02, 0.13]} />
            <meshStandardMaterial color="#5A3921" normalMap={finePlaster.nor} normalScale={SAMPLE_GOLD_NORMAL} roughness={0.58} />
          </mesh>
          <mesh position={[0, 0.027, 0]} castShadow>
            <boxGeometry args={[0.056, 0.015, 0.13]} />
            <meshStandardMaterial color="#4D301B" normalMap={finePlaster.nor} normalScale={SAMPLE_GOLD_NORMAL} roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.042, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.022, 0.022, 0.13, 64]} />
            <meshStandardMaterial color="#5A3921" normalMap={finePlaster.nor} normalScale={SAMPLE_GOLD_NORMAL} roughness={0.54} />
          </mesh>
          <mesh position={[0, 0.057, 0]} castShadow>
            <boxGeometry args={[0.062, 0.014, 0.13]} />
            <meshStandardMaterial color="#674228" normalMap={finePlaster.nor} normalScale={SAMPLE_GOLD_NORMAL} roughness={0.56} />
          </mesh>
          {SAMPLE_PEARL_ZS.map((pz) => (
            <mesh key={`pw-${pz}`} position={[-0.028, 0.042, pz]}>
              <sphereGeometry args={[0.0055, 16, 16]} />
              <meshStandardMaterial color="#6A452A" roughness={0.55} />
            </mesh>
          ))}
        </group>

        {/* Center Chalk-Gesso & Red Bolus Preparation Strip */}
        <mesh position={[0, 0.052, 0]} castShadow>
          <boxGeometry args={[0.008, 0.056, 0.13]} />
          <meshStandardMaterial color="#8E3429" roughness={0.52} />
        </mesh>

        {/* Right Burnished Leaf-Gold Half: matching multi-stepped neoclassical profile */}
        <group position={[0.036, 0.024, 0]}>
          <mesh position={[0, 0.01, 0]} castShadow>
            <boxGeometry args={[0.068, 0.02, 0.13]} />
            <meshStandardMaterial color="#D8B256" metalness={0.86} roughness={0.24} normalMap={finePlaster.nor} normalScale={SAMPLE_GOLD_NORMAL} />
          </mesh>
          <mesh position={[0, 0.027, 0]} castShadow>
            <boxGeometry args={[0.056, 0.015, 0.13]} />
            <meshStandardMaterial color="#C89E44" metalness={0.84} roughness={0.26} normalMap={finePlaster.nor} normalScale={SAMPLE_GOLD_NORMAL} />
          </mesh>
          <mesh position={[0, 0.042, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.022, 0.022, 0.13, 64]} />
            <meshStandardMaterial color="#DFBA60" metalness={0.88} roughness={0.2} normalMap={finePlaster.nor} normalScale={SAMPLE_GOLD_NORMAL} />
          </mesh>
          <mesh position={[0, 0.057, 0]} castShadow>
            <boxGeometry args={[0.062, 0.014, 0.13]} />
            <meshStandardMaterial color="#D5AF54" metalness={0.86} roughness={0.22} normalMap={finePlaster.nor} normalScale={SAMPLE_GOLD_NORMAL} />
          </mesh>
          {SAMPLE_PEARL_ZS.map((pz) => (
            <mesh key={`pg-${pz}`} position={[0.028, 0.042, pz]}>
              <sphereGeometry args={[0.0055, 16, 16]} />
              <meshStandardMaterial color="#E5C56D" metalness={0.88} roughness={0.18} />
            </mesh>
          ))}
        </group>

        {hoveredItem === 'Vergoldetes Nussbaumholz' && (
          <Html
            position={[0, 0.22, 0]}
            center
            zIndexRange={[15, 0]}
            wrapperClass="r3f-tooltip-wrapper"
            style={{ pointerEvents: 'none' }}
          >
            <div className="pointer-events-none whitespace-nowrap rounded-md border border-[#B8965A]/70 bg-[#181B20]/92 px-2 py-0.5 text-[11px] font-semibold text-[#F7F4EE] shadow-lg select-none">
              Materialprobe: Vergoldetes Nussbaumholz
            </div>
          </Html>
        )}
      </group>

      {/* Sample 4 (x = 0.00 -> exact z = +3.2 beneath painting): Real 3D Scan of the Portland Vase */}
      <group
        position={[0.0, 0.88, 0.02]}
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta > 5) return;
          onSelectSample('sample-jasperware');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredItem('Portland-Vase');
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHoveredItem(null);
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh position={[0, 0.012, 0]} castShadow>
          <boxGeometry args={[0.2, 0.024, 0.18]} />
          <meshStandardMaterial color="#1F242C" roughness={0.68} />
        </mesh>
        <NormalizedGltfModel
          url="/assets/models/sketchfab/portland-vase.glb"
          position={[0, 0.024, 0]}
          targetHeight={0.26}
          targetMaxPlanarSpan={0.18}
          verticalAnchor="bottom"
          materialTweaks={tweakPortlandVaseMaterial}
          fallback={
            <NormalizedGltfModel
              url="/assets/models/brass_vase_03/brass_vase_03_1k.gltf"
              position={[0, 0.024, 0]}
              targetHeight={0.26}
              verticalAnchor="bottom"
            />
          }
        />
        {hoveredItem === 'Portland-Vase' && (
          <Html
            position={[0, 0.36, 0]}
            center
            zIndexRange={[15, 0]}
            wrapperClass="r3f-tooltip-wrapper"
            style={{ pointerEvents: 'none' }}
          >
            <div className="pointer-events-none whitespace-nowrap rounded-md border border-[#B8965A]/70 bg-[#181B20]/92 px-2 py-0.5 text-[11px] font-semibold text-[#F7F4EE] shadow-lg select-none">
              Jasperware: Portland-Vase (Station 7)
            </div>
          </Html>
        )}
      </group>

      {/* Sample 3 (x = +0.26): 64-Segment Multi-Tiered White Gypsum Stucco Rosette Relief */}
      <group
        position={[0.26, 0.88, 0.02]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectSample('sample-stucco');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredItem('Stuck-Rosette');
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHoveredItem(null);
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh position={[0, 0.012, 0]} castShadow>
          <boxGeometry args={[0.2, 0.024, 0.18]} />
          <meshStandardMaterial color="#1F242C" roughness={0.68} />
        </mesh>
        {/* Stepped White Stucco Medallion Disk (64 segments) */}
        <mesh position={[0, 0.032, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.076, 0.082, 0.016, 64]} />
          <meshStandardMaterial
            color="#E8E1D4"
            normalMap={finePlaster.nor}
            normalScale={SAMPLE_STUCCO_NORMAL}
            roughnessMap={finePlaster.rough}
            roughness={0.84}
          />
        </mesh>
        {/* Outer Molded Stucco Rim Ring (64 segments) */}
        <mesh position={[0, 0.04, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.074, 0.006, 20, 64]} />
          <meshStandardMaterial
            color="#F2ECE1"
            normalMap={finePlaster.nor}
            normalScale={SAMPLE_STUCCO_NORMAL}
            roughnessMap={finePlaster.rough}
            roughness={0.8}
          />
        </mesh>
        {/* 16 Sculpted Radial Acanthus Petals in White Gypsum */}
        {SAMPLE_ROSETTE_OUTER.map((ang) => (
          <mesh
            key={`sro-${ang}`}
            position={[Math.cos(ang) * 0.052, 0.045, Math.sin(ang) * 0.052]}
            rotation={[0, -ang, 0]}
            castShadow
          >
            <boxGeometry args={[0.032, 0.009, 0.011]} />
            <meshStandardMaterial
              color="#F4EFE6"
              normalMap={finePlaster.nor}
              normalScale={SAMPLE_STUCCO_NORMAL}
              roughness={0.82}
            />
          </mesh>
        ))}
        {/* Inner Stucco Ring (64 segments) */}
        <mesh position={[0, 0.049, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.036, 0.0045, 20, 64]} />
          <meshStandardMaterial
            color="#EBE4D8"
            normalMap={finePlaster.nor}
            normalScale={SAMPLE_STUCCO_NORMAL}
            roughness={0.82}
          />
        </mesh>
        {/* 12 Inner Blossom Petals in White Gypsum */}
        {SAMPLE_ROSETTE_INNER.map((ang) => (
          <mesh
            key={`sri-${ang}`}
            position={[Math.cos(ang) * 0.022, 0.054, Math.sin(ang) * 0.022]}
            rotation={[0, -ang, 0]}
            castShadow
          >
            <boxGeometry args={[0.02, 0.008, 0.008]} />
            <meshStandardMaterial
              color="#F6F2EA"
              normalMap={finePlaster.nor}
              normalScale={SAMPLE_STUCCO_NORMAL}
              roughness={0.8}
            />
          </mesh>
        ))}
        {/* Turned Central Stucco Button (64 segments) */}
        <mesh position={[0, 0.058, 0]} castShadow>
          <cylinderGeometry args={[0.011, 0.014, 0.012, 64]} />
          <meshStandardMaterial
            color="#F5F0E6"
            normalMap={finePlaster.nor}
            normalScale={SAMPLE_STUCCO_NORMAL}
            roughness={0.78}
          />
        </mesh>
        {hoveredItem === 'Stuck-Rosette' && (
          <Html
            position={[0, 0.22, 0]}
            center
            zIndexRange={[15, 0]}
            wrapperClass="r3f-tooltip-wrapper"
            style={{ pointerEvents: 'none' }}
          >
            <div className="pointer-events-none whitespace-nowrap rounded-md border border-[#B8965A]/70 bg-[#181B20]/92 px-2 py-0.5 text-[11px] font-semibold text-[#F7F4EE] shadow-lg select-none">
              Materialprobe: Stuck-Rosette
            </div>
          </Html>
        )}
      </group>

      {/* Minimalist Brushed-Brass QR Stand (x = +0.52) */}
      <group
        position={[0.52, 0.88, 0.02]}
        rotation={[0, -0.18, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onOpenAnalogDigital();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredItem('QR-Tafel');
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHoveredItem(null);
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh position={[0, 0.01, 0]}>
          <boxGeometry args={[0.16, 0.02, 0.11]} />
          <meshStandardMaterial color="#C4A05A" metalness={0.82} roughness={0.26} />
        </mesh>
        <group position={[0, 0.11, 0]} rotation={[-0.32, 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.19, 0.19, 0.015]} />
            <meshStandardMaterial color="#C4A05A" metalness={0.82} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0, 0.009]}>
            <planeGeometry args={[0.17, 0.17]} />
            <meshStandardMaterial map={qrTexture} roughness={0.48} />
          </mesh>
        </group>
        {hoveredItem === 'QR-Tafel' && (
          <Html
            position={[0, 0.3, 0]}
            center
            zIndexRange={[15, 0]}
            wrapperClass="r3f-tooltip-wrapper"
            style={{ pointerEvents: 'none' }}
          >
            <div className="pointer-events-none whitespace-nowrap rounded-md border border-[#B8965A]/70 bg-[#181B20]/92 px-2 py-0.5 text-[11px] font-semibold text-[#F7F4EE] shadow-lg select-none">
              Analog & Digital öffnen
            </div>
          </Html>
        )}
      </group>

      {/* Discreet Toggleable Hint Badge for the 4 Material Samples (centered at z = +3.2) */}
      <InteractiveHintBadge
        position={[0, 0.72, 0.34]}
        label="Materialproben anklicken"
        visible={showMarkers && !hideLabels}
        highContrast={highContrast}
        onClick={() => onSelectSample('sample-marble')}
      />
    </group>
  );
}

export function ExhibitsWall3({
  stations,
  activeStationId,
  lightingMode,
  showMarkers,
  hideLabels,
  highContrast,
  onSelectStation,
  onFocusPoint,
  onSelectMaterialSample,
  onOpenAnalogDigital,
}: ExhibitsWall3Props) {
  const marble = useMonolithicMarblePbr();
  const jacob = stations.find((s) => s.id === 'jacob-armstuhl')!;
  const valadier = stations.find((s) => s.id === 'valadier-kandelaber')!;
  const wedgwood = stations.find((s) => s.id === 'wedgwood-portland')!;

  return (
    <group>
      {/* Station 5 (z = -3.2): Georges Jacob Armchair + Framed Artwork */}
      <FramedArtwork
        position={[6.0, 2.36, -3.2]}
        rotationY={-Math.PI / 2}
        width={1.16}
        height={1.2}
        imageUrl={jacob.imageUrl}
        fallbackKey={jacob.fallbackKey}
        lightingMode={lightingMode}
        tooltipLabel="Station 5: Armstuhl (Fauteuil)"
        onClick={() => onSelectStation(jacob.id)}
      />

      <group
        position={[5.08, 0, -3.2]}
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta > 5) return;
          onFocusPoint([2.6, 1.65, -3.2], [5.08, 0.85, -3.2], 50);
        }}
      >
        {/* Multi-Tiered Profiled Carrara Marble & Gilt-Brass Display Podium (y = 0..0.23) */}
        <mesh position={[0, 0.0275, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.14, 0.055, 1.14]} />
          <meshStandardMaterial
            color="#F2ECE1"
            map={marble.diff}
            normalMap={marble.nor}
            roughnessMap={marble.rough}
            roughness={0.36}
          />
        </mesh>
        <mesh position={[0, 0.07, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.06, 0.03, 1.06]} />
          <meshStandardMaterial
            color="#EDE6D8"
            map={marble.diff}
            normalMap={marble.nor}
            roughnessMap={marble.rough}
            roughness={0.34}
          />
        </mesh>
        <mesh position={[0, 0.125, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.98, 0.08, 0.98]} />
          <meshStandardMaterial
            color="#E6DFD0"
            map={marble.diff}
            normalMap={marble.nor}
            roughnessMap={marble.rough}
            roughness={0.36}
          />
        </mesh>
        <mesh position={[0, 0.125, 0]} castShadow>
          <boxGeometry args={[1.0, 0.018, 1.0]} />
          <meshStandardMaterial color="#C4A05A" metalness={0.84} roughness={0.26} />
        </mesh>
        <mesh position={[0, 0.1875, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.08, 0.045, 1.08]} />
          <meshStandardMaterial
            color="#F4EFE5"
            map={marble.diff}
            normalMap={marble.nor}
            roughnessMap={marble.rough}
            roughness={0.3}
          />
        </mesh>
        <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.0, 0.02, 1.0]} />
          <meshStandardMaterial color="#C4A05A" metalness={0.8} roughness={0.28} />
        </mesh>

        {/* Authentic Giltwood & Cream-Gold Damask Georges Jacob Fauteuil Replica (facing straight -X) */}
        <GeorgesJacobArmchairReplica
          position={[0, 0.23, 0]}
          rotationY={-Math.PI / 2}
        />
      </group>

      <StationHotspot
        position={jacob.hotspotPosition}
        number={jacob.number}
        label={jacob.shortTitle}
        active={activeStationId === jacob.id}
        visible={showMarkers && !hideLabels}
        highContrast={highContrast}
        onSelect={() => onSelectStation(jacob.id)}
      />

      {/* Station 6 (z = 0.0): Luigi Valadier Candelabras symmetrically at z = +-1.15 inside middle bay */}
      <FramedArtwork
        position={[6.0, 2.36, 0.0]}
        rotationY={-Math.PI / 2}
        width={1.4}
        height={1.12}
        imageUrl={valadier.imageUrl}
        fallbackKey={valadier.fallbackKey}
        lightingMode={lightingMode}
        tooltipLabel="Station 6: Fünfflammige Kandelaber"
        onClick={() => onSelectStation(valadier.id)}
      />
      <CandelabraPedestal
        position={[5.25, 0, -1.15]}
        lightingMode={lightingMode}
        phaseOffset={0}
        onFocus={() => onFocusPoint([2.8, 1.65, -1.15], [5.25, 1.22, -1.15], 50)}
      />
      <CandelabraPedestal
        position={[5.25, 0, 1.15]}
        lightingMode={lightingMode}
        phaseOffset={2.1}
        onFocus={() => onFocusPoint([2.8, 1.65, 1.15], [5.25, 1.22, 1.15], 50)}
      />
      <StationHotspot
        position={valadier.hotspotPosition}
        number={valadier.number}
        label={valadier.shortTitle}
        active={activeStationId === valadier.id}
        visible={showMarkers && !hideLabels}
        highContrast={highContrast}
        onSelect={() => onSelectStation(valadier.id)}
      />

      {/* Station 7 (z = +3.2): Wedgwood Portland Vase + Material & Sample Console */}
      <FramedArtwork
        position={[6.0, 2.36, 3.2]}
        rotationY={-Math.PI / 2}
        width={1.08}
        height={1.26}
        imageUrl={wedgwood.imageUrl}
        fallbackKey={wedgwood.fallbackKey}
        lightingMode={lightingMode}
        tooltipLabel="Station 7: Portland-Vase"
        onClick={() => onSelectStation(wedgwood.id)}
      />
      <MaterialStationConsole
        showMarkers={showMarkers}
        hideLabels={hideLabels}
        highContrast={highContrast}
        onFocusConsole={() => onFocusPoint([3.0, 1.65, 3.2], [5.24, 0.96, 3.2], 50)}
        onSelectSample={onSelectMaterialSample}
        onOpenAnalogDigital={onOpenAnalogDigital}
      />
      <StationHotspot
        position={wedgwood.hotspotPosition}
        number={wedgwood.number}
        label={wedgwood.shortTitle}
        active={activeStationId === wedgwood.id}
        visible={showMarkers && !hideLabels}
        highContrast={highContrast}
        onSelect={() => onSelectStation(wedgwood.id)}
      />
    </group>
  );
}
