import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudHail,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudSun,
  Moon,
  Snowflake,
  Sun,
  type LucideIcon,
} from 'lucide-react';

// WMO weather interpretation codes, as used by Open-Meteo.
const CODES: Record<number, [label: string, day: LucideIcon, night?: LucideIcon]> = {
  0: ['Clear', Sun, Moon],
  1: ['Mostly clear', CloudSun, CloudMoon],
  2: ['Partly cloudy', CloudSun, CloudMoon],
  3: ['Overcast', Cloud],
  45: ['Fog', CloudFog],
  48: ['Rime fog', CloudFog],
  51: ['Light drizzle', CloudDrizzle],
  53: ['Drizzle', CloudDrizzle],
  55: ['Heavy drizzle', CloudDrizzle],
  56: ['Freezing drizzle', CloudDrizzle],
  57: ['Freezing drizzle', CloudDrizzle],
  61: ['Light rain', CloudRain],
  63: ['Rain', CloudRain],
  65: ['Heavy rain', CloudRain],
  66: ['Freezing rain', CloudRain],
  67: ['Freezing rain', CloudRain],
  71: ['Light snow', CloudSnow],
  73: ['Snow', CloudSnow],
  75: ['Heavy snow', Snowflake],
  77: ['Snow grains', CloudSnow],
  80: ['Showers', CloudRain],
  81: ['Showers', CloudRain],
  82: ['Heavy showers', CloudRain],
  85: ['Snow showers', CloudSnow],
  86: ['Snow showers', CloudSnow],
  95: ['Thunderstorm', CloudLightning],
  96: ['Thunderstorm, hail', CloudHail],
  99: ['Thunderstorm, hail', CloudHail],
};

export function describeWeather(code: number, isDay = true): { label: string; Icon: LucideIcon } {
  const [label, day, night] = CODES[code] ?? ['Unknown', Cloud];
  return { label, Icon: isDay ? day : (night ?? day) };
}
