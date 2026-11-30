import { config } from '../config';
import type { Source } from './types';

interface OpenMeteoResponse {
  current: {
    temperature_2m: number;
    apparent_temperature: number;
    weather_code: number;
    is_day: number;
    wind_speed_10m: number;
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    precipitation_probability: (number | null)[];
    weather_code: number[];
    is_day: number[];
  };
}

export const weatherSource: Source<'weather'> = {
  id: 'weather',
  intervalMs: 10 * 60_000,
  async fetch() {
    const params = new URLSearchParams({
      latitude: String(config.weather.lat),
      longitude: String(config.weather.lon),
      current: 'temperature_2m,apparent_temperature,weather_code,is_day,wind_speed_10m',
      hourly: 'temperature_2m,precipitation_probability,weather_code,is_day',
      forecast_hours: '9',
      timezone: 'auto',
    });
    const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, {
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) throw new Error(`Open-Meteo returned ${res.status}`);
    const j = (await res.json()) as OpenMeteoResponse;

    return {
      current: {
        temp: j.current.temperature_2m,
        feelsLike: j.current.apparent_temperature,
        code: j.current.weather_code,
        isDay: j.current.is_day === 1,
        windKmh: j.current.wind_speed_10m,
      },
      // First entry is the current hour — skip it, the "current" block covers it.
      hourly: j.hourly.time.slice(1).map((time, i) => ({
        time,
        temp: j.hourly.temperature_2m[i + 1]!,
        precipProb: j.hourly.precipitation_probability[i + 1] ?? null,
        code: j.hourly.weather_code[i + 1]!,
        isDay: j.hourly.is_day[i + 1] === 1,
      })),
    };
  },
};
