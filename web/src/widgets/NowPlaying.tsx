import type { NowPlaying as NowPlayingData } from '../../../shared/types';
import { fmtTrackTime } from '../lib/format';

interface Props {
  data?: NowPlayingData;
  error?: string;
  now: number;
}

const IDLE_TEXT: Record<string, string> = {
  closed: 'Spotify is closed',
  stopped: 'Nothing playing',
  unsupported: 'Now playing works on macOS only (set NOW_PLAYING_MOCK=1 to fake it)',
};

export function NowPlaying({ data, error, now }: Props) {
  if (!data || !data.track) {
    return (
      <section className="now-playing idle">
        <div className="np-art placeholder">♪</div>
        <p className="np-idle">{error ?? (data ? IDLE_TEXT[data.status] : 'Connecting…')}</p>
      </section>
    );
  }

  const { track, status } = data;
  const elapsed = status === 'playing' ? now - data.sampledAt : 0;
  const position = Math.min(data.positionMs + elapsed, track.durationMs);
  const progress = track.durationMs > 0 ? position / track.durationMs : 0;

  return (
    <section className={`now-playing ${status}`}>
      {track.artworkUrl ? (
        // crossOrigin lets a canvas read the pixels later (album-art accent colour); i.scdn.co sends CORS headers.
        <img className="np-art" src={track.artworkUrl} alt="" crossOrigin="anonymous" />
      ) : (
        <div className="np-art placeholder">♪</div>
      )}
      <div className="np-meta">
        <div className="np-title">{track.title}</div>
        <div className="np-artist">
          {track.artist}
          {track.album && <span className="np-album"> · {track.album}</span>}
        </div>
        <div className="np-progress">
          <div className="np-bar">
            <div className="np-bar-fill" style={{ width: `${progress * 100}%` }} />
          </div>
          <div className="np-times">
            <span>{fmtTrackTime(position)}</span>
            {status === 'paused' && <span className="np-paused">Paused</span>}
            <span>{fmtTrackTime(track.durationMs)}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
