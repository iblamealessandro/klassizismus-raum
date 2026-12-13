import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  EXHIBIT_STATIONS,
  MATERIAL_SAMPLES,
  ROOM_ZONE_PRESETS,
  WALL_TEXT,
} from './data/museumData';
import { useAudioGuide } from './hooks/useAudioGuide';
import type {
  LightingMode,
  MaterialSampleId,
  RoomZoneId,
  StationId,
} from './types/museum';
import { MuseumCanvas } from './components/scene/MuseumCanvas';
import { ActionPlanModal } from './components/ui/ActionPlanModal';
import { AnalogDigitalModal } from './components/ui/AnalogDigitalModal';
import { BottomStationBar } from './components/ui/BottomStationBar';
import { ExhibitCardPanel } from './components/ui/ExhibitCardPanel';
import { IntroOverlay } from './components/ui/IntroOverlay';
import { MaterialSampleToast } from './components/ui/MaterialSampleToast';
import { TopBar } from './components/ui/TopBar';
import { WallTextModal } from './components/ui/WallTextModal';

type ActiveModal = 'wallText' | 'actionPlan' | 'analogDigital' | null;

export function App() {
  const [isIntroActive, setIsIntroActive] = useState(true);
  const [lightingMode, setLightingMode] = useState<LightingMode>('daylight');
  const [simpleLanguage, setSimpleLanguage] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [topBarCollapsed, setTopBarCollapsed] = useState(false);

  const [activeZone, setActiveZone] = useState<RoomZoneId | null>('overview');
  const [activeStationId, setActiveStationId] = useState<StationId | null>(null);
  const [activeMaterialId, setActiveMaterialId] = useState<MaterialSampleId | null>(null);
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);

  const [desiredPosition, setDesiredPosition] = useState<[number, number, number]>(
    ROOM_ZONE_PRESETS.overview.position
  );
  const [desiredTarget, setDesiredTarget] = useState<[number, number, number]>(
    ROOM_ZONE_PRESETS.overview.target
  );
  const [transitionKey, setTransitionKey] = useState(0);

  const [isTourRunning, setIsTourRunning] = useState(false);
  const [tourIndex, setTourIndex] = useState(0);

  const audioGuide = useAudioGuide();

  const activeStation = useMemo(
    () => EXHIBIT_STATIONS.find((s) => s.id === activeStationId) ?? null,
    [activeStationId]
  );

  const activeMaterial = useMemo(
    () => MATERIAL_SAMPLES.find((m) => m.id === activeMaterialId) ?? null,
    [activeMaterialId]
  );

  const triggerCamera = useCallback(
    (pos: [number, number, number], target: [number, number, number]) => {
      setDesiredPosition(pos);
      setDesiredTarget(target);
      setTransitionKey((k) => k + 1);
    },
    []
  );

  const handleSelectZone = useCallback(
    (zone: RoomZoneId) => {
      setIsTourRunning(false);
      setActiveStationId(null);
      setActiveMaterialId(null);
      setActiveZone(zone);
      const preset = ROOM_ZONE_PRESETS[zone];
      triggerCamera(preset.position, preset.target);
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
      audioGuide.stop();
      setActiveMaterialId(null);
      setActiveZone(station.zone);
      setActiveStationId(station.id);
      triggerCamera(station.cameraPosition, station.cameraTarget);
    },
    [audioGuide, triggerCamera]
  );

  const handleFocusWallText = useCallback(() => {
    setIsTourRunning(false);
    setActiveStationId(null);
    setActiveMaterialId(null);
    setActiveZone('wall2');
    triggerCamera(WALL_TEXT.cameraPosition, WALL_TEXT.cameraTarget);
    setActiveModal('wallText');
  }, [triggerCamera]);

  const handleStartTour = useCallback(() => {
    setIsIntroActive(false);
    setActiveModal(null);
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

  // Automatic Guided Tour timer (waits if Audio-Guide is currently speaking)
  useEffect(() => {
    if (!isTourRunning || activeModal !== null || isIntroActive) return;
    if (audioGuide.isSpeaking) return;

    const timer = window.setTimeout(() => {
      handleNextTourStep();
    }, 9000);

    return () => window.clearTimeout(timer);
  }, [
    activeModal,
    audioGuide.isSpeaking,
    handleNextTourStep,
    isIntroActive,
    isTourRunning,
    tourIndex,
  ]);

  // Keyboard Navigation: Escape & Left/Right Arrow keys
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (activeModal) {
          setActiveModal(null);
          return;
        }
        if (activeMaterialId) {
          setActiveMaterialId(null);
          return;
        }
        if (activeStationId) {
          audioGuide.stop();
          setActiveStationId(null);
          return;
        }
        if (isTourRunning) {
          setIsTourRunning(false);
        }
        return;
      }

      if (isIntroActive || activeModal) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        const currentIdx = activeStationId
          ? EXHIBIT_STATIONS.findIndex((s) => s.id === activeStationId)
          : -1;
        const nextIdx = (currentIdx + 1) % EXHIBIT_STATIONS.length;
        handleSelectStation(EXHIBIT_STATIONS[nextIdx].id);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const currentIdx = activeStationId
          ? EXHIBIT_STATIONS.findIndex((s) => s.id === activeStationId)
          : 0;
        const prevIdx =
          (currentIdx - 1 + EXHIBIT_STATIONS.length) % EXHIBIT_STATIONS.length;
        handleSelectStation(EXHIBIT_STATIONS[prevIdx].id);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeMaterialId,
    activeModal,
    activeStationId,
    audioGuide,
    handleSelectStation,
    isIntroActive,
    isTourRunning,
  ]);

  return (
    <div
      className={`relative h-screen w-screen overflow-hidden select-none ${
        highContrast ? 'high-contrast-mode' : ''
      }`}
    >
      <MuseumCanvas
        stations={EXHIBIT_STATIONS}
        activeStationId={activeStationId}
        lightingMode={lightingMode}
        desiredPosition={desiredPosition}
        desiredTarget={desiredTarget}
        transitionKey={transitionKey}
        isIntroActive={isIntroActive}
        isModalOpen={activeModal !== null}
        highContrast={highContrast}
        onSelectStation={(id) => handleSelectStation(id)}
        onOpenWallText={handleFocusWallText}
        onSelectMaterialSample={(sampleId) => {
          setActiveMaterialId(sampleId);
        }}
        onOpenAnalogDigital={() => setActiveModal('analogDigital')}
      />

      {isIntroActive && (
        <IntroOverlay
          simpleLanguage={simpleLanguage}
          highContrast={highContrast}
          onEnterSalon={() => {
            setIsIntroActive(false);
            triggerCamera(
              ROOM_ZONE_PRESETS.overview.position,
              ROOM_ZONE_PRESETS.overview.target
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
            simpleLanguage={simpleLanguage}
            highContrast={highContrast}
            onToggleCollapse={() => setTopBarCollapsed((v) => !v)}
            onOpenWallText={() => setActiveModal('wallText')}
            onOpenActionPlan={() => setActiveModal('actionPlan')}
            onOpenAnalogDigital={() => setActiveModal('analogDigital')}
            onToggleLighting={() =>
              setLightingMode((m) => (m === 'daylight' ? 'candlelight' : 'daylight'))
            }
            onToggleSimpleLanguage={() => setSimpleLanguage((v) => !v)}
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
          simpleLanguage={simpleLanguage}
          highContrast={highContrast}
          audioGuide={audioGuide}
          onToggleSimpleLanguage={() => setSimpleLanguage((v) => !v)}
          onClose={() => {
            audioGuide.stop();
            setActiveStationId(null);
            setIsTourRunning(false);
          }}
          onSelectStation={(id) => handleSelectStation(id)}
          onSelectMaterialSample={(id) => setActiveMaterialId(id)}
        />
      )}

      {!isIntroActive && activeMaterial && activeModal === null && (
        <MaterialSampleToast
          sample={activeMaterial}
          highContrast={highContrast}
          audioGuide={audioGuide}
          onClose={() => setActiveMaterialId(null)}
          onJumpToStation={(id) => handleSelectStation(id)}
        />
      )}

      {activeModal === 'wallText' && (
        <WallTextModal
          simpleLanguage={simpleLanguage}
          highContrast={highContrast}
          audioGuide={audioGuide}
          onToggleSimpleLanguage={() => setSimpleLanguage((v) => !v)}
          onClose={() => {
            audioGuide.stop();
            setActiveModal(null);
          }}
        />
      )}

      {activeModal === 'actionPlan' && (
        <ActionPlanModal
          simpleLanguage={simpleLanguage}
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
