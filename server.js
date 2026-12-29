import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
try {
  process.loadEnvFile?.(path.join(__dirname, '.env'));
} catch (err) {
  if (err?.code !== 'ENOENT') throw err;
}

const app = express();
app.use(express.json({ limit: '10kb' }));

const MAX_RADIUS_KM = 50;
const QUERY_RADIUS_NM = 30;

// 2-hour cache for airport arrival/departure schedule APIs (protects free-tier quota)
const SCHEDULE_CACHE_TTL_MS = 2 * 60 * 60 * 1000;
const scheduleCache = new Map(); // airportCode -> { ts, provider, items }

// 2-hour cache for route lookups & short cache for free ADS-B fly-by feed
const ADSB_CACHE_TTL_MS = 2 * 60 * 60 * 1000;
const adsbCache = new Map(); // key -> { ts, data, provider }

const routeCache = new Map();
const ROUTE_CACHE_TTL_MS = 2 * 60 * 60 * 1000;
const routeInFlight = new Set();

const AIRPORTS = {
  PEN: { iata: 'PEN', icao: 'WMKP', name: 'Penang International', lat: 5.2971, lon: 100.2769 },
  KUL: { iata: 'KUL', icao: 'WMKK', name: 'Kuala Lumpur International', lat: 2.7456, lon: 101.7072 },
};

