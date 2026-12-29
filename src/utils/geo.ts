import type { LocationPreset } from '../types';

export const LOCATION_PRESETS: LocationPreset[] = [
  {
    id: 'penang',
    label: 'Penang International (PEN)',
    shortLabel: 'Penang · PEN',
    lat: 5.2971,
    lon: 100.2769,
  },
  {
    id: 'kuala-lumpur',
    label: 'Kuala Lumpur International (KUL)',
    shortLabel: 'Kuala Lumpur · KUL',
    lat: 2.7456,
    lon: 101.7072,
  },
];

const COMPASS_16 = [
  'N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE',
  'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW',
];

const COMPASS_8_FULL: Record<string, string> = {
  N: 'Northbound',
  NE: 'Northeast-bound',
  E: 'Eastbound',
  SE: 'Southeast-bound',
  S: 'Southbound',
  SW: 'Southwest-bound',
  W: 'Westbound',
  NW: 'Northwest-bound',
};

export function degToCompass(deg: number | null): string {
  if (deg === null || !Number.isFinite(deg)) return '—';
  const idx = Math.round((((deg % 360) + 360) % 360) / 22.5) % 16;
  return COMPASS_16[idx];
}

export function degToDirectionLabel(deg: number | null): string {
  if (deg === null || !Number.isFinite(deg)) return 'Heading unknown';
  const idx = Math.round((((deg % 360) + 360) % 360) / 45) % 8;
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return COMPASS_8_FULL[dirs[idx]];
}

export function formatCoord(lat: number, lon: number): string {
  const ns = lat >= 0 ? 'N' : 'S';
  const ew = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(4)}° ${ns}  ${Math.abs(lon).toFixed(4)}° ${ew}`;
}
