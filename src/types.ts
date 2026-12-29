export type AircraftShape =
  | 'a380'
  | 'b747'
  | 'widebody'
  | 'quadjet'
  | 'narrowbody'
  | 'regional_jet'
  | 'turboprop'
  | 'bizjet'
  | 'light_prop'
  | 'helicopter'
  | 'fighter';

export type WingtipStyle =
  | 'sharklet'
  | 'blended'
  | 'split_scimitar'
  | 'raked'
  | 'fence'
  | 'a350_curve'
  | 'straight';

export type WindshieldStyle =
  | 'a350_mask'
  | 'b787_curved'
  | 'b737_angular'
  | 'a320_classic'
  | 'a380_low'
  | 'b747_upper'
  | 'turboprop'
  | 'bizjet';

export type EngineStyle =
  | 'turbofan_chevron'
  | 'turbofan_large'
  | 'turbofan_std'
  | 'turbofan_quad'
  | 'rear_jet'
  | 'turboprop'
  | 'piston_nose'
  | 'rotor';

export interface AircraftSpec {
  code: string;
  model: string;
  manufacturer: string;
  fleetClass: string;
  shape: AircraftShape;
  engines: string;
  wingspanM: number;
  lengthM: number;
  visualScale: number;
  wingtip: WingtipStyle;
  windshield: WindshieldStyle;
  engineStyle: EngineStyle;
  stretched?: boolean;
}

export interface AirportInfo {
  iata: string;
  icao: string;
  name: string;
  city: string;
}

export interface PenKulTag {
  airport: 'PEN' | 'KUL';
  movement: 'ARRIVAL' | 'DEPARTURE';
  source: 'confirmed' | 'estimated';
}

export type FlightStatus = 'DEPARTURE' | 'ARRIVAL' | 'FLYBY';
export type TimelineBucket = 'CURRENT' | 'UPCOMING' | 'PAST';

export interface ScheduleInfo {
  scheduledTime: string | null;
  flightStatus: string;
  terminal: string | null;
  gate: string | null;
}

export interface Flight {
  hex: string;
  callsign: string;
  flightIata: string | null;
  airlineIcao: string | null;
  airlineName: string | null;
  registration: string | null;
  typeCode: string | null;
  isEstimatedType?: boolean;
  category: string | null;
  altFt: number | null;
  onGround: boolean;
  groundSpeedKt: number | null;
  track: number | null;
  verticalRateFpm: number;
  distanceKm: number;
  bearingFromUser: number;
  route: {
    origin: AirportInfo | null;
    destination: AirportInfo | null;
  } | null;
  status: FlightStatus;
  penKulTags: PenKulTag[];
  timelineBucket: TimelineBucket;
  eventTimeMs: number | null;
  scheduleInfo?: ScheduleInfo | null;
  dataSource?: 'adsb' | 'schedule';
}

export interface ScheduleStatus {
  airport: 'PEN' | 'KUL' | null;
  configured: boolean;
  provider: string | null;
  cachedUntil: string | null;
  error: string | null;
}

export interface LocationPreset {
  id: string;
  label: string;
  shortLabel: string;
  lat: number;
  lon: number;
}