const AIRLINE_PREFIX = {
  // Malaysia
  MAS: { iata: 'MH', name: 'Malaysia Airlines' },
  AXM: { iata: 'AK', name: 'AirAsia' },
  XAX: { iata: 'D7', name: 'AirAsia X' },
  MXD: { iata: 'OD', name: 'Batik Air Malaysia' },
  FFM: { iata: 'FY', name: 'Firefly' },
  MWG: { iata: 'MY', name: 'MASwings' },
  RMY: { iata: 'TH', name: 'Raya Airways' },

  // AirAsia Group regional
  AWQ: { iata: 'QZ', name: 'Indonesia AirAsia' },
  AIQ: { iata: 'FD', name: 'Thai AirAsia' },
  TAX: { iata: 'XJ', name: 'Thai AirAsia X' },
  APG: { iata: 'Z2', name: 'Philippines AirAsia' },
  KTC: { iata: 'KT', name: 'AirAsia Cambodia' },

  // Singapore
  SIA: { iata: 'SQ', name: 'Singapore Airlines' },
  SQC: { iata: 'SQ', name: 'Singapore Airlines Cargo' },
  TGW: { iata: 'TR', name: 'Scoot' },
  JSA: { iata: '3K', name: 'Jetstar Asia' },

  // Hong Kong, Macau & Taiwan
  CPA: { iata: 'CX', name: 'Cathay Pacific' },
  HKE: { iata: 'UO', name: 'HK Express' },
  CRK: { iata: 'HX', name: 'Hong Kong Airlines' },
  HGB: { iata: 'HB', name: 'Greater Bay Airlines' },
  AHK: { iata: 'LD', name: 'Air Hong Kong' },
  AMU: { iata: 'NX', name: 'Air Macau' },
  EVA: { iata: 'BR', name: 'EVA Air' },
  CAL: { iata: 'CI', name: 'China Airlines' },
  SJX: { iata: 'JX', name: 'STARLUX Airlines' },
  TTW: { iata: 'IT', name: 'Tigerair Taiwan' },

  // China
  CSN: { iata: 'CZ', name: 'China Southern Airlines' },
  CES: { iata: 'MU', name: 'China Eastern Airlines' },
  CCA: { iata: 'CA', name: 'Air China' },
  DKH: { iata: 'HO', name: 'Juneyao Air' },
  CSZ: { iata: 'ZH', name: 'Shenzhen Airlines' },
  CSH: { iata: 'FM', name: 'Shanghai Airlines' },
  CXA: { iata: 'MF', name: 'XiamenAir' },
  CSC: { iata: '3U', name: 'Sichuan Airlines' },
  CQH: { iata: '9C', name: 'Spring Airlines' },
  JYH: { iata: 'AQ', name: '9 Air' },
  CDC: { iata: 'GJ', name: 'Loong Air' },
  QDA: { iata: 'QW', name: 'Qingdao Airlines' },
  CHH: { iata: 'HU', name: 'Hainan Airlines' },

  // Japan & Korea
  TZP: { iata: 'ZG', name: 'ZIPAIR Tokyo' },
  ANA: { iata: 'NH', name: 'All Nippon Airways' },
  JAL: { iata: 'JL', name: 'Japan Airlines' },
  APJ: { iata: 'MM', name: 'Peach Aviation' },
  KAL: { iata: 'KE', name: 'Korean Air' },
  AAR: { iata: 'OZ', name: 'Asiana Airlines' },
  TWB: { iata: 'TW', name: "T'way Air" },
  JJA: { iata: '7C', name: 'Jeju Air' },
  JNA: { iata: 'LJ', name: 'Jin Air' },

  // Southeast Asia
  THA: { iata: 'TG', name: 'Thai Airways' },
  TLM: { iata: 'SL', name: 'Thai Lion Air' },
  TVJ: { iata: 'VZ', name: 'Thai Vietjet Air' },
  BKP: { iata: 'PG', name: 'Bangkok Airways' },
  NOK: { iata: 'DD', name: 'Nok Air' },
  GIA: { iata: 'GA', name: 'Garuda Indonesia' },
  BTK: { iata: 'ID', name: 'Batik Air' },
  LNI: { iata: 'JT', name: 'Lion Air' },
  CTV: { iata: 'QG', name: 'Citilink' },
  TNU: { iata: '8B', name: 'TransNusa' },
  SJV: { iata: 'IU', name: 'Super Air Jet' },
  PAS: { iata: 'IP', name: 'Pelita Air' },
  MYU: { iata: '2Y', name: 'My Indo Airlines' },
  CEB: { iata: '5J', name: 'Cebu Pacific' },
  PAL: { iata: 'PR', name: 'Philippine Airlines' },
  VJC: { iata: 'VJ', name: 'VietJet Air' },
  HVN: { iata: 'VN', name: 'Vietnam Airlines' },
  BAV: { iata: 'QH', name: 'Bamboo Airways' },
  RBA: { iata: 'BI', name: 'Royal Brunei Airlines' },
  MMA: { iata: '8M', name: 'Myanmar Airways International' },

  // South Asia & Central Asia
  IGO: { iata: '6E', name: 'IndiGo' },
  AIC: { iata: 'AI', name: 'Air India' },
  AXB: { iata: 'IX', name: 'Air India Express' },
  ALK: { iata: 'UL', name: 'SriLankan Airlines' },
  DRK: { iata: 'KB', name: 'Drukair' },
  BBC: { iata: 'BG', name: 'Biman Bangladesh Airlines' },
  USB: { iata: 'BS', name: 'US-Bangla Airlines' },
  PIA: { iata: 'PK', name: 'Pakistan International Airlines' },
  RNA: { iata: 'RA', name: 'Nepal Airlines' },
  HIM: { iata: 'H9', name: 'Himalaya Airlines' },
  KZR: { iata: 'KC', name: 'Air Astana' },
  UZB: { iata: 'HY', name: 'Uzbekistan Airways' },

  // Middle East
  QTR: { iata: 'QR', name: 'Qatar Airways' },
  UAE: { iata: 'EK', name: 'Emirates' },
  FDB: { iata: 'FZ', name: 'flydubai' },
  ETD: { iata: 'EY', name: 'Etihad Airways' },
  SVA: { iata: 'SV', name: 'Saudia' },
  OMA: { iata: 'WY', name: 'Oman Air' },
  KAC: { iata: 'KU', name: 'Kuwait Airways' },
  GFA: { iata: 'GF', name: 'Gulf Air' },
  JZR: { iata: 'J9', name: 'Jazeera Airways' },

  // Europe, Africa & Oceania
  THY: { iata: 'TK', name: 'Turkish Airlines' },
  BAW: { iata: 'BA', name: 'British Airways' },
  KLM: { iata: 'KL', name: 'KLM Royal Dutch Airlines' },
  DLH: { iata: 'LH', name: 'Lufthansa' },
  AFR: { iata: 'AF', name: 'Air France' },
  SWR: { iata: 'LX', name: 'SWISS' },
  FIN: { iata: 'AY', name: 'Finnair' },
  AUA: { iata: 'OS', name: 'Austrian Airlines' },
  ETH: { iata: 'ET', name: 'Ethiopian Airlines' },
  MAU: { iata: 'MK', name: 'Air Mauritius' },
  QFA: { iata: 'QF', name: 'Qantas' },
  JST: { iata: 'JQ', name: 'Jetstar Airways' },
  VOZ: { iata: 'VA', name: 'Virgin Australia' },
  ANZ: { iata: 'NZ', name: 'Air New Zealand' },

  // Cargo
  FDX: { iata: 'FX', name: 'FedEx Express' },
  UPS: { iata: '5X', name: 'UPS Airlines' },
  DHL: { iata: 'D0', name: 'DHL Air' },
  GEC: { iata: 'LH', name: 'Lufthansa Cargo' },
  CLX: { iata: 'CV', name: 'Cargolux' },
  GTI: { iata: '5Y', name: 'Atlas Air' },
  PAC: { iata: 'PO', name: 'Polar Air Cargo' },
  CKS: { iata: 'K4', name: 'Kalitta Air' },
  AZG: { iata: '7L', name: 'Silk Way West Airlines' },
};

const IATA_TO_ICAO = Object.fromEntries(
  Object.entries(AIRLINE_PREFIX).map(([icao, v]) => [v.iata, { icao, name: v.name }])
);

function toRad(deg) {
  return (deg * Math.PI) / 180;
}

