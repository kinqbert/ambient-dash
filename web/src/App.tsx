import { useDashboard, useNow } from './lib/hooks';
import { settings } from './settings';
import { Clock } from './widgets/Clock';
import { Meetings } from './widgets/Meetings';
import { NowPlaying } from './widgets/NowPlaying';
import { Outages } from './widgets/Outages';
import { Weather } from './widgets/Weather';

function isNight(now: number) {
  const h = new Date(now).getHours();
  const { nightFromHour: from, nightToHour: to } = settings;
  return from > to ? h >= from || h < to : h >= from && h < to;
}

export function App() {
  const { state, connected } = useDashboard();
  const now = useNow(1000);
  const { data, errors } = state;
  const artwork = data.nowPlaying?.track?.artworkUrl;

  return (
    <div className={`app ${isNight(now) ? 'night' : ''}`}>
      {/* Blurred album art as an ambient background */}
      <div className="backdrop" style={artwork ? { backgroundImage: `url(${artwork})` } : undefined} />

      <main className="grid">
        <div className="col-left">
          <Clock now={now} />
          <NowPlaying data={data.nowPlaying} error={errors.nowPlaying} now={now} />
        </div>
        <div className="col-right">
          <Meetings data={data.calendar} error={errors.calendar} now={now} />
          <Outages data={data.outages} error={errors.outages} now={now} />
          <Weather data={data.weather} error={errors.weather} />
        </div>
      </main>

      {!connected && <div className="offline">Reconnecting to server…</div>}
    </div>
  );
}
