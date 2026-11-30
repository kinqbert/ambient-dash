import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

export const ROOT = resolve(import.meta.dirname, '../..');

const envPath = resolve(ROOT, '.env');
if (existsSync(envPath)) process.loadEnvFile(envPath);

const env = process.env;
const list = (v?: string) =>
  (v ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
const num = (v: string | undefined, fallback: number) => {
  const n = Number(v);
  return v && Number.isFinite(n) ? n : fallback;
};

export const config = {
  port: num(env.PORT, 4000),
  isProd: env.NODE_ENV === 'production',
  webDist: resolve(ROOT, 'web/dist'),

  nowPlaying: {
    mock: env.NOW_PLAYING_MOCK === '1',
  },

  calendar: {
    icsUrls: list(env.CALENDAR_ICS_URLS),
    lookaheadHours: num(env.CALENDAR_LOOKAHEAD_HOURS, 24),
    maxEvents: num(env.CALENDAR_MAX_EVENTS, 3),
  },

  weather: {
    lat: num(env.WEATHER_LAT, 49.8397),
    lon: num(env.WEATHER_LON, 24.0297),
  },

  outages: {
    queue: env.OUTAGES_QUEUE ?? '6.1',
    provider: (env.OUTAGES_PROVIDER === 'ics' ? 'ics' : 'manual') as 'ics' | 'manual',
    icsUrls: list(env.OUTAGES_ICS_URLS),
    icsFilter: env.OUTAGES_ICS_FILTER ? new RegExp(env.OUTAGES_ICS_FILTER, 'i') : null,
    file: resolve(ROOT, env.OUTAGES_FILE ?? 'outages.json'),
  },
};
