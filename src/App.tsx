import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Info, X } from 'lucide-react';
import {
  EXHIBIT_STATIONS,
  MATERIAL_SAMPLES,
  ROOM_ZONE_PRESETS,
  WALL_TEXT,
} from './data/museumData';
import type {
  GraphicsQuality,
  LightingMode,
  MaterialSampleId,
  RoomZoneId,
  StationId,
} from './types/museum';
import { clampToValidWalkPoint } from './utils/walkBounds';
import {
  detectInitialGraphicsQuality,
  GRAPHICS_STORAGE_KEY,
} from './utils/gpuDetect';
import { MuseumCanvas } from './components/scene/MuseumCanvas';
import { AnalogDigitalModal } from './components/ui/AnalogDigitalModal';
import { BottomStationBar } from './components/ui/BottomStationBar';
import { ColumnOrdersToast } from './components/ui/ColumnOrdersToast';
import { ExhibitCardPanel } from './components/ui/ExhibitCardPanel';
import { FloorPlanModal } from './components/ui/FloorPlanModal';
import { IntroOverlay } from './components/ui/IntroOverlay';
import { MaterialSampleToast } from './components/ui/MaterialSampleToast';
import { PerfHudOverlay } from './components/ui/PerfHudOverlay';
import { TopBar } from './components/ui/TopBar';
import { WallTextModal } from './components/ui/WallTextModal';

type ActiveModal = 'wallText' | 'floorPlan' | 'analogDigital' | null;

export function App() {
  const [isIntroActive, setIsIntroActive] = useState(true);
  const [lightingMode, setLightingMode] = useState<LightingMode>('daylight');
  const [graphicsQuality, setGraphicsQuality] = useState<GraphicsQuality>(() =>
    detectInitialGraphicsQuality()
  );
  const [highContrast, setHighContrast] = useState(false);
  const [showMarkers, setShowMarkers] = useState(true);
  const [topBarCollapsed, setTopBarCollapsed] = useState(false);

  const showPerfHud = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('perf') === '1';
  }, []);

  const handleSelectGraphicsQuality = useCallback((next: GraphicsQuality) => {
    setGraphicsQuality(next);
    try {
      window.localStorage.setItem(GRAPHICS_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
  }, []);

  const [activeZone, setActiveZone] = useState<RoomZoneId | null>('overview');
  const [activeStationId, setActiveStationId] = useState<StationId | null>(null);
  const [activeMaterialId, setActiveMaterialId] = useState<MaterialSampleId | null>(null);
  const [isColumnOrdersOpen, setIsColumnOrdersOpen] = useState(false);
  const [isPlaqueHintOpen, setIsPlaqueHintOpen] = useState(false);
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
    setIsPlaqueHintOpen(false);
    setActiveZone('wall1');
    setIsColumnOrdersOpen(true);
    triggerCamera([-3.4, 1.65, 0.0], [-5.88, 2.15, 0.0], 50);
  }, [triggerCamera]);

  const handleSelectZone = useCallback(
    (zone: RoomZoneId) => {
      setIsTourRunning(false);
      setActiveStationId(null);
      setActiveMaterialId(null);
      setIsColumnOrdersOpen(false);
      setIsPlaqueHintOpen(false);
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
      setIsPlaqueHintOpen(false);
      setActiveZone(station.zone);
      setActiveStationId(station.id);
      triggerCamera(
        station.cameraPosition,
        station.cameraTarget,
        station.id === 'kassettendecke' ? 58 : 54
      );
    },
    [triggerCamera]
  );

  const handleFocusWallText = useCallback(() => {
    setIsTourRunning(false);
    setActiveStationId(null);
    setActiveMaterialId(null);
    setIsColumnOrdersOpen(false);
    setIsPlaqueHintOpen(false);
    setActiveZone('wall2');
    triggerCamera(WALL_TEXT.cameraPosition, WALL_TEXT.cameraTarget, 50);
    setActiveModal('wallText');
  }, [triggerCamera]);

  const handleSelectSouthPlaque = useCallback(() => {
    setIsTourRunning(false);
    setActiveStationId(null);
    setActiveMaterialId(null);
    setIsColumnOrdersOpen(false);
    setActiveZone('overview');
    setIsPlaqueHintOpen(true);
    triggerCamera([2.04, 1.65, 3.2], [2.04, 1.58, 4.97], 40);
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
      if (isPlaqueHintOpen) {
        setIsPlaqueHintOpen(false);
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
  }, [
    activeMaterialId,
    activeModal,
    activeStationId,
    isColumnOrdersOpen,
    isPlaqueHintOpen,
    isTourRunning,
  ]);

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
        graphicsQuality={graphicsQuality}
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
          setIsPlaqueHintOpen(false);
          setActiveMaterialId(sampleId);
        }}
        onOpenAnalogDigital={() => setActiveModal('analogDigital')}
        onSelectSouthPlaque={handleSelectSouthPlaque}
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
            graphicsQuality={graphicsQuality}
            highContrast={highContrast}
            showMarkers={showMarkers}
            onToggleCollapse={() => setTopBarCollapsed((v) => !v)}
            onOpenWallText={() => setActiveModal('wallText')}
            onOpenFloorPlan={() => setActiveModal('floorPlan')}
            onOpenAnalogDigital={() => setActiveModal('analogDigital')}
            onToggleLighting={() =>
              setLightingMode((m) => (m === 'daylight' ? 'candlelight' : 'daylight'))
            }
            onSelectGraphicsQuality={handleSelectGraphicsQuality}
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

      {!isIntroActive && isPlaqueHintOpen && !activeMaterial && !isColumnOrdersOpen && activeModal === null && (
        <div
          role="region"
          aria-label="Hinweis zur didaktischen Rekonstruktion"
          className={`fixed left-3 bottom-24 z-40 w-[calc(100vw-1.5rem)] sm:w-96 rounded-2xl border p-4 shadow-2xl backdrop-blur-md select-text ${
            highContrast
              ? 'border-black bg-white text-black'
              : 'border-[#B8965A]/55 bg-[#F7F4EE]/96 text-[#181B20]'
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#B8965A]/45 bg-[#EDE7DC]">
                <Info className="h-4 w-4 text-[#8A6D38]" />
              </span>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#8A6D38]">
                  Ausstellungshinweis (Südwand)
                </div>
                <h3 className="font-serif-museum text-lg font-semibold leading-tight">
                  Didaktische Rekonstruktion
                </h3>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsPlaqueHintOpen(false)}
              aria-label="Hinweis schließen"
              className="rounded-lg p-1 hover:bg-black/10 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-2.5 text-sm leading-relaxed text-[#252930]">
            Raumhülle, Wandgliederung und Kassettendecke wurden für diesen digitalen Salon nach klassizistischen Vorbildern um 1790 rekonstruiert.
          </p>
          <div className="mt-3 flex items-center justify-end pt-2 border-t border-[#B8965A]/25">
            <button
              type="button"
              onClick={() => {
                setIsPlaqueHintOpen(false);
                handleSelectStation('kassettendecke');
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#181B20] px-3 py-1.5 text-xs font-semibold text-[#F7F4EE] hover:bg-[#2E343E] cursor-pointer"
            >
              <span>Weiterblick zur Kassettendecke (Station 9)</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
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

      {showPerfHud && <PerfHudOverlay />}
    </div>
  );
}

export default App;