function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function bearingDeg(lat1, lon1, lat2, lon2) {
  const dLon = toRad(lon2 - lon1);
  const y = Math.sin(dLon) * Math.cos(toRad(lat2));
  const x =
    Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
    Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(dLon);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

function angleDiff(a, b) {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
}

function deriveFlightInfo(callsign) {
  if (!callsign) return { iata: null, airlineIcao: null, airlineName: null };
  const match = callsign.match(/^([A-Z]{3})(\d+[A-Z]?)$/);
  if (!match) return { iata: null, airlineIcao: null, airlineName: null };
  const prefix = match[1];
  const entry = AIRLINE_PREFIX[prefix];
  return {
    iata: entry ? `${entry.iata}${match[2]}` : null,
    airlineIcao: prefix,
    airlineName: entry ? entry.name : null,
  };
}

function nearestTrackedAirport(lat, lon) {
  const distPen = haversineKm(lat, lon, AIRPORTS.PEN.lat, AIRPORTS.PEN.lon);
  const distKul = haversineKm(lat, lon, AIRPORTS.KUL.lat, AIRPORTS.KUL.lon);
  if (distPen <= distKul && distPen <= 80) return 'PEN';
  if (distKul <= 80) return 'KUL';
  return null;
}

function inferTypeCodeFromModel(model) {
  if (!model) return null;
  const m = model.toUpperCase();
  if (m.includes('A380')) return 'A388';
  if (m.includes('747-8')) return 'B748';
  if (m.includes('747')) return 'B744';
  if (m.includes('A350-1000')) return 'A35K';
  if (m.includes('A350')) return 'A359';
  if (m.includes('A330-900') || m.includes('A339')) return 'A339';
  if (m.includes('A330-200')) return 'A332';
  if (m.includes('A330')) return 'A333';
  if (m.includes('777-300')) return 'B77W';
  if (m.includes('777')) return 'B772';
  if (m.includes('787-10')) return 'B78X';
  if (m.includes('787-9')) return 'B789';
  if (m.includes('787')) return 'B788';
  if (m.includes('A321NEO') || m.includes('A21N')) return 'A21N';
  if (m.includes('A321')) return 'A321';
  if (m.includes('A320NEO') || m.includes('A20N')) return 'A20N';
  if (m.includes('A320')) return 'A320';
  if (m.includes('A319')) return 'A319';
  if (m.includes('737 MAX 8') || m.includes('737-8 MAX')) return 'B38M';
  if (m.includes('737-800') || m.includes('737-8')) return 'B738';
  if (m.includes('737')) return 'B738';
  if (m.includes('ATR 72-600')) return 'AT76';
  if (m.includes('ATR 72') || m.includes('ATR72')) return 'AT75';
  if (m.includes('ATR 42')) return 'AT45';
  if (m.includes('E190') || m.includes('190')) return 'E190';
  return null;
}

// --- Typical fleet fallback when /schedules omits aircraft_icao ---
const TYPICAL_FLEET_BY_AIRLINE = {
  AXM: 'A320',
  AWQ: 'A320',
  AIQ: 'A320',
  APG: 'A320',
  KTC: 'A320',
  XAX: 'A333',
  TAX: 'A333',
  FFM: 'AT75',
  MAS: 'B738',
  MXD: 'B738',
  BTK: 'A320',
  LNI: 'B738',
  TLM: 'B738',
  TGW: 'A20N',
  JSA: 'A320',
  SIA: 'B738',
  HKE: 'A20N',
  TZP: 'B788',
  DKH: 'A320',
  CQH: 'A320',
  CSZ: 'B738',
  CSH: 'B738',
  CXA: 'B738',
  CSN: 'A320',
  CES: 'A320',
  CCA: 'A320',
  CPA: 'A333',
  QTR: 'B789',
  UAE: 'B77W',
  FDB: 'B38M',
  IGO: 'A20N',
  TNU: 'A320',
  DRK: 'A319',
  VJC: 'A321',
  TVJ: 'A320',
  CEB: 'A20N',
  RBA: 'A20N',
  MMA: 'A319',
};

// --- AirLabs Live Flights + 2-Hour Airport Schedules ---

const AIRLABS_CORRIDOR_BBOX = '2.1,99.5,5.9,102.4'; // Covers KUL & PEN in 1 call
const LIVE_FLIGHTS_CACHE_TTL_MS = 2 * 60 * 1000; // 2 min default; bypassed on manual Refresh
const liveFlightsCache = new Map();

function parseAirLabsUtcMs(s) {
  if (!s) return null;
  const iso = s.includes('T') ? s : `${s.replace(' ', 'T')}Z`;
  const t = Date.parse(iso);
  return Number.isFinite(t) ? t : null;
}

async function fetchAirLabsLiveFlights(apiKey) {
  const url = `https://airlabs.co/api/v9/flights?bbox=${AIRLABS_CORRIDOR_BBOX}&api_key=${encodeURIComponent(apiKey)}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const resp = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!resp.ok) throw new Error(`AirLabs HTTP ${resp.status}`);
    const json = await resp.json();
    if (json?.error?.message) throw new Error(`AirLabs: ${json.error.message}`);
    return Array.isArray(json?.response) ? json.response : [];
  } finally {
    clearTimeout(timer);
  }
}

async function fetchAirLabsAirportSchedules(airportCode, apiKey) {
  const [depResp, arrResp] = await Promise.all([
    fetch(`https://airlabs.co/api/v9/schedules?dep_iata=${airportCode}&api_key=${encodeURIComponent(apiKey)}`),
    fetch(`https://airlabs.co/api/v9/schedules?arr_iata=${airportCode}&api_key=${encodeURIComponent(apiKey)}`),
  ]);

  if (!depResp.ok && !arrResp.ok) {
    throw new Error(`AirLabs Schedules HTTP ${depResp.status}/${arrResp.status}`);
  }

  const depJson = depResp.ok ? await depResp.json() : { response: [] };
  const arrJson = arrResp.ok ? await arrResp.json() : { response: [] };

  const normalize = (row, movement) => {
    const flightIata = row.flight_iata || null;
    const callsign = row.flight_icao || flightIata || 'UNKNOWN';
    const airlineIcao =
      row.airline_icao ||
      (row.airline_iata && IATA_TO_ICAO[row.airline_iata]?.icao) ||
      null;
    const airlineName =
      (airlineIcao && AIRLINE_PREFIX[airlineIcao]?.name) ||
      (row.airline_iata && IATA_TO_ICAO[row.airline_iata]?.name) ||
      row.airline_iata ||
      null;

    const scheduledLocal =
      movement === 'DEPARTURE'
        ? row.dep_actual || row.dep_estimated || row.dep_time || null
        : row.arr_actual || row.arr_estimated || row.arr_time || null;

    const eventTimeMs =
      movement === 'DEPARTURE'
        ? parseAirLabsUtcMs(row.dep_actual_utc || row.dep_estimated_utc || row.dep_time_utc)
        : parseAirLabsUtcMs(row.arr_actual_utc || row.arr_estimated_utc || row.arr_time_utc);

    const exactType = row.aircraft_icao ? String(row.aircraft_icao).trim().toUpperCase() : null;
    const inferredType = !exactType && airlineIcao ? TYPICAL_FLEET_BY_AIRLINE[airlineIcao] || null : null;

    return {
      hex: `sched-${airportCode}-${movement}-${flightIata || callsign}-${eventTimeMs || ''}`,
      callsign,
      flightIata,
      airlineIcao,
      airlineName,
      registration: row.reg_number || null,
      typeCode: exactType || inferredType,
      isEstimatedType: Boolean(!exactType && inferredType),
      category: null,
      altFt: null,
      onGround: row.status === 'landed' || row.status === 'scheduled',
      groundSpeedKt: null,
      track: movement === 'DEPARTURE' ? 140 : 320,
      verticalRateFpm: 0,
      distanceKm: 0,
      bearingFromUser: 0,
      route: {
        origin: row.dep_iata ? { iata: row.dep_iata, icao: row.dep_icao || '', name: '', city: '' } : null,
        destination: row.arr_iata ? { iata: row.arr_iata, icao: row.arr_icao || '', name: '', city: '' } : null,
      },
      status: movement,
      penKulTags: [{ airport: airportCode, movement, source: 'confirmed' }],
      eventTimeMs,
      scheduleInfo: {
        scheduledTime: scheduledLocal,
        flightStatus: row.status || 'scheduled',
        terminal: movement === 'DEPARTURE' ? row.dep_terminal || null : row.arr_terminal || null,
        gate: movement === 'DEPARTURE' ? row.dep_gate || null : row.arr_gate || null,
      },
      dataSource: 'schedule',
    };
  };

  // Deduplicate codeshares (skip rows where cs_flight_iata is set) and cancelled flights
  const filterValid = (rows, movement) =>
    (Array.isArray(rows) ? rows : [])
      .filter((row) => row.status !== 'cancelled' && !row.cs_flight_iata)
      .map((row) => normalize(row, movement));

  return [
    ...filterValid(depJson?.response, 'DEPARTURE'),
    ...filterValid(arrJson?.response, 'ARRIVAL'),
  ];
}

