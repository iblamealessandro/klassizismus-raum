import type { ExhibitStation, StationId } from '../../types/museum';
import { FramedArtwork } from './FramedArtwork';
import { StationHotspot } from './StationHotspot';

interface ExhibitsWall1Props {
  stations: ExhibitStation[];
  activeStationId: StationId | null;
  hideLabels: boolean;
  highContrast: boolean;
  onSelectStation: (id: StationId) => void;
}

function MiniColumnOrders({ onSelectGate }: { onSelectGate: () => void }) {
  return (
    <group
      position={[-5.95, 1.55, -0.2]}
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
      {/* Wall-mounted console shelf */}
      <mesh position={[0, -0.04, 0.14]} castShadow receiveShadow>
        <boxGeometry args={[1.18, 0.08, 0.28]} />
        <meshStandardMaterial color="#EDE7DC" roughness={0.6} />
      </mesh>
      <mesh position={[-0.44, -0.14, 0.1]}>
        <boxGeometry args={[0.08, 0.14, 0.18]} />
        <meshStandardMaterial color="#DFD7C8" roughness={0.65} />
      </mesh>
      <mesh position={[0.44, -0.14, 0.1]}>
        <boxGeometry args={[0.08, 0.14, 0.18]} />
        <meshStandardMaterial color="#DFD7C8" roughness={0.65} />
      </mesh>

      {/* 1. Doric (no base, simple abacus + echinus) */}
      <group position={[-0.36, 0.4, 0.14]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.062, 0.072, 0.8, 12]} />
          <meshStandardMaterial color="#F1ECE1" roughness={0.62} />
        </mesh>
        <mesh position={[0, 0.42, 0]}>
          <cylinderGeometry args={[0.085, 0.062, 0.05, 12]} />
          <meshStandardMaterial color="#EDE7DC" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.46, 0]}>
          <boxGeometry args={[0.19, 0.04, 0.19]} />
          <meshStandardMaterial color="#EDE7DC" roughness={0.55} />
        </mesh>
      </group>

      {/* 2. Ionic (base + volutes) */}
      <group position={[0, 0.4, 0.14]}>
        <mesh position={[0, -0.37, 0]}>
          <cylinderGeometry args={[0.082, 0.092, 0.06, 16]} />
          <meshStandardMaterial color="#EDE7DC" roughness={0.55} />
        </mesh>
        <mesh castShadow>
          <cylinderGeometry args={[0.058, 0.066, 0.72, 14]} />
          <meshStandardMaterial color="#F1ECE1" roughness={0.62} />
        </mesh>
        {/* Scroll volutes */}
        <mesh position={[-0.07, 0.39, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.036, 0.036, 0.09, 12]} />
          <meshStandardMaterial color="#C4A05A" metalness={0.65} roughness={0.35} />
        </mesh>
        <mesh position={[0.07, 0.39, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.036, 0.036, 0.09, 12]} />
          <meshStandardMaterial color="#C4A05A" metalness={0.65} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.44, 0]}>
          <boxGeometry args={[0.2, 0.035, 0.16]} />
          <meshStandardMaterial color="#EDE7DC" roughness={0.55} />
        </mesh>
      </group>

      {/* 3. Corinthian (tall base + acanthus bell) */}
      <group position={[0.36, 0.4, 0.14]}>
        <mesh position={[0, -0.37, 0]}>
          <cylinderGeometry args={[0.082, 0.092, 0.06, 16]} />
          <meshStandardMaterial color="#EDE7DC" roughness={0.55} />
        </mesh>
        <mesh castShadow>
          <cylinderGeometry args={[0.056, 0.064, 0.68, 16]} />
          <meshStandardMaterial color="#F1ECE1" roughness={0.62} />
        </mesh>
        <mesh position={[0, 0.38, 0]}>
          <cylinderGeometry args={[0.095, 0.058, 0.12, 12]} />
          <meshStandardMaterial color="#C4A05A" metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.46, 0]}>
          <boxGeometry args={[0.2, 0.035, 0.2]} />
          <meshStandardMaterial color="#EDE7DC" roughness={0.55} />
        </mesh>
      </group>
    </group>
  );
}

