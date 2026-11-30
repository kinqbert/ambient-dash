import type { CSSProperties } from 'react';
import { useArtworkAccent } from './lib/artColor';
import { useDashboard, useNow } from './lib/hooks';
import { settings } from './settings';
import { MeetingPoster } from './widgets/MeetingPoster';
import { NowPlayingTile, TrackTimeTile } from './widgets/MusicTiles';
import { AlertTile } from './widgets/AlertTile';
import { PowerTile } from './widgets/PowerTiles';
import { DateTile, TimeTile } from './widgets/TimeTiles';
import { ForecastTile, WeatherNowTile } from './widgets/WeatherTiles';

function isNight(now: number) {
  const h = new Date(now).getHours();
  const { nightFromHour: from, nightToHour: to } = settings;
  return from > to ? h >= from || h < to : h >= from && h < to;
}

export function App() {
  const { state, connected } = useDashboard();
  const now = useNow(1000);
  const { data, errors } = state;
  const accent = useArtworkAccent(data.nowPlaying?.track?.artworkUrl);

  return (
    <div className="app" style={{ '--accent': accent } as CSSProperties}>
      <div className="board">
        <main className="grid">
          <TimeTile now={now} connected={connected} />
          <WeatherNowTile data={data.weather} error={errors.weather} />
          <PowerTile data={data.outages} error={errors.outages} now={now} />
          <NowPlayingTile data={data.nowPlaying} error={errors.nowPlaying} now={now} />
          <ForecastTile data={data.weather} />
          <MeetingPoster data={data.calendar} error={errors.calendar} now={now} />
          <TrackTimeTile data={data.nowPlaying} now={now} />
          <AlertTile data={data.alerts} error={errors.alerts} now={now} />
          <DateTile now={now} />
        </main>
      </div>
      <div className={`night-veil ${isNight(now) ? 'is-on' : ''}`} aria-hidden />
    </div>
  );
}
