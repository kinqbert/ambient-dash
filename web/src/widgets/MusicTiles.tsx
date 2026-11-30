import { useState } from 'react';
import type { NowPlaying } from '../../../shared/types';
import { Bar, Tile, Value } from '../components/Tile';
import { fmtTrackTime } from '../lib/format';

interface Props {
  data?: NowPlaying;
  error?: string;
  now: number;
}

const IDLE_TEXT: Record<string, string> = {
  closed: 'SPOTIFY IS CLOSED',
  stopped: 'NOTHING PLAYING',
  unsupported: 'MACOS ONLY',
};

function position(data: NowPlaying, now: number) {
  const track = data.track!;
  const elapsed = data.status === 'playing' ? now - data.sampledAt : 0;
  return Math.min(data.positionMs + elapsed, track.durationMs);
}

/** The wide tile: the track title big, the cover in greyscale on the right, play/pause as chips. */
export function NowPlayingTile({ data, error }: Props) {
  const track = data?.track;
  const chips = (
    <div className="chips">
      <span className={`chip ${data?.status === 'playing' ? 'is-on' : ''}`}>PLAY</span>
      <span className={`chip ${data?.status === 'paused' ? 'is-on' : ''}`}>PAUSE</span>
    </div>
  );

  if (!data || !track) {
    return (
      <Tile area="play" label="NOW PLAYING" aside={chips} error={error} className="playing is-idle">
        <p className="track-title is-quiet">{data ? IDLE_TEXT[data.status] : 'CONNECTING…'}</p>
      </Tile>
    );
  }

  return (
    <Tile area="play" label="NOW PLAYING" aside={chips} error={error} className={`playing is-${data.status}`}>
      <div className="playing-body" key={`${track.title}\u0000${track.artist}`}>
        <div className="playing-text">
          <p className="track-title flip">{track.title}</p>
          <p className="track-artist flip">{track.artist}</p>
        </div>
        <Cover url={track.artworkUrl} album={track.album} />
      </div>
    </Tile>
  );
}

function Cover({ url, album }: { url: string | null; album: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <figure className="cover-wrap">
      {album && <figcaption className="cover-note">{album}</figcaption>}
      {url && !failed ? (
        <img className="cover" src={url} alt="" crossOrigin="anonymous" onError={() => setFailed(true)} />
      ) : (
        <div className="cover is-empty" />
      )}
    </figure>
  );
}

/** Elapsed over duration, with a bar — like the reference's API-usage tile. */
export function TrackTimeTile({ data, now }: Props) {
  if (!data?.track) {
    return (
      <Tile area="track" label="TRACK">
        <Value value="--:--" />
        <Bar fraction={0} />
      </Tile>
    );
  }
  const pos = position(data, now);
  const duration = data.track.durationMs;
  return (
    <Tile area="track" label={data.status === 'paused' ? 'TRACK · PAUSED' : 'TRACK'} className="track-time">
      <div className="value-row">
        <span className="value">{fmtTrackTime(pos)}</span>
        <span className="value-unit">/ {fmtTrackTime(duration)}</span>
      </div>
      <Bar fraction={duration > 0 ? pos / duration : 0} />
    </Tile>
  );
}
