export type LiveryPattern =
  | 'emirates'
  | 'airasia'
  | 'malaysia'
  | 'firefly'
  | 'batik'
  | 'sia'
  | 'scoot'
  | 'cathay'
  | 'qatar'
  | 'thai'
  | 'garuda'
  | 'klm'
  | 'dhl'
  | 'jetstar'
  | 'standard';

export interface AirlineLivery {
  pattern: LiveryPattern;
  fuselage: string;
  belly: string;
  tail: string;
  tailAccent: string;
  tailAccent2?: string;
  stripe: string;
  engine: string;
  wingtipColor: string;
  titleText: string;
  titleColor: string;
  titleFont?: 'serif' | 'sans';
  subtitleText?: string;
}

const DEFAULT_LIVERY: AirlineLivery = {
  pattern: 'standard',
  fuselage: '#f8fafc',
  belly: '#d8dee6',
  tail: '#334155',
  tailAccent: '#94a3b8',
  stripe: '#64748b',
  engine: '#e2e8f0',
  wingtipColor: '#334155',
  titleText: '',
  titleColor: '#1e293b',
  titleFont: 'sans',
};

const AIRASIA_LIVERY: AirlineLivery = {
  pattern: 'airasia',
  fuselage: '#ffffff',
  belly: '#d8dee6',
  tail: '#e11d24',
  tailAccent: '#ffffff',
  stripe: '#e11d24',
  engine: '#e11d24',
  wingtipColor: '#e11d24',
  titleText: 'AirAsia',
  titleColor: '#e11d24',
  titleFont: 'sans',
};

const BATIK_LIVERY: AirlineLivery = {
  pattern: 'batik',
  fuselage: '#ffffff',
  belly: '#e2e8f0',
  tail: '#4c1d95',
  tailAccent: '#dc2626',
  tailAccent2: '#f59e0b',
  stripe: '#5b21b6',
  engine: '#f8fafc',
  wingtipColor: '#4c1d95',
  titleText: 'Batik Air',
  titleColor: '#4c1d95',
  titleFont: 'serif',
};

const JETSTAR_LIVERY: AirlineLivery = {
  pattern: 'jetstar',
  fuselage: '#e2e8f0',
  belly: '#cbd5e1',
  tail: '#ff5a00',
  tailAccent: '#ffffff',
  stripe: '#ff5a00',
  engine: '#ff5a00',
  wingtipColor: '#ff5a00',
  titleText: 'Jetstar',
  titleColor: '#1e293b',
  titleFont: 'sans',
};