function normalizeAirLabsLiveFlight(row, userLat, userLon, localAirport) {
  const distKm = haversineKm(userLat, userLon, row.lat, row.lng);
  const flightIata = row.flight_iata || null;
  const callsign = row.flight_icao || flightIata || row.reg_number || row.hex?.toUpperCase() || 'UNKNOWN';
  const airlineIcao =
    row.airline_icao ||
    (row.airline_iata && IATA_TO_ICAO[row.airline_iata]?.icao) ||
    null;
  const airlineName =
    (airlineIcao && AIRLINE_PREFIX[airlineIcao]?.name) ||
    (row.airline_iata && IATA_TO_ICAO[row.airline_iata]?.name) ||
    row.airline_iata ||
    null;

  const route =
    row.dep_iata || row.arr_iata
      ? {
          origin: row.dep_iata
            ? { iata: row.dep_iata, icao: row.dep_icao || '', name: '', city: '' }
            : null,
          destination: row.arr_iata
            ? { iata: row.arr_iata, icao: row.arr_icao || '', name: '', city: '' }
            : null,
        }
      : null;

  const altFt = typeof row.alt === 'number' ? Math.round(row.alt * 3.28084) : null;
  const speedKt = typeof row.speed === 'number' ? Math.round(row.speed / 1.852) : null;
  const track = typeof row.dir === 'number' ? Math.round(row.dir) : null;
  const vRateFpm = typeof row.v_speed === 'number' ? Math.round(row.v_speed * 196.85) : 0;

  const { status, tags } = classifyMovement(
    { lat: row.lat, lon: row.lng, alt_baro: altFt, baro_rate: vRateFpm, track },
    route,
    localAirport
  );

  return {
    hex: String(row.hex || callsign).toLowerCase(),
    callsign,
    flightIata,
    airlineIcao,
    airlineName,
    registration: row.reg_number || null,
    typeCode: row.aircraft_icao ? String(row.aircraft_icao).trim().toUpperCase() : null,
    isEstimatedType: false,
    category: null,
    altFt,
    onGround: row.status === 'landed' || (altFt !== null && altFt < 100),
    groundSpeedKt: speedKt,
    track,
    verticalRateFpm: vRateFpm,
    distanceKm: Math.round(distKm * 10) / 10,
    bearingFromUser: Math.round(bearingDeg(userLat, userLon, row.lat, row.lng)),
    route,
    status,
    penKulTags: tags,
    timelineBucket: 'CURRENT',
    eventTimeMs: Date.now(),
    scheduleInfo: null,
    dataSource: 'adsb',
  };
}