function BrandenburgGateModel({ onClick }: { onClick: () => void }) {
  // Base sits on floor y = 0.00; pedestal top at y = 0.86; model spans y = 0.86..1.48
  const colZ = [-0.52, -0.34, -0.17, 0.17, 0.34, 0.52];
  return (
    <group
      position={[-5.1, 0, 1.8]}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      {/* White Museum Pedestal (y = 0..0.86) */}
      <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.84, 0.08, 1.44]} />
        <meshStandardMaterial color="#E5DFD2" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.74, 0.74, 1.32]} />
        <meshStandardMaterial color="#F3EFE6" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.84, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.8, 0.04, 1.38]} />
        <meshStandardMaterial color="#E5DFD2" roughness={0.55} />
      </mesh>

      {/* Gate Stepped Base (y = 0.86..0.92) */}
      <mesh position={[0, 0.89, 0]} castShadow>
        <boxGeometry args={[0.56, 0.06, 1.24]} />
        <meshStandardMaterial color="#EAE3D4" roughness={0.55} />
      </mesh>

      {/* Two rows of 6 Doric Columns */}
      {[-0.14, 0.14].map((cx) =>
        colZ.map((cz) => (
          <group key={`${cx}-${cz}`} position={[cx, 1.1, cz]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.028, 0.034, 0.36, 12]} />
              <meshStandardMaterial color="#F6F2E9" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.19, 0]}>
              <boxGeometry args={[0.075, 0.025, 0.075]} />
              <meshStandardMaterial color="#EAE3D4" roughness={0.5} />
            </mesh>
          </group>
        ))
      )}

      {/* Entablature & Attic */}
      <mesh position={[0, 1.33, 0]} castShadow>
        <boxGeometry args={[0.42, 0.08, 1.2]} />
        <meshStandardMaterial color="#EFEAE0" roughness={0.52} />
      </mesh>
      <mesh position={[0, 1.4, 0]} castShadow>
        <boxGeometry args={[0.32, 0.07, 0.46]} />
        <meshStandardMaterial color="#EAE3D4" roughness={0.52} />
      </mesh>

      {/* Stylized Gold Quadriga facing +X */}
      <group position={[0.02, 1.48, 0]}>
        {/* Chariot */}
        <mesh position={[-0.04, 0.01, 0]}>
          <boxGeometry args={[0.07, 0.06, 0.09]} />
          <meshStandardMaterial color="#C4A05A" metalness={0.8} roughness={0.25} />
        </mesh>
        {/* 4 Horses */}
        {[-0.075, -0.025, 0.025, 0.075].map((hz) => (
          <group key={hz} position={[0.05, 0, hz]}>
            <mesh>
              <boxGeometry args={[0.09, 0.055, 0.028]} />
              <meshStandardMaterial color="#C4A05A" metalness={0.82} roughness={0.22} />
            </mesh>
            <mesh position={[0.04, 0.035, 0]}>
              <sphereGeometry args={[0.022, 10, 10]} />
              <meshStandardMaterial color="#D4B26A" metalness={0.82} roughness={0.22} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

export function ExhibitsWall1({
  stations,
  activeStationId,
  hideLabels,
  highContrast,
  onSelectStation,
}: ExhibitsWall1Props) {
  const piranesi = stations.find((s) => s.id === 'piranesi-pantheon')!;
  const brandenburg = stations.find((s) => s.id === 'brandenburger-tor')!;

  return (
    <group>
      {/* Station 1: Piranesi Pantheon (x = -6.0, z = -2.2, y = 2.1) */}
      <FramedArtwork
        position={[-6.0, 2.1, -2.2]}
        rotationY={Math.PI / 2}
        width={1.54}
        height={1.1}
        imageUrl={piranesi.imageUrl}
        fallbackKey={piranesi.fallbackKey}
        onClick={() => onSelectStation(piranesi.id)}
      />
      <StationHotspot
        position={piranesi.hotspotPosition}
        number={piranesi.number}
        label={piranesi.shortTitle}
        active={activeStationId === piranesi.id}
        hideLabels={hideLabels}
        highContrast={highContrast}
        onSelect={() => onSelectStation(piranesi.id)}
      />

      {/* Middle: 3 Classical Column Orders */}
      <MiniColumnOrders onSelectGate={() => onSelectStation(brandenburg.id)} />

      {/* Station 2: Brandenburger Tor board + 3D model on pedestal */}
      <FramedArtwork
        position={[-6.0, 2.25, 1.8]}
        rotationY={Math.PI / 2}
        width={1.56}
        height={1.14}
        imageUrl={brandenburg.imageUrl}
        fallbackKey={brandenburg.fallbackKey}
        onClick={() => onSelectStation(brandenburg.id)}
      />
      <BrandenburgGateModel onClick={() => onSelectStation(brandenburg.id)} />
      <StationHotspot
        position={brandenburg.hotspotPosition}
        number={brandenburg.number}
        label={brandenburg.shortTitle}
        active={activeStationId === brandenburg.id}
        hideLabels={hideLabels}
        highContrast={highContrast}
        onSelect={() => onSelectStation(brandenburg.id)}
      />
    </group>
  );
}