const LIVERIES: Record<string, AirlineLivery> = {
  // Malaysia & Regional
  MAS: {
    pattern: 'malaysia',
    fuselage: '#ffffff',
    belly: '#dce3ec',
    tail: '#0b2241',
    tailAccent: '#d91f26',
    tailAccent2: '#1d4ed8',
    stripe: '#0b2241',
    engine: '#f8fafc',
    wingtipColor: '#0b2241',
    titleText: 'malaysia',
    titleColor: '#0b2241',
    titleFont: 'sans',
  },
  // All AirAsia Group ICAO codes (Malaysia, AirAsia X, Indonesia, Thai, Philippines, Cambodia)
  AXM: AIRASIA_LIVERY,
  XAX: { ...AIRASIA_LIVERY, titleText: 'AirAsia X' },
  AWQ: AIRASIA_LIVERY,
  AIQ: AIRASIA_LIVERY,
  APG: AIRASIA_LIVERY,
  TAX: { ...AIRASIA_LIVERY, titleText: 'Thai AirAsia X' },
  KTC: AIRASIA_LIVERY,

  FFM: {
    pattern: 'firefly',
    fuselage: '#ffffff',
    belly: '#e2e8f0',
    tail: '#f26522',
    tailAccent: '#facc15',
    stripe: '#f26522',
    engine: '#f26522',
    wingtipColor: '#f26522',
    titleText: 'Firefly',
    titleColor: '#f26522',
    titleFont: 'sans',
  },
  MXD: BATIK_LIVERY,
  BTK: BATIK_LIVERY,

  // Singapore
  SIA: {
    pattern: 'sia',
    fuselage: '#ffffff',
    belly: '#dce3ec',
    tail: '#10234d',
    tailAccent: '#e5a912',
    stripe: '#10234d',
    engine: '#f8fafc',
    wingtipColor: '#10234d',
    titleText: 'SINGAPORE AIRLINES',
    titleColor: '#10234d',
    titleFont: 'sans',
  },
  TGW: {
    pattern: 'scoot',
    fuselage: '#ffffff',
    belly: '#ffd400',
    tail: '#ffd400',
    tailAccent: '#111827',
    stripe: '#ffd400',
    engine: '#ffd400',
    wingtipColor: '#ffd400',
    titleText: 'scoot',
    titleColor: '#111827',
    titleFont: 'sans',
  },
  JSA: JETSTAR_LIVERY,
  JST: JETSTAR_LIVERY,

  // Middle East
  UAE: {
    pattern: 'emirates',
    fuselage: '#ffffff',
    belly: '#dce2ea',
    tail: '#ffffff',
    tailAccent: '#c8102e',
    tailAccent2: '#007a3d',
    stripe: '#b88a2e',
    engine: '#ffffff',
    wingtipColor: '#c8102e',
    titleText: 'Emirates',
    titleColor: '#b88a2e',
    titleFont: 'serif',
    subtitleText: 'الإمارات',
  },
  QTR: {
    pattern: 'qatar',
    fuselage: '#e7eaee',
    belly: '#cfd5dd',
    tail: '#5c0632',
    tailAccent: '#d6d3d1',
    stripe: '#5c0632',
    engine: '#e7eaee',
    wingtipColor: '#5c0632',
    titleText: 'QATAR',
    titleColor: '#5c0632',
    titleFont: 'sans',
  },
  ETD: {
    pattern: 'standard',
    fuselage: '#faf6ef',
    belly: '#d6c7b2',
    tail: '#6e5233',
    tailAccent: '#c59b43',
    stripe: '#c59b43',
    engine: '#e7e0d3',
    wingtipColor: '#6e5233',
    titleText: 'ETIHAD',
    titleColor: '#6e5233',
    titleFont: 'sans',
  },

  // East & Southeast Asia
  CPA: {
    pattern: 'cathay',
    fuselage: '#ffffff',
    belly: '#dce3ec',
    tail: '#006564',
    tailAccent: '#ffffff',
    stripe: '#006564',
    engine: '#006564',
    wingtipColor: '#006564',
    titleText: 'CATHAY PACIFIC',
    titleColor: '#006564',
    titleFont: 'sans',
  },
  HKE: {
    pattern: 'standard',
    fuselage: '#ffffff',
    belly: '#dce3ec',
    tail: '#6b21a8',
    tailAccent: '#ffffff',
    stripe: '#6b21a8',
    engine: '#6b21a8',
    wingtipColor: '#6b21a8',
    titleText: 'HK Express',
    titleColor: '#6b21a8',
    titleFont: 'sans',
  },
  TZP: {
    pattern: 'standard',
    fuselage: '#ffffff',
    belly: '#dce3ec',
    tail: '#1f2937',
    tailAccent: '#65a30d',
    stripe: '#65a30d',
    engine: '#f8fafc',
    wingtipColor: '#65a30d',
    titleText: 'ZIPAIR',
    titleColor: '#1f2937',
    titleFont: 'sans',
  },
  DKH: {
    pattern: 'standard',
    fuselage: '#ffffff',
    belly: '#dce3ec',
    tail: '#881337',
    tailAccent: '#d97706',
    stripe: '#881337',
    engine: '#881337',
    wingtipColor: '#881337',
    titleText: 'JUNEYAO AIR',
    titleColor: '#881337',
    titleFont: 'sans',
  },
  CSZ: {
    pattern: 'standard',
    fuselage: '#ffffff',
    belly: '#dce3ec',
    tail: '#b91c1c',
    tailAccent: '#f59e0b',
    stripe: '#b91c1c',
    engine: '#f8fafc',
    wingtipColor: '#b91c1c',
    titleText: 'Shenzhen Airlines',
    titleColor: '#b91c1c',
    titleFont: 'sans',
  },
  FDB: {
    pattern: 'standard',
    fuselage: '#ffffff',
    belly: '#dce3ec',
    tail: '#0284c7',
    tailAccent: '#f97316',
    stripe: '#f97316',
    engine: '#0284c7',
    wingtipColor: '#f97316',
    titleText: 'flydubai',
    titleColor: '#0284c7',
    titleFont: 'sans',
  },
  TLM: {
    pattern: 'standard',
    fuselage: '#ffffff',
    belly: '#dce3ec',
    tail: '#dc2626',
    tailAccent: '#facc15',
    stripe: '#dc2626',
    engine: '#f8fafc',
    wingtipColor: '#dc2626',
    titleText: 'Thai Lion Air',
    titleColor: '#dc2626',
    titleFont: 'sans',
  },
  QFA: {
    pattern: 'standard',
    fuselage: '#ffffff',
    belly: '#dce3ec',
    tail: '#dc2626',
    tailAccent: '#ffffff',
    stripe: '#dc2626',
    engine: '#f8fafc',
    wingtipColor: '#dc2626',
    titleText: 'QANTAS',
    titleColor: '#dc2626',
    titleFont: 'sans',
  },
  DLH: {
    pattern: 'standard',
    fuselage: '#ffffff',
    belly: '#dce3ec',
    tail: '#0b2241',
    tailAccent: '#facc15',
    stripe: '#0b2241',
    engine: '#f8fafc',
    wingtipColor: '#0b2241',
    titleText: 'Lufthansa',
    titleColor: '#0b2241',
    titleFont: 'sans',
  },
  THA: {
    pattern: 'thai',
    fuselage: '#ffffff',
    belly: '#dce3ec',
    tail: '#4a148c',
    tailAccent: '#d81b60',
    tailAccent2: '#f59e0b',
    stripe: '#4a148c',
    engine: '#f8fafc',
    wingtipColor: '#4a148c',
    titleText: 'THAI',
    titleColor: '#4a148c',
    titleFont: 'sans',
  },
  GIA: {
    pattern: 'garuda',
    fuselage: '#ffffff',
    belly: '#dce3ec',
    tail: '#0369a1',
    tailAccent: '#14b8a6',
    tailAccent2: '#0284c7',
    stripe: '#0284c7',
    engine: '#f8fafc',
    wingtipColor: '#0369a1',
    titleText: 'Garuda Indonesia',
    titleColor: '#0369a1',
    titleFont: 'sans',
  },
  EVA: {
    pattern: 'standard',
    fuselage: '#ffffff',
    belly: '#006838',
    tail: '#006838',
    tailAccent: '#f97316',
    stripe: '#f97316',
    engine: '#f8fafc',
    wingtipColor: '#006838',
    titleText: 'EVA AIR',
    titleColor: '#006838',
    titleFont: 'sans',
  },
  CAL: {
    pattern: 'standard',
    fuselage: '#ffffff',
    belly: '#dce3ec',
    tail: '#ffffff',
    tailAccent: '#e11d48',
    stripe: '#1d4ed8',
    engine: '#f8fafc',
    wingtipColor: '#1d4ed8',
    titleText: 'CHINA AIRLINES',
    titleColor: '#1e3a8a',
    titleFont: 'sans',
  },
  SJX: {
    pattern: 'standard',
    fuselage: '#ffffff',
    belly: '#c5a059',
    tail: '#2c221e',
    tailAccent: '#c5a059',
    stripe: '#c5a059',
    engine: '#2c221e',
    wingtipColor: '#c5a059',
    titleText: 'STARLUX',
    titleColor: '#2c221e',
    titleFont: 'sans',
  },
  CSN: {
    pattern: 'standard',
    fuselage: '#ffffff',
    belly: '#0284c7',
    tail: '#0284c7',
    tailAccent: '#e11d48',
    stripe: '#e11d48',
    engine: '#f8fafc',
    wingtipColor: '#0284c7',
    titleText: 'CHINA SOUTHERN',
    titleColor: '#0369a1',
    titleFont: 'sans',
  },
  CES: {
    pattern: 'standard',
    fuselage: '#ffffff',
    belly: '#dce3ec',
    tail: '#ffffff',
    tailAccent: '#dc2626',
    stripe: '#1d4ed8',
    engine: '#f8fafc',
    wingtipColor: '#dc2626',
    titleText: 'CHINA EASTERN',
    titleColor: '#1e3a8a',
    titleFont: 'sans',
  },
  CCA: {
    pattern: 'standard',
    fuselage: '#ffffff',
    belly: '#dce3ec',
    tail: '#ffffff',
    tailAccent: '#dc2626',
    stripe: '#1d4ed8',
    engine: '#f8fafc',
    wingtipColor: '#dc2626',
    titleText: 'AIR CHINA',
    titleColor: '#1e293b',
    titleFont: 'sans',
  },
  ANA: {
    pattern: 'standard',
    fuselage: '#ffffff',
    belly: '#dce3ec',
    tail: '#133783',
    tailAccent: '#0ea5e9',
    stripe: '#133783',
    engine: '#f8fafc',
    wingtipColor: '#133783',
    titleText: 'ANA',
    titleColor: '#133783',
    titleFont: 'sans',
  },
  JAL: {
    pattern: 'standard',
    fuselage: '#ffffff',
    belly: '#dce3ec',
    tail: '#ffffff',
    tailAccent: '#c8102e',
    stripe: '#c8102e',
    engine: '#f8fafc',
    wingtipColor: '#c8102e',
    titleText: 'JAPAN AIRLINES',
    titleColor: '#111827',
    titleFont: 'sans',
  },
  KAL: {
    pattern: 'standard',
    fuselage: '#7dd3fc',
    belly: '#f8fafc',
    tail: '#0284c7',
    tailAccent: '#dc2626',
    stripe: '#0369a1',
    engine: '#7dd3fc',
    wingtipColor: '#0284c7',
    titleText: 'KOREAN AIR',
    titleColor: '#0f172a',
    titleFont: 'sans',
  },
  IGO: {
    pattern: 'standard',
    fuselage: '#ffffff',
    belly: '#1d388a',
    tail: '#1d388a',
    tailAccent: '#60a5fa',
    stripe: '#1d388a',
    engine: '#1d388a',
    wingtipColor: '#1d388a',
    titleText: 'IndiGo',
    titleColor: '#1d388a',
    titleFont: 'sans',
  },
  AIC: {
    pattern: 'standard',
    fuselage: '#ffffff',
    belly: '#e2e8f0',
    tail: '#c8102e',
    tailAccent: '#f59e0b',
    stripe: '#c8102e',
    engine: '#c8102e',
    wingtipColor: '#c8102e',
    titleText: 'AIR INDIA',
    titleColor: '#c8102e',
    titleFont: 'sans',
  },

  // Europe
  KLM: {
    pattern: 'klm',
    fuselage: '#00a1de',
    belly: '#f8fafc',
    tail: '#00a1de',
    tailAccent: '#0c2340',
    stripe: '#0c2340',
    engine: '#00a1de',
    wingtipColor: '#00a1de',
    titleText: 'KLM',
    titleColor: '#ffffff',
    titleFont: 'sans',
  },
  BAW: {
    pattern: 'standard',
    fuselage: '#ffffff',
    belly: '#0f2557',
    tail: '#0f2557',
    tailAccent: '#c8102e',
    stripe: '#c8102e',
    engine: '#0f2557',
    wingtipColor: '#0f2557',
    titleText: 'BRITISH AIRWAYS',
    titleColor: '#0f2557',
    titleFont: 'serif',
  },
  THY: {
    pattern: 'standard',
    fuselage: '#ffffff',
    belly: '#d8dee6',
    tail: '#c8102e',
    tailAccent: '#ffffff',
    stripe: '#c8102e',
    engine: '#f8fafc',
    wingtipColor: '#c8102e',
    titleText: 'TURKISH AIRLINES',
    titleColor: '#1e293b',
    titleFont: 'sans',
  },

  // Cargo
  FDX: {
    pattern: 'standard',
    fuselage: '#ffffff',
    belly: '#dce3ec',
    tail: '#4d148c',
    tailAccent: '#ff6600',
    stripe: '#4d148c',
    engine: '#4d148c',
    wingtipColor: '#4d148c',
    titleText: 'FedEx',
    titleColor: '#4d148c',
    titleFont: 'sans',
  },
  UPS: {
    pattern: 'standard',
    fuselage: '#ffffff',
    belly: '#4e2a1e',
    tail: '#4e2a1e',
    tailAccent: '#ffb500',
    stripe: '#ffb500',
    engine: '#4e2a1e',
    wingtipColor: '#4e2a1e',
    titleText: 'UPS',
    titleColor: '#4e2a1e',
    titleFont: 'sans',
  },
  DHL: {
    pattern: 'dhl',
    fuselage: '#ffcc00',
    belly: '#eab308',
    tail: '#ffcc00',
    tailAccent: '#d40511',
    stripe: '#d40511',
    engine: '#ffcc00',
    wingtipColor: '#d40511',
    titleText: 'DHL',
    titleColor: '#d40511',
    titleFont: 'sans',
  },
};

