import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  RefreshCw,
  MapPin,
  LocateFixed,
  Download,
  PlaneTakeoff,
  PlaneLanding,
  Navigation,
  Compass,
  Clock,
  KeyRound,
  X,
} from 'lucide-react';
import type { Flight, FlightStatus, LocationPreset, ScheduleStatus } from './types';
import { LOCATION_PRESETS, degToCompass, formatCoord } from './utils/geo';
import { getAircraftSpec } from './data/aircraftCatalog';
import { AircraftSideProfile } from './components/AircraftSideProfile';

type FilterTab = 'ALL' | FlightStatus;
type PosterTheme = 'crimson' | 'midnight' | 'ivory';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const STORAGE_KEY = 'my_skyradar_airlabs_key';

function formatScheduleTime(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const match = raw.match(/(\d{2}:\d{2})/);
  return match ? match[1] : raw;
}

function formatRelativeMinutes(eventTimeMs: number | null): string | null {
  if (!eventTimeMs) return null;
  const diffMin = Math.round((eventTimeMs - Date.now()) / 60_000);
  if (Math.abs(diffMin) <= 2) return 'Now';
  if (diffMin > 0) {
    const h = Math.floor(diffMin / 60);
    const m = diffMin % 60;
    return h > 0 ? `In ${h}h ${m}m` : `In ${m}m`;
  }
  const abs = Math.abs(diffMin);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return h > 0 ? `${h}h ${m}m ago` : `${m}m ago`;
}

