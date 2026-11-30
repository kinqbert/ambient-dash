import type { AlertsState } from '../../../shared/types';
import { config } from '../config';
import { kyivTime } from '../lib/loe';
import type { Source } from './types';

// alerts.in.ua: https://devs.alerts.in.ua/ — soft limit 8–10 req/min per IP, so poll every 30 s.
const API = 'https://api.alerts.in.ua/v1/alerts/active.json';
// Keyless community feed (oblast-level only), used until an alerts.in.ua token is configured.
const FALLBACK_API = 'https://ubilling.net.ua/aerialalerts/';

interface ApiAlert {
  location_title_en?: string;
  location_title: string;
  location_type: 'oblast' | 'raion' | 'city' | 'hromada' | 'unknown';
  location_oblast?: string;
  location_oblast_uid?: string | number;
  location_uid?: string | number;
  alert_type: string;
  started_at: string;
  finished_at: string | null;
}

/** Reduces the country-wide list to one oblast's air-raid status. Exported for tests. */
export function summarize(alerts: ApiAlert[], oblastUid: string): AlertsState {
  const mine = alerts.filter(
    (a) => a.alert_type === 'air_raid' && !a.finished_at && String(a.location_oblast_uid ?? a.location_uid) === oblastUid,
  );
  const whole = mine.find((a) => a.location_type === 'oblast');
  const region = whole?.location_title_en ?? (oblastUid === '27' ? 'Lviv Oblast' : `Oblast ${oblastUid}`);
  if (mine.length === 0) return { region, status: 'clear', since: null, areas: [] };

  const since = mine.map((a) => a.started_at).sort()[0] ?? null;
  return {
    region,
    status: whole ? 'active' : 'partial',
    since,
    areas: whole ? [] : mine.map((a) => a.location_title_en ?? a.location_title),
  };
}

interface FallbackResponse {
  states?: Record<string, { alertnow: boolean; changed: string }>;
}

/** The keyless feed's view of one oblast. "changed" is Kyiv wall time, "YYYY-MM-DD HH:MM:SS". Exported for tests. */
export function summarizeFallback(body: FallbackResponse, oblastName: string, region: string): AlertsState {
  const state = body.states?.[oblastName];
  if (!state) throw new Error(`Alert feed has no "${oblastName}"`);
  if (!state.alertnow) return { region, status: 'clear', since: null, areas: [] };
  const m = state.changed.match(/^(\d{4})-(\d{2})-(\d{2}) (\d{2}:\d{2})/);
  const since = m ? kyivTime(`${m[3]}.${m[2]}.${m[1]}`, m[4]!).toISOString() : null;
  return { region, status: 'active', since, areas: [] };
}

async function fromFallback(): Promise<AlertsState> {
  const { oblastName, oblastUid } = config.alerts;
  const res = await fetch(FALLBACK_API, { signal: AbortSignal.timeout(15_000) });
  if (!res.ok) throw new Error(`Alert feed returned ${res.status}`);
  return summarizeFallback((await res.json()) as FallbackResponse, oblastName, oblastUid === '27' ? 'Lviv Oblast' : oblastName);
}

export const alertsSource: Source<'alerts'> = {
  id: 'alerts',
  intervalMs: 30_000,
  async fetch() {
    const { token, oblastUid } = config.alerts;
    if (!token) return fromFallback();
    const res = await fetch(API, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(15_000),
    });
    if (res.status === 401) throw new Error('alerts.in.ua rejected the token');
    if (res.status === 429) throw new Error('alerts.in.ua rate limit hit');
    if (!res.ok) throw new Error(`alerts.in.ua returned ${res.status}`);
    const body = (await res.json()) as { alerts?: ApiAlert[] };
    return summarize(body.alerts ?? [], oblastUid);
  },
};