async function getAirLabsData(userLat, userLon, airlabsKeyOverride, localAirport, forceLive) {
  const airlabsKey = (airlabsKeyOverride || process.env.AIRLABS_API_KEY || '').trim();

  // 1. Live airborne flights (refreshed on manual Refresh click, 2-min cache otherwise)
  const liveCached = liveFlightsCache.get('CORRIDOR');
  let rawLive = null;
  let liveTs = null;
  let liveError = null;

  if (!forceLive && liveCached && Date.now() - liveCached.ts < LIVE_FLIGHTS_CACHE_TTL_MS) {
    rawLive = liveCached.items;
    liveTs = liveCached.ts;
  } else if (airlabsKey) {
    try {
      rawLive = await fetchAirLabsLiveFlights(airlabsKey);
      liveTs = Date.now();
      liveFlightsCache.set('CORRIDOR', { ts: liveTs, items: rawLive });
    } catch (err) {
      if (liveCached) {
        rawLive = liveCached.items;
        liveTs = liveCached.ts;
      } else {
        liveError = err?.message || 'AirLabs live fetch failed';
      }
    }
  }

  // 2. Airport schedules for Upcoming & Past 2-hour window (strictly 2-hour cache)
  const schedKey = localAirport ? `SCHED_${localAirport}` : null;
  const schedCached = schedKey ? scheduleCache.get(schedKey) : null;
  let rawSchedules = [];
  let schedTs = null;

  if (schedCached && Date.now() - schedCached.ts < SCHEDULE_CACHE_TTL_MS) {
    rawSchedules = schedCached.items;
    schedTs = schedCached.ts;
  } else if (schedKey && airlabsKey) {
    try {
      rawSchedules = await fetchAirLabsAirportSchedules(localAirport, airlabsKey);
      schedTs = Date.now();
      scheduleCache.set(schedKey, { ts: schedTs, provider: 'AirLabs', items: rawSchedules });
    } catch {
      if (schedCached) {
        rawSchedules = schedCached.items;
        schedTs = schedCached.ts;
      }
    }
  }

  const configured = Boolean(airlabsKey || liveCached || schedCached);
  if (!configured) {
    return {
      configured: false,
      provider: null,
      ts: null,
      expiresAt: null,
      liveItems: [],
      scheduleItems: [],
    };
  }

  const liveItems = (rawLive || [])
    .filter((row) => typeof row.lat === 'number' && typeof row.lng === 'number')
    .map((row) => normalizeAirLabsLiveFlight(row, userLat, userLon, localAirport))
    .filter((f) => f.distanceKm <= MAX_RADIUS_KM)
    .sort((a, b) => a.distanceKm - b.distanceKm);

  // Filter cached schedules dynamically to +/- 2 hours around NOW and assign timelineBucket
  const nowMs = Date.now();
  const TWO_HOURS_MS = 2 * 60 * 60 * 1000;
  const CURRENT_WINDOW_MS = 10 * 60 * 1000; // within +/- 10 min or actively en-route

  const scheduleItems = (rawSchedules || [])
    .filter((item) => {
      if (!item.eventTimeMs) return false;
      const diff = item.eventTimeMs - nowMs;
      return diff >= -TWO_HOURS_MS && diff <= TWO_HOURS_MS;
    })
    .map((item) => {
      const diff = item.eventTimeMs - nowMs;
      const st = (item.scheduleInfo?.flightStatus || '').toLowerCase();
      let timelineBucket = 'UPCOMING';
      if (st === 'landed' || diff < -CURRENT_WINDOW_MS) {
        timelineBucket = 'PAST';
      } else if (st === 'active' || Math.abs(diff) <= CURRENT_WINDOW_MS) {
        timelineBucket = 'CURRENT';
      } else {
        timelineBucket = 'UPCOMING';
      }
      return { ...item, timelineBucket };
    });

  return {
    configured: true,
    provider: 'AirLabs',
    error: liveError,
    ts: liveTs || schedTs,
    expiresAt: schedTs ? schedTs + SCHEDULE_CACHE_TTL_MS : null,
    liveItems,
    scheduleItems,
  };
}

