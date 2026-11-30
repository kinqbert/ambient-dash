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
    queue: env.OUTAGES_QUEUE || '6.1',
  },

  alerts: {
    token: env.ALERTS_TOKEN ?? '',
    /** alerts.in.ua location UID; 27 = Lviv Oblast */
    oblastUid: env.ALERTS_OBLAST_UID || '27',
    /** Oblast name as the keyless fallback feed spells it (used when there's no token). */
    oblastName: env.ALERTS_OBLAST_NAME || 'Львівська область',
  },
};
