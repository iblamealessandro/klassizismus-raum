import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  EXHIBIT_STATIONS,
  MATERIAL_SAMPLES,
  ROOM_ZONE_PRESETS,
  WALL_TEXT,
} from './data/museumData';
import type {
  LightingMode,
  MaterialSampleId,
  RoomZoneId,
  StationId,
} from './types/museum';
import { clampToValidWalkPoint } from './utils/walkBounds';
import { MuseumCanvas } from './components/scene/MuseumCanvas';
import { AnalogDigitalModal } from './components/ui/AnalogDigitalModal';
import { BottomStationBar } from './components/ui/BottomStationBar';
import { ColumnOrdersToast } from './components/ui/ColumnOrdersToast';
import { ExhibitCardPanel } from './components/ui/ExhibitCardPanel';
import { FloorPlanModal } from './components/ui/FloorPlanModal';
import { IntroOverlay } from './components/ui/IntroOverlay';
import { MaterialSampleToast } from './components/ui/MaterialSampleToast';
import { TopBar } from './components/ui/TopBar';
import { WallTextModal } from './components/ui/WallTextModal';

type ActiveModal = 'wallText' | 'floorPlan' | 'analogDigital' | null;

export function App() {
  const [isIntroActive, setIsIntroActive] = useState(true);
  const [lightingMode, setLightingMode] = useState<LightingMode>('daylight');
  const [highContrast, setHighContrast] = useState(false);
  const [showMarkers, setShowMarkers] = useState(true);
  const [topBarCollapsed, setTopBarCollapsed] = useState(false);

  const [activeZone, setActiveZone] = useState<RoomZoneId | null>('overview');
  const [activeStationId, setActiveStationId] = useState<StationId | null>(null);
  const [activeMaterialId, setActiveMaterialId] = useState<MaterialSampleId | null>(null);
  const [isColumnOrdersOpen, setIsColumnOrdersOpen] = useState(false);
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);

  const [desiredPosition, setDesiredPosition] = useState<[number, number, number]>(
    ROOM_ZONE_PRESETS.overview.position
  );
  const [desiredTarget, setDesiredTarget] = useState<[number, number, number]>(
    ROOM_ZONE_PRESETS.overview.target
  );
  const [desiredFov, setDesiredFov] = useState(55);
  const [transitionKey, setTransitionKey] = useState(0);

  const [isTourRunning, setIsTourRunning] = useState(false);
  const [tourIndex, setTourIndex] = useState(0);

  const activeStation = useMemo(
    () => EXHIBIT_STATIONS.find((s) => s.id === activeStationId) ?? null,
    [activeStationId]
  );

  const activeMaterial = useMemo(
    () => MATERIAL_SAMPLES.find((m) => m.id === activeMaterialId) ?? null,
    [activeMaterialId]
  );

  const triggerCamera = useCallback(
    (
      pos: [number, number, number],
      target: [number, number, number],
      fov = 50
    ) => {
      setDesiredPosition(pos);
      setDesiredTarget(target);
      setDesiredFov(fov);
      setTransitionKey((k) => k + 1);
    },
    []
  );

  const handleFocusPoint = useCallback(
    (
      cameraPos: [number, number, number],
      lookTarget: [number, number, number],
      fov = 52
    ) => {
      setIsTourRunning(false);
      const [cx, cz] = clampToValidWalkPoint(cameraPos[0], cameraPos[2]);
      triggerCamera([cx, 1.65, cz], lookTarget, fov);
    },
    [triggerCamera]
  );

  const handleOpenColumnOrders = useCallback(() => {
    setIsTourRunning(false);
    setActiveStationId(null);
    setActiveMaterialId(null);
    setActiveZone('wall1');
    setIsColumnOrdersOpen(true);
    triggerCamera([-3.62, 1.65, 0.0], [-5.82, 1.78, 0.0], 50);
  }, [triggerCamera]);

  const handleSelectZone = useCallback(
    (zone: RoomZoneId) => {
      setIsTourRunning(false);
      setActiveStationId(null);
      setActiveMaterialId(null);
      setIsColumnOrdersOpen(false);
      setActiveZone(zone);
      const preset = ROOM_ZONE_PRESETS[zone];
      const fov =
        zone === 'overview'
          ? 55
          : zone === 'wall1' || zone === 'wall2' || zone === 'wall3'
            ? 68
            : zone === 'ceiling'
              ? 58
              : 50;
      triggerCamera(preset.position, preset.target, fov);
    },
    [triggerCamera]
  );

  const handleSelectStation = useCallback(
    (id: StationId, fromTour = false) => {
      if (!fromTour) {
        setIsTourRunning(false);
      }
      const station = EXHIBIT_STATIONS.find((s) => s.id === id);
      if (!station) return;
      setActiveMaterialId(null);
      setIsColumnOrdersOpen(false);
      setActiveZone(station.zone);
      setActiveStationId(station.id);
      triggerCamera(
        station.cameraPosition,
        station.cameraTarget,
        station.id === 'kassettendecke' ? 58 : 50
      );
    },
    [triggerCamera]
  );

  const handleFocusWallText = useCallback(() => {
    setIsTourRunning(false);
    setActiveStationId(null);
    setActiveMaterialId(null);
    setIsColumnOrdersOpen(false);
    setActiveZone('wall2');
    triggerCamera(WALL_TEXT.cameraPosition, WALL_TEXT.cameraTarget, 50);
    setActiveModal('wallText');
  }, [triggerCamera]);

  const handleStartTour = useCallback(() => {
    setIsIntroActive(false);
    setActiveModal(null);
    setIsColumnOrdersOpen(false);
    setTourIndex(0);
    setIsTourRunning(true);
    handleSelectStation(EXHIBIT_STATIONS[0].id, true);
  }, [handleSelectStation]);

  const handleToggleTour = useCallback(() => {
    if (isTourRunning) {
      setIsTourRunning(false);
      return;
    }
    const startIdx = activeStationId
      ? Math.max(
          0,
          EXHIBIT_STATIONS.findIndex((s) => s.id === activeStationId)
        )
      : 0;
    setTourIndex(startIdx);
    setIsTourRunning(true);
    handleSelectStation(EXHIBIT_STATIONS[startIdx].id, true);
  }, [activeStationId, handleSelectStation, isTourRunning]);

  const handleNextTourStep = useCallback(() => {
    const nextIdx = (tourIndex + 1) % EXHIBIT_STATIONS.length;
    setTourIndex(nextIdx);
    handleSelectStation(EXHIBIT_STATIONS[nextIdx].id, true);
  }, [handleSelectStation, tourIndex]);

  useEffect(() => {
    if (!isTourRunning || activeModal !== null || isIntroActive) return;

    const timer = window.setTimeout(() => {
      handleNextTourStep();
    }, 9000);

    return () => window.clearTimeout(timer);
  }, [activeModal, handleNextTourStep, isIntroActive, isTourRunning, tourIndex]);

  // Escape closes modals, column/material toast, exhibit card, or tour
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (activeModal) {
        setActiveModal(null);
        return;
      }
      if (isColumnOrdersOpen) {
        setIsColumnOrdersOpen(false);
        return;
      }
      if (activeMaterialId) {
        setActiveMaterialId(null);
        return;
      }
      if (activeStationId) {
        setActiveStationId(null);
        return;
      }
      if (isTourRunning) {
        setIsTourRunning(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeMaterialId, activeModal, activeStationId, isColumnOrdersOpen, isTourRunning]);

  return (
    <div
      className={`relative h-screen w-screen overflow-hidden ${
        highContrast ? 'high-contrast-mode' : ''
      }`}
    >
      <MuseumCanvas
        stations={EXHIBIT_STATIONS}
        activeStationId={activeStationId}
        lightingMode={lightingMode}
        desiredPosition={desiredPosition}
        desiredTarget={desiredTarget}
        desiredFov={desiredFov}
        transitionKey={transitionKey}
        isIntroActive={isIntroActive}
        isModalOpen={activeModal !== null}
        highContrast={highContrast}
        showMarkers={showMarkers}
        onSelectStation={(id) => handleSelectStation(id)}
        onFocusPoint={handleFocusPoint}
        onOpenColumnOrders={handleOpenColumnOrders}
        onOpenWallText={handleFocusWallText}
        onSelectMaterialSample={(sampleId) => {
          setIsColumnOrdersOpen(false);
          setActiveMaterialId(sampleId);
        }}
        onOpenAnalogDigital={() => setActiveModal('analogDigital')}
      />

      {isIntroActive && (
        <IntroOverlay
          highContrast={highContrast}
          onEnterSalon={() => {
            setIsIntroActive(false);
            triggerCamera(
              ROOM_ZONE_PRESETS.overview.position,
              ROOM_ZONE_PRESETS.overview.target,
              55
            );
          }}
          onStartTour={handleStartTour}
        />
      )}

      {!isIntroActive && (
        <>
          <TopBar
            collapsed={topBarCollapsed}
            lightingMode={lightingMode}
            highContrast={highContrast}
            showMarkers={showMarkers}
            onToggleCollapse={() => setTopBarCollapsed((v) => !v)}
            onOpenWallText={() => setActiveModal('wallText')}
            onOpenFloorPlan={() => setActiveModal('floorPlan')}
            onOpenAnalogDigital={() => setActiveModal('analogDigital')}
            onToggleLighting={() =>
              setLightingMode((m) => (m === 'daylight' ? 'candlelight' : 'daylight'))
            }
            onToggleMarkers={() => setShowMarkers((v) => !v)}
            onToggleHighContrast={() => setHighContrast((v) => !v)}
          />

          <BottomStationBar
            activeZone={activeZone}
            activeStationId={activeStationId}
            isTourRunning={isTourRunning}
            highContrast={highContrast}
            hasRightPanel={activeStation !== null && activeModal === null}
            onSelectZone={handleSelectZone}
            onSelectStation={(id) => handleSelectStation(id)}
            onToggleTour={handleToggleTour}
            onNextTourStep={handleNextTourStep}
          />
        </>
      )}

      {!isIntroActive && activeStation && activeModal === null && (
        <ExhibitCardPanel
          station={activeStation}
          highContrast={highContrast}
          onClose={() => {
            setActiveStationId(null);
            setIsTourRunning(false);
          }}
          onSelectStation={(id) => handleSelectStation(id)}
          onSelectMaterialSample={(id) => {
            setIsColumnOrdersOpen(false);
            setActiveMaterialId(id);
          }}
        />
      )}

      {!isIntroActive && activeMaterial && activeModal === null && (
        <MaterialSampleToast
          sample={activeMaterial}
          highContrast={highContrast}
          onClose={() => setActiveMaterialId(null)}
          onJumpToStation={(id) => handleSelectStation(id)}
        />
      )}

      {!isIntroActive && isColumnOrdersOpen && !activeMaterial && activeModal === null && (
        <ColumnOrdersToast
          highContrast={highContrast}
          onClose={() => setIsColumnOrdersOpen(false)}
          onJumpToBrandenburg={() => handleSelectStation('brandenburger-tor')}
        />
      )}

      {activeModal === 'wallText' && (
        <WallTextModal
          highContrast={highContrast}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'floorPlan' && (
        <FloorPlanModal
          highContrast={highContrast}
          activeStationId={activeStationId}
          onClose={() => setActiveModal(null)}
          onSelectStation={(id) => handleSelectStation(id)}
          onFocusWallText={handleFocusWallText}
        />
      )}

      {activeModal === 'analogDigital' && (
        <AnalogDigitalModal
          highContrast={highContrast}
          onClose={() => setActiveModal(null)}
          onJumpToMaterialStation={() => handleSelectStation('wedgwood-portland')}
        />
      )}
    </div>
  );
}

export default App;