// --- Free ADS-B Fly-by Feed (adsb.lol + adsb.fi) ---

async function fetchRouteFromAdsbdb(callsign) {
  if (!callsign || !/^[A-Z0-9]{3,10}$/.test(callsign)) return null;
  const cached = routeCache.get(callsign);
  if (cached && Date.now() - cached.ts < ROUTE_CACHE_TTL_MS) {
    return cached.route;
  }
  if (routeInFlight.has(callsign)) return null;
  routeInFlight.add(callsign);
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    const resp = await fetch(`https://api.adsbdb.com/v0/callsign/${encodeURIComponent(callsign)}`, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    clearTimeout(timer);
    if (!resp.ok) {
      routeCache.set(callsign, { ts: Date.now(), route: null });
      return null;
    }
    const json = await resp.json();
    const fr = json?.response?.flightroute;
    if (!fr || typeof fr !== 'object') {
      routeCache.set(callsign, { ts: Date.now(), route: null });
      return null;
    }
    const route = {
      callsignIata: fr.callsign_iata || null,
      airlineIcao: fr.airline?.icao || null,
      airlineName: fr.airline?.name || null,
      origin: fr.origin
        ? {
            iata: fr.origin.iata_code || '',
            icao: fr.origin.icao_code || '',
            name: fr.origin.name || '',
            city: fr.origin.municipality || '',
          }
        : null,
      destination: fr.destination
        ? {
            iata: fr.destination.iata_code || '',
            icao: fr.destination.icao_code || '',
            name: fr.destination.name || '',
            city: fr.destination.municipality || '',
          }
        : null,
    };
    routeCache.set(callsign, { ts: Date.now(), route });
    return route;
  } catch {
    return null;
  } finally {
    routeInFlight.delete(callsign);
  }
}

function classifyMovement(ac, route, localAirport) {
  if (!localAirport || !AIRPORTS[localAirport]) {
    return { status: 'FLYBY', tags: [] };
  }

  const apt = AIRPORTS[localAirport];
  const tags = [];

  if (route?.origin?.iata === apt.iata || route?.origin?.icao === apt.icao) {
    tags.push({ airport: localAirport, movement: 'DEPARTURE', source: 'confirmed' });
  }
  if (route?.destination?.iata === apt.iata || route?.destination?.icao === apt.icao) {
    tags.push({ airport: localAirport, movement: 'ARRIVAL', source: 'confirmed' });
  }

  if (tags.length > 0) {
    return { status: tags[0].movement, tags };
  }

  // If route is already known and doesn't touch localAirport, it's definitely a fly-by
  if (route?.origin?.iata || route?.destination?.iata) {
    return { status: 'FLYBY', tags: [] };
  }

  // Fallback flight-profile estimation only when route is unknown and plane is near localAirport
  const altFt = typeof ac.alt_baro === 'number' ? ac.alt_baro : null;
  const vRate = typeof ac.baro_rate === 'number' ? ac.baro_rate : 0;
  const track = typeof ac.track === 'number' ? ac.track : null;

  if (altFt !== null && altFt < 18000 && track !== null) {
    const distKm = haversineKm(ac.lat, ac.lon, apt.lat, apt.lon);
    if (distKm <= 50) {
      const bearingToApt = bearingDeg(ac.lat, ac.lon, apt.lat, apt.lon);
      const bearingFromApt = (bearingToApt + 180) % 360;
      const headingToApt = angleDiff(track, bearingToApt) <= 60;
      const headingFromApt = angleDiff(track, bearingFromApt) <= 65;

      if ((vRate <= -250 || altFt < 4500) && headingToApt) {
        tags.push({ airport: localAirport, movement: 'ARRIVAL', source: 'estimated' });
        return { status: 'ARRIVAL', tags };
      }
      if ((vRate >= 250 || altFt < 6000) && headingFromApt) {
        tags.push({ airport: localAirport, movement: 'DEPARTURE', source: 'estimated' });
        return { status: 'DEPARTURE', tags };
      }
    }
  }

  return { status: 'FLYBY', tags: [] };
}

