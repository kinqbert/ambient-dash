import type { WeatherState } from '../../../shared/types';
import { Num, Tile, Value } from '../components/Tile';
import { describeWeather } from '../lib/weatherCodes';

// U+2212 minus: a hyphen looks detached from the digits.
export const deg = (n: number) => `${Math.round(n)}°`.replace('-', '−');

export function WeatherNowTile({ data, error }: { data?: WeatherState; error?: string }) {
  if (!data) {
    return (
      <Tile area="wx" label="WEATHER" error={error}>
        <Value value="—" />
      </Tile>
    );
  }
  const { label, Icon } = describeWeather(data.current.code, data.current.isDay);
  return (
    <Tile area="wx" label={`LVIV · ${label}`} aside={<Icon className="tile-icon" strokeWidth={1.75} />} error={error}>
      <Value value={deg(data.current.temp)} unit={`/ FEELS ${deg(data.current.feelsLike)}`} />
    </Tile>
  );
}

export function ForecastTile({ data, error }: { data?: WeatherState; error?: string }) {
  const hours = data?.hourly.slice(0, 6) ?? [];
  const low = hours.length ? Math.min(...hours.map((h) => h.temp)) : null;
  const high = hours.length ? Math.max(...hours.map((h) => h.temp)) : null;
  return (
    <Tile area="fc" label="NEXT 6 HOURS" error={error} className="forecast">
      <Value value={low === null ? '—' : deg(low)} unit={high === null ? undefined : `/ HIGH ${deg(high)}`} />
      <div className="tile-rule" />
      <p className="tile-sublabel">HOURLY</p>
      <ol className="hours">
        {hours.map((h) => {
          const { Icon } = describeWeather(h.code, h.isDay);
          return (
            <li key={h.time} className="hour">
              <span className="hour-time">{h.time.slice(11, 16)}</span>
              <Icon className="hour-icon" strokeWidth={1.5} />
              <span className="hour-temp">
                <Num text={deg(h.temp)} />
              </span>
              {h.precipProb ? <span className="hour-rain">{h.precipProb}%</span> : null}
            </li>
          );
        })}
      </ol>
    </Tile>
  );
}
