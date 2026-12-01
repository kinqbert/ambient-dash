import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import type { NowPlaying } from '../../../shared/types';
import { config } from '../config';
import type { Source } from './types';

const exec = promisify(execFile);

// Asks the Spotify desktop app directly. Doesn't launch Spotify if it's closed.
// First run: macOS asks "Terminal wants to control Spotify" — allow it.
const SCRIPT = `
if application "Spotify" is not running then return "closed"
tell application "Spotify"
  set playerState to player state as string
  if playerState is "stopped" then return "stopped"
  set theTrack to current track
  set sep to linefeed
  return playerState & sep & (name of theTrack) & sep & (artist of theTrack) & sep & (album of theTrack) & sep & (artwork url of theTrack) & sep & ((duration of theTrack) as string) & sep & ((player position) as string)
end tell
`;

const parseNum = (s: string | undefined) => Number((s ?? '').trim().replace(',', '.')) || 0;

async function fromSpotify(): Promise<NowPlaying> {
  const sampledAt = Date.now();
  const { stdout } = await exec('osascript', ['-e', SCRIPT], { timeout: 3000 });
  const lines = stdout.replace(/\n$/, '').split('\n');

  if (lines[0] === 'closed' || lines[0] === 'stopped') {
    return { status: lines[0], track: null, positionMs: 0, sampledAt };
  }

  const [state, title, artist, album, artworkUrl, duration, position] = lines;
  return {
    status: state === 'playing' ? 'playing' : 'paused',
    track: {
      title: title ?? '',
      artist: artist ?? '',
      album: album ?? '',
      artworkUrl: artworkUrl && artworkUrl !== 'missing value' ? artworkUrl : null,
      durationMs: parseNum(duration),
    },
    positionMs: Math.round(parseNum(position) * 1000),
    sampledAt,
  };
}

// Fake track for developing on a non-Mac machine (NOW_PLAYING_MOCK=1).
const mockStartedAt = Date.now();
function mock(): NowPlaying {
  const durationMs = 214_000;
  return {
    status: 'playing',
    track: {
      title: 'Mock Song Title That Is Fairly Long',
      artist: 'Some Artist',
      album: 'Some Album',
      artworkUrl: null,
      durationMs,
    },
    positionMs: (Date.now() - mockStartedAt) % durationMs,
    sampledAt: Date.now(),
  };
}

// How far the real position may drift from the UI's interpolation before we push a correction.
// Anything bigger is a seek (or a stall), which the UI should hear about.
const DRIFT_TOLERANCE_MS = 1500;

/** The UI interpolates position from the last push, so only push when that interpolation would be wrong. */
function isSame(prev: NowPlaying, next: NowPlaying): boolean {
  if (prev.status !== next.status) return false;
  if (JSON.stringify(prev.track) !== JSON.stringify(next.track)) return false;
  if (next.status === 'paused') return prev.positionMs === next.positionMs;
  if (next.status !== 'playing') return true;
  const expected = prev.positionMs + (next.sampledAt - prev.sampledAt);
  return Math.abs(next.positionMs - expected) < DRIFT_TOLERANCE_MS;
}

export const nowPlayingSource: Source<'nowPlaying'> = {
  id: 'nowPlaying',
  intervalMs: 1000,
  isSame,
  async fetch() {
    if (config.nowPlaying.mock) return mock();
    if (process.platform !== 'darwin') {
      return { status: 'unsupported', track: null, positionMs: 0, sampledAt: Date.now() };
    }
    return fromSpotify();
  },
};