async function queryFeed(name, url, listKey) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);
  try {
    const resp = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json', 'User-Agent': 'MY-SkyRadar-PWA/2.2' },
    });
    clearTimeout(timer);
    if (!resp.ok) throw new Error(`${name} HTTP ${resp.status}`);
    const json = await resp.json();
    const list = Array.isArray(json?.[listKey]) ? json[listKey] : [];
    return { name, list };
  } finally {
    clearTimeout(timer);
  }
}

async function fetchLiveAdsb(lat, lon, forceRefresh = false) {
  const key = `${lat.toFixed(2)},${lon.toFixed(2)}`;
  const cached = adsbCache.get(key);
  if (!forceRefresh && cached && Date.now() - cached.ts < ADSB_CACHE_TTL_MS) {
    return { ...cached, fromCache: true };
  }

  const results = await Promise.allSettled([
    queryFeed('adsb.lol', `https://api.adsb.lol/v2/point/${lat}/${lon}/${QUERY_RADIUS_NM}`, 'ac'),
    queryFeed('adsb.fi', `https://opendata.adsb.fi/api/v2/lat/${lat}/lon/${lon}/dist/${QUERY_RADIUS_NM}`, 'aircraft'),
  ]);

  const byHex = new Map();
  const activeProviders = [];
  let lastError = 'Unable to reach live ADS-B data feeds.';

  for (const r of results) {
    if (r.status === 'fulfilled') {
      activeProviders.push(r.value.name);
      for (const ac of r.value.list) {
        if (!ac?.hex) continue;
        const hex = String(ac.hex).toLowerCase();
        const existing = byHex.get(hex);
        const acSeen = typeof ac.seen === 'number' ? ac.seen : 999;
        const exSeen = existing && typeof existing.seen === 'number' ? existing.seen : 999;
        if (!existing || acSeen < exSeen) {
          byHex.set(hex, ac);
        }
      }
    } else {
      lastError = r.reason?.message || lastError;
    }
  }

  if (activeProviders.length > 0) {
    const entry = {
      ts: Date.now(),
      data: Array.from(byHex.values()),
      provider: activeProviders.join(' + '),
      fromCache: false,
    };
    adsbCache.set(key, entry);
    return entry;
  }

  if (cached) return { ...cached, stale: true, fromCache: true };
  throw new Error(lastError);
}

