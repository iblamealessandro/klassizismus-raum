export type LightingMode = 'daylight' | 'candlelight';

export type RoomZoneId =
  | 'overview'
  | 'wall1'
  | 'wall2'
  | 'wall3'
  | 'center'
  | 'ceiling';

export type StationId =
  | 'piranesi-pantheon'
  | 'brandenburger-tor'
  | 'david-sokrates'
  | 'kauffmann-telemach'
  | 'jacob-armstuhl'
  | 'valadier-kandelaber'
  | 'wedgwood-portland'
  | 'schadow-prinzessinnen'
  | 'kassettendecke';

export type ArtworkFallbackKey =
  | StationId
  | 'wall-text-board'
  | 'ceiling-plaque'
  | 'qr-board'
  | 'parquet-floor'
  | 'carrara-marble'
  | 'red-porphyry';

export type MaterialSampleId =
  | 'sample-marble'
  | 'sample-gilded-wood'
  | 'sample-stucco'
  | 'sample-jasperware';

export interface CameraPreset {
  id: string;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

export interface ExhibitStation {
  id: StationId;
  number: number;
  zone: Exclude<RoomZoneId, 'overview'>;
  zoneLabel: string;
  shortTitle: string;
  imageUrl: string | null;
  fallbackKey: StationId;
  hotspotPosition: [number, number, number];
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  // Verpflichtende 6-Punkte-Reihenfolge
  titleAndArtist: string;
  dateAndOrigin: string;
  materialAndTechnique: string;
  currentLocation: string;
  explanation: string;
  simpleExplanation: string;
  sourceLabel: string;
  sourceUrl: string;
  isReconstruction?: boolean;
}

export interface MaterialSample {
  id: MaterialSampleId;
  title: string;
  subtitle: string;
  hapticDescription: string;
  originAndCraft: string;
  relatedStationId: StationId;
  relatedStationLabel: string;
  colorHex: string;
}

export interface ActionPlanStep {
  stepNumber: number;
  title: string;
  summary: string;
  details: string;
}

export interface AnalogDigitalItem {
  id: string;
  analogTitle: string;
  analogDetail: string;
  digitalTitle: string;
  digitalDetail: string;
}