export function getAirlineLivery(airlineIcao: string | null, airlineName: string | null): AirlineLivery {
  const code = airlineIcao ? airlineIcao.trim().toUpperCase() : '';
  if (code && LIVERIES[code]) {
    return LIVERIES[code];
  }
  // Fallback match by airline name (handles AirAsia subsidiaries or alternate ICAO codes)
  const nameLower = (airlineName || '').toLowerCase();
  if (nameLower.includes('airasia')) return AIRASIA_LIVERY;
  if (nameLower.includes('malaysia')) return LIVERIES.MAS;
  if (nameLower.includes('firefly')) return LIVERIES.FFM;
  if (nameLower.includes('batik') || nameLower.includes('malindo')) return BATIK_LIVERY;
  if (nameLower.includes('singapore')) return LIVERIES.SIA;
  if (nameLower.includes('scoot')) return LIVERIES.TGW;
  if (nameLower.includes('emirates')) return LIVERIES.UAE;
  if (nameLower.includes('qatar')) return LIVERIES.QTR;
  if (nameLower.includes('cathay')) return LIVERIES.CPA;
  if (nameLower.includes('thai')) return LIVERIES.THA;
  if (nameLower.includes('jetstar')) return JETSTAR_LIVERY;
  if (nameLower.includes('garuda')) return LIVERIES.GIA;
  if (nameLower.includes('indigo')) return LIVERIES.IGO;
  if (nameLower.includes('klm')) return LIVERIES.KLM;
  if (nameLower.includes('turkish')) return LIVERIES.THY;
  if (nameLower.includes('dhl')) return LIVERIES.DHL;
  if (nameLower.includes('fedex')) return LIVERIES.FDX;

  return {
    ...DEFAULT_LIVERY,
    titleText: airlineName ? airlineName.slice(0, 18) : '',
  };
}