app.get('/api/flights', async (req, res) => {
  const lat = Number(req.query.lat);
  const lon = Number(req.query.lon);
  const forceAdsb = req.query.force === '1';

  if (!Number.isFinite(lat) || Math.abs(lat) > 90 || !Number.isFinite(lon) || Math.abs(lon) > 180) {
    return res.status(400).json({ error: 'Valid lat and lon query parameters are required.' });
  }

  const airportCode = nearestTrackedAirport(lat, lon);
  const rawHeaderKey = req.get('x-airlabs-key');
  const headerAirLabsKey =
    typeof rawHeaderKey === 'string' && rawHeaderKey.trim().length <= 128
      ? rawHeaderKey.trim()
      : '';

  try {
    // Run ADS-B fly-by feed + AirLabs live & 2-hour cached schedules in parallel
    const [adsbResult, airlabsResult] = await Promise.all([
      fetchLiveAdsb(lat, lon, forceAdsb),
      getAirLabsData(lat, lon, headerAirLabsKey, airportCode, forceAdsb),
    ]);

    const { data: rawAircraft, provider: adsbProvider, ts, stale } = adsbResult;

    const within50km = rawAircraft
      .filter((ac) => typeof ac.lat === 'number' && typeof ac.lon === 'number')
      .map((ac) => ({ ac, distKm: haversineKm(lat, lon, ac.lat, ac.lon) }))
      .filter(({ distKm }) => distKm <= MAX_RADIUS_KM)
      .sort((a, b) => a.distKm - b.distKm);

    const toEnrich = [];
    for (const { ac } of within50km) {
      const cs = typeof ac.flight === 'string' ? ac.flight.trim().toUpperCase() : '';
      if (cs && !routeCache.has(cs) && !routeInFlight.has(cs) && toEnrich.length < 16) {
        toEnrich.push(cs);
      }
    }

    if (toEnrich.length > 0) {
      await Promise.race([
        Promise.allSettled(toEnrich.map((cs) => fetchRouteFromAdsbdb(cs))),
        new Promise((resolve) => setTimeout(resolve, 1800)),
      ]);
    }

    const adsbFlights = within50km.map(({ ac, distKm }) => {
      const callsign = typeof ac.flight === 'string' ? ac.flight.trim().toUpperCase() : '';
      const cachedRoute = callsign ? routeCache.get(callsign)?.route || null : null;
      const derived = deriveFlightInfo(callsign);
      const { status, tags } = classifyMovement(ac, cachedRoute, airportCode);

      return {
        hex: String(ac.hex || '').toLowerCase(),
        callsign: callsign || ac.r || ac.hex?.toUpperCase() || 'UNKNOWN',
        flightIata: cachedRoute?.callsignIata || derived.iata || null,
        airlineIcao: cachedRoute?.airlineIcao || derived.airlineIcao || null,
        airlineName: cachedRoute?.airlineName || derived.airlineName || null,
        registration: ac.r || null,
        typeCode: ac.t ? String(ac.t).trim().toUpperCase() : null,
        isEstimatedType: false,
        category: ac.category || null,
        altFt: ac.alt_baro === 'ground' ? 0 : typeof ac.alt_baro === 'number' ? ac.alt_baro : null,
        onGround: ac.alt_baro === 'ground',
        groundSpeedKt: typeof ac.gs === 'number' ? Math.round(ac.gs) : null,
        track: typeof ac.track === 'number' ? Math.round(ac.track) : null,
        verticalRateFpm: typeof ac.baro_rate === 'number' ? ac.baro_rate : 0,
        distanceKm: Math.round(distKm * 10) / 10,
        bearingFromUser: Math.round(bearingDeg(lat, lon, ac.lat, ac.lon)),
        route: cachedRoute
          ? { origin: cachedRoute.origin, destination: cachedRoute.destination }
          : null,
        status,
        penKulTags: tags,
        timelineBucket: 'CURRENT',
        eventTimeMs: Date.now(),
        scheduleInfo: null,
        dataSource: 'adsb',
      };
    });

    // 1. Live airborne flights (AirLabs live preferred over community ADS-B on duplicates)
    const airlabsLive = airlabsResult.liveItems || [];
    const seenLiveKeys = new Set(
      airlabsLive.flatMap((f) =>
        [f.hex, f.flightIata, f.callsign].filter(Boolean).map((s) => s.toUpperCase())
      )
    );
    const extraAdsb = adsbFlights.filter((af) => {
      const keys = [af.hex, af.flightIata, af.callsign].filter(Boolean).map((s) => s.toUpperCase());
      return !keys.some((k) => seenLiveKeys.has(k));
    });
    const allLive = [...airlabsLive, ...extraAdsb].sort((a, b) => a.distanceKm - b.distanceKm);

    // 2. Scheduled flights within +/- 2h window (deduplicated against live airborne flights)
    const allLiveCodes = new Set(
      allLive.flatMap((f) => [f.flightIata, f.callsign].filter(Boolean).map((s) => s.toUpperCase()))
    );
    const uniqueSchedules = (airlabsResult.scheduleItems || []).filter((sf) => {
      const keys = [sf.flightIata, sf.callsign].filter(Boolean).map((s) => s.toUpperCase());
      return !keys.some((k) => allLiveCodes.has(k));
    });

    const currentSchedules = uniqueSchedules
      .filter((f) => f.timelineBucket === 'CURRENT')
      .sort((a, b) => (a.eventTimeMs || 0) - (b.eventTimeMs || 0));

    const upcomingFlights = uniqueSchedules
      .filter((f) => f.timelineBucket === 'UPCOMING')
      .sort((a, b) => (a.eventTimeMs || 0) - (b.eventTimeMs || 0));

    const pastFlights = uniqueSchedules
      .filter((f) => f.timelineBucket === 'PAST')
      .sort((a, b) => (b.eventTimeMs || 0) - (a.eventTimeMs || 0));

    const mergedFlights = [
      ...allLive,
      ...currentSchedules,
      ...upcomingFlights,
      ...pastFlights,
    ];

    return res.json({
      provider: airlabsResult.provider ? `${adsbProvider} + ${airlabsResult.provider}` : adsbProvider,
      radiusKm: MAX_RADIUS_KM,
      updatedAt: new Date(airlabsResult.ts || ts).toISOString(),
      cacheTtlHours: 2,
      stale: Boolean(stale),
      scheduleStatus: {
        airport: airportCode,
        configured: airlabsResult.configured,
        provider: airlabsResult.provider,
        cachedUntil: airlabsResult.expiresAt ? new Date(airlabsResult.expiresAt).toISOString() : null,
        error: airlabsResult.error || null,
      },
      count: mergedFlights.length,
      flights: mergedFlights,
    });
  } catch (err) {
    return res.status(502).json({ error: err?.message || 'Failed to load live flight data.' });
  }
});

app.get('/api/health', (_req, res) => res.json({ ok: true }));

const distDir = path.join(__dirname, 'dist');
app.use(express.static(distDir));
app.use((req, res, next) =>
  req.method !== 'GET' || req.path.startsWith('/api/')
    ? next()
    : res.sendFile(path.join(distDir, 'index.html'), (err) => err && next())
);

const portArg = process.argv.find((a) => a.startsWith('--port='))?.split('=')[1];
const port = Number(process.env.PORT || portArg) || 8080;
const host = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';
app.listen(port, host, () => console.log(`Listening on http://localhost:${port}`));
