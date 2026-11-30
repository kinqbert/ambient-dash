import type { WeatherState } from '../../../shared/types';
import { Card } from '../components/Card';
import { describeWeather } from '../lib/weatherCodes';

interface Props {
  data?: WeatherState;
  error?: string;
}

const round = (n: number) => `${Math.round(n)}°`;

export function Weather({ data, error }: Props) {
  if (!data) return <Card title="Weather" error={error} className="weather" />;

  const { current, hourly } = data;
  const now = describeWeather(current.code, current.isDay);

  return (
    <Card title="Weather" error={error} className="weather">
      <div className="weather-now">
        <span className="weather-icon">{now.icon}</span>
        <span className="weather-temp">{round(current.temp)}</span>
        <div className="weather-details">
          <div>{now.label}</div>
          <div className="muted">
            feels {round(current.feelsLike)} · wind {Math.round(current.windKmh)} km/h
          </div>
        </div>
      </div>
      <ol className="weather-hours">
        {hourly.slice(0, 8).map((h) => {
          const hour = Number(h.time.slice(11, 13));
          const { icon } = describeWeather(h.code, hour >= 7 && hour < 19);
          return (
            <li key={h.time}>
              <span className="muted">{h.time.slice(11, 13)}</span>
              <span>{icon}</span>
              <span>{round(h.temp)}</span>
              <span className="weather-precip">{h.precipProb ? `${h.precipProb}%` : ''}</span>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