export function App() {
  const [location, setLocation] = useState<LocationPreset>(LOCATION_PRESETS[0]); // Penang · PEN
  const [flights, setFlights] = useState<Flight[]>([]);
  const [filter, setFilter] = useState<FilterTab>('ALL');
  const [theme, setTheme] = useState<PosterTheme>('crimson');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [scheduleStatus, setScheduleStatus] = useState<ScheduleStatus | null>(null);
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);

  const [apiKey, setApiKey] = useState<string>(() => {
    try {
      return window.localStorage.getItem(STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });
  const [keyDraft, setKeyDraft] = useState<string>(apiKey);
  const [showKeyPanel, setShowKeyPanel] = useState<boolean>(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallEvent(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!installEvent) return;
    await installEvent.prompt();
    await installEvent.userChoice;
    setInstallEvent(null);
  };

  const fetchFlights = useCallback(
    async (loc: LocationPreset, force = false, keyOverride?: string) => {
      setLoading(true);
      try {
        const qs = `lat=${loc.lat}&lon=${loc.lon}${force ? '&force=1' : ''}`;
        const activeKey = (keyOverride !== undefined ? keyOverride : apiKey).trim();
        const headers: Record<string, string> = {};
        if (activeKey) {
          headers['X-AirLabs-Key'] = activeKey;
        }
        const resp = await fetch(`/api/flights?${qs}`, { headers });
        const data = await resp.json().catch(() => null);
        if (!resp.ok) {
          throw new Error(data?.error || `Unable to fetch flights (${resp.status})`);
        }
        setFlights(Array.isArray(data.flights) ? data.flights : []);
        setUpdatedAt(new Date(data.updatedAt || Date.now()));
        setScheduleStatus(data.scheduleStatus || null);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to fetch live flights.');
      } finally {
        setLoading(false);
      }
    },
    [apiKey]
  );

  // Load once on mount or location switch (no auto-refresh polling)
  useEffect(() => {
    fetchFlights(location, false);
  }, [location, fetchFlights]);

  const handleSaveKey = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = keyDraft.trim();
    try {
      if (cleaned) {
        window.localStorage.setItem(STORAGE_KEY, cleaned);
      } else {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // ignore storage errors
    }
    setApiKey(cleaned);
    setShowKeyPanel(false);
    fetchFlights(location, true, cleaned);
  };

  const handleClearKey = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setApiKey('');
    setKeyDraft('');
    setShowKeyPanel(false);
    fetchFlights(location, false, '');
  };

  const handleUseMyGps = () => {
    if (!navigator.geolocation) {
      setGpsStatus('Geolocation is not supported in this browser.');
      return;
    }
    setGpsStatus('Locating...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsStatus(null);
        setLocation({
          id: 'my-gps',
          label: 'Current GPS Location',
          shortLabel: 'My GPS',
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
        });
      },
      () => setGpsStatus('Location access denied.'),
      { timeout: 8000 }
    );
  };

  const counts = useMemo(() => {
    let dep = 0;
    let arr = 0;
    let flyby = 0;
    for (const f of flights) {
      if (f.status === 'DEPARTURE') dep++;
      else if (f.status === 'ARRIVAL') arr++;
      else flyby++;
    }
    return { all: flights.length, dep, arr, flyby };
  }, [flights]);

  const filteredFlights = useMemo(() => {
    if (filter === 'ALL') return flights;
    return flights.filter((f) => f.status === filter);
  }, [flights, filter]);

  const sections = useMemo(() => {
    const current = filteredFlights.filter((f) => f.timelineBucket === 'CURRENT');
    const upcoming = filteredFlights.filter((f) => f.timelineBucket === 'UPCOMING');
    const past = filteredFlights.filter((f) => f.timelineBucket === 'PAST');
    return { current, upcoming, past };
  }, [filteredFlights]);

  const formattedDate = updatedAt
    ? updatedAt.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase()
    : 'READY';
  const formattedTime = updatedAt
    ? updatedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : '';

  const renderPlate = (flight: Flight) => {
    const spec = getAircraftSpec(flight.typeCode, flight.category);
    const headingCompass = degToCompass(flight.track);
    const bearingCompass = degToCompass(flight.bearingFromUser);
    const facingLeft =
      typeof flight.track === 'number' && flight.track >= 180 && flight.track < 360;
    const primaryTag = flight.penKulTags[0];

    const movementLabel = primaryTag
      ? `${primaryTag.movement === 'DEPARTURE' ? 'DEPARTURE' : 'ARRIVAL'} · ${primaryTag.airport}${primaryTag.source === 'estimated' ? ' (EST)' : ''}`
      : 'FLY-BY';

    const routeLabel =
      flight.route?.origin?.iata && flight.route?.destination?.iata
        ? `${flight.route.origin.iata} → ${flight.route.destination.iata}`
        : null;

    const schedTime = formatScheduleTime(flight.scheduleInfo?.scheduledTime);
    const relTime = flight.dataSource === 'schedule' ? formatRelativeMinutes(flight.eventTimeMs) : null;

    return (
      <article
        key={flight.hex}
        className={`aircraft-plate ${facingLeft ? 'align-right' : 'align-left'} ${flight.timelineBucket === 'PAST' ? 'plate-past' : ''}`}
      >
        <AircraftSideProfile
          spec={spec}
          airlineIcao={flight.airlineIcao}
          airlineName={flight.airlineName}
          heading={flight.track}
        />

        <div className="plate-caption">
          <div className="caption-primary">
            <span className="airline-model">
              {flight.airlineName || 'Private Operator'} · {spec.model}
            </span>
            <span className="type-code">
              {spec.code}
              {flight.isEstimatedType ? ' (TYP.)' : ''}
            </span>
          </div>

          <div className="caption-meta">
            <span className="flight-code">
              {flight.flightIata || flight.callsign}
            </span>

            <span className={`movement-tag ${flight.status.toLowerCase()}`}>
              {flight.status === 'DEPARTURE' && <PlaneTakeoff size={11} />}
              {flight.status === 'ARRIVAL' && <PlaneLanding size={11} />}
              {flight.status === 'FLYBY' && <Navigation size={11} />}
              {movementLabel}
            </span>

            {routeLabel && <span className="route-code">{routeLabel}</span>}

            {flight.dataSource === 'schedule' ? (
              <>
                {relTime && <span className="rel-time-chip">{relTime}</span>}
                {schedTime && (
                  <span className="direction-chip">
                    <Clock size={11} />
                    {schedTime}
                  </span>
                )}
                {flight.scheduleInfo?.gate && (
                  <span className="telemetry-chip">GATE {flight.scheduleInfo.gate}</span>
                )}
              </>
            ) : (
              <>
                <span className="live-now-chip">LIVE</span>
                <span className="direction-chip">
                  <Compass size={11} />
                  {headingCompass} {flight.track !== null ? `${flight.track}°` : '—'}
                </span>
                <span className="telemetry-chip">
                  {flight.altFt !== null ? `${flight.altFt.toLocaleString()} ft` : '—'}
                </span>
                <span className="telemetry-chip">
                  {flight.distanceKm} km {bearingCompass}
                </span>
              </>
            )}
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className={`page-backdrop theme-${theme}`}>
      {/* Compact Controls Strip above the Gallery Frame */}
      <nav className="controls-bar" aria-label="Radar controls">
        <div className="location-pills">
          {LOCATION_PRESETS.map((preset) => (
            <button
              key={preset.id}
              className={`ctrl-pill ${location.id === preset.id ? 'active' : ''}`}
              onClick={() => setLocation(preset)}
            >
              <MapPin size={12} />
              {preset.shortLabel}
            </button>
          ))}
          <button
            className={`ctrl-pill ${location.id === 'my-gps' ? 'active' : ''}`}
            onClick={handleUseMyGps}
          >
            <LocateFixed size={12} />
            My GPS
          </button>
        </div>

        <div className="utility-group">
          <div className="theme-swatches" role="group" aria-label="Poster theme">
            <button
              className={`swatch crimson ${theme === 'crimson' ? 'active' : ''}`}
              onClick={() => setTheme('crimson')}
              title="Crimson Gallery"
              aria-label="Crimson Gallery theme"
            />
            <button
              className={`swatch midnight ${theme === 'midnight' ? 'active' : ''}`}
              onClick={() => setTheme('midnight')}
              title="Midnight Hangar"
              aria-label="Midnight Hangar theme"
            />
            <button
              className={`swatch ivory ${theme === 'ivory' ? 'active' : ''}`}
              onClick={() => setTheme('ivory')}
              title="Ivory Print"
              aria-label="Ivory Print theme"
            />
          </div>

          <button
            className={`refresh-pill ${apiKey ? 'key-active' : ''}`}
            onClick={() => {
              setKeyDraft(apiKey);
              setShowKeyPanel((v) => !v);
            }}
            title="Set your personal AirLabs API key (stored only on this device)"
          >
            <KeyRound size={13} />
            <span>{apiKey ? 'Key Set' : 'API Key'}</span>
          </button>

          <button
            className="refresh-pill"
            onClick={() => fetchFlights(location, true)}
            disabled={loading}
            title="Refresh live overhead traffic now (2-hour schedule window cached)"
          >
            <RefreshCw size={13} className={loading ? 'spin' : ''} />
            <span>{loading ? 'Refreshing…' : 'Refresh'}</span>
          </button>

          {installEvent && (
            <button className="install-pill" onClick={handleInstall}>
              <Download size={13} />
              Install
            </button>
          )}
        </div>
      </nav>

      {/* Optional BYOK AirLabs Key Drawer */}
      {showKeyPanel && (
        <form className="key-drawer" onSubmit={handleSaveKey}>
          <div className="key-drawer-header">
            <span>AirLabs API Key (saved only in this browser)</span>
            <button
              type="button"
              className="key-close-btn"
              onClick={() => setShowKeyPanel(false)}
              aria-label="Close API key settings"
            >
              <X size={15} />
            </button>
          </div>
          <div className="key-drawer-row">
            <input
              type="password"
              value={keyDraft}
              onChange={(e) => setKeyDraft(e.target.value)}
              placeholder="Paste your AirLabs API key..."
              autoComplete="off"
              spellCheck={false}
            />
            <button type="submit" className="key-save-btn">
              Save &amp; Load
            </button>
            {apiKey && (
              <button type="button" className="key-clear-btn" onClick={handleClearKey}>
                Clear
              </button>
            )}
          </div>
          <p className="key-drawer-note">
            Stored locally on your device only—never saved to any repository or server config. Schedules are cached for 2 hours.
          </p>
        </form>
      )}

      {/* Main Editorial Poster Canvas */}
      <main className="poster-frame">
        <header className="poster-header">
          <div className="poster-title-block">
            <h1 className="poster-wordmark">FLIGHTPORTRAIT</h1>
            <span className="poster-radius-tag">
              50 KM · ±2H WINDOW · {location.shortLabel.toUpperCase()}
            </span>
          </div>

          <div className="status-tabs" role="tablist">
            <button
              role="tab"
              aria-selected={filter === 'ALL'}
              className={`status-tab ${filter === 'ALL' ? 'active' : ''}`}
              onClick={() => setFilter('ALL')}
            >
              All <span>{counts.all}</span>
            </button>
            <button
              role="tab"
              aria-selected={filter === 'DEPARTURE'}
              className={`status-tab ${filter === 'DEPARTURE' ? 'active' : ''}`}
              onClick={() => setFilter('DEPARTURE')}
            >
              Departure <span>{counts.dep}</span>
            </button>
            <button
              role="tab"
              aria-selected={filter === 'ARRIVAL'}
              className={`status-tab ${filter === 'ARRIVAL' ? 'active' : ''}`}
              onClick={() => setFilter('ARRIVAL')}
            >
              Arrival <span>{counts.arr}</span>
            </button>
            <button
              role="tab"
              aria-selected={filter === 'FLYBY'}
              className={`status-tab ${filter === 'FLYBY' ? 'active' : ''}`}
              onClick={() => setFilter('FLYBY')}
            >
              Fly-by <span>{counts.flyby}</span>
            </button>
          </div>
        </header>

        {(error || gpsStatus || scheduleStatus?.error) && (
          <div className="poster-alert" role="alert">
            {error || gpsStatus || scheduleStatus?.error}
          </div>
        )}

        {/* 3-Section Chronological Aircraft Gallery */}
        <section className="aircraft-gallery" aria-live="polite">
          {filteredFlights.length === 0 ? (
            <div className="empty-sky">
              <p className="empty-title">
                {loading ? 'Scanning skies within 50 km…' : 'Clear skies right now'}
              </p>
              <p className="empty-sub">
                {loading
                  ? `Checking traffic around ${location.label}`
                  : !apiKey && !scheduleStatus?.configured
                  ? `No live ADS-B fly-bys right now. Tap API Key above to add your AirLabs key for PEN/KUL live + 2-hour schedules.`
                  : `No ${filter === 'ALL' ? 'aircraft' : filter.toLowerCase() + 's'} found in this 2-hour window. Tap Refresh to check again.`}
              </p>
            </div>
          ) : (
            <>
              {/* 1. CURRENT / IN THE AIR NOW */}
              {sections.current.length > 0 && (
                <div className="timeline-section current">
                  <div className="section-label">
                    <span className="section-dot live" />
                    IN THE SKY NOW ({sections.current.length})
                  </div>
                  <div className="section-plates">
                    {sections.current.map(renderPlate)}
                  </div>
                </div>
              )}

              {/* 2. UPCOMING (NEXT 2 HOURS) */}
              {sections.upcoming.length > 0 && (
                <>
                  {sections.current.length > 0 && <div className="section-divider" />}
                  <div className="timeline-section upcoming">
                    <div className="section-label">
                      <span className="section-dot upcoming" />
                      UPCOMING · NEXT 2 HOURS ({sections.upcoming.length})
                    </div>
                    <div className="section-plates">
                      {sections.upcoming.map(renderPlate)}
                    </div>
                  </div>
                </>
              )}

              {/* 3. PAST (LAST 2 HOURS) */}
              {sections.past.length > 0 && (
                <>
                  {(sections.current.length > 0 || sections.upcoming.length > 0) && (
                    <div className="section-divider" />
                  )}
                  <div className="timeline-section past">
                    <div className="section-label">
                      <span className="section-dot past" />
                      RECENT · PAST 2 HOURS ({sections.past.length})
                    </div>
                    <div className="section-plates">
                      {sections.past.map(renderPlate)}
                    </div>
                  </div>
                </>
              )}
            </>
          )}
        </section>

        {/* Museum-Style Specimen Footer */}
        <footer className="poster-footer">
          <span>
            {formattedDate} {formattedTime && `· ${formattedTime}`} · MANUAL REFRESH
          </span>
          <span>{formatCoord(location.lat, location.lon)}</span>
          <span>
            {scheduleStatus?.configured && scheduleStatus.provider
              ? `${scheduleStatus.provider.toUpperCase()} 2H WINDOW · ${filteredFlights.length} FLIGHTS`
              : `${filteredFlights.length} AIRCRAFT · ${location.shortLabel.toUpperCase()}`}
          </span>
        </footer>
      </main>
    </div>
  );
}

export default App;
