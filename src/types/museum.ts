export type LightingMode = 'daylight' | 'candlelight';

export type GraphicsQuality = 'high' | 'laptop';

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
  | 'south-plaque'
  | 'qr-board'
  | 'red-porphyry'
  | 'daylight-sky'
  | 'evening-sky'
  | 'jacob-silk-damask'
  | 'lacquered-door-wood'
  | 'dark-walnut-wood'
  | 'chased-gilt-bronze';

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

export interface AnalogDigitalItem {
  id: string;
  analogTitle: string;
  analogDetail: string;
  digitalTitle: string;
  digitalDetail: string;
}

export interface ModelCreditItem {
  title: string;
  author: string;
  license: string;
  source: string;
}
