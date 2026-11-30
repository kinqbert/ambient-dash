// Types shared by server and web. Type-only — never import runtime values from here.

export type SourceId = 'nowPlaying' | 'calendar' | 'weather' | 'outages';

export interface Track {
  title: string;
  artist: string;
  album: string;
  artworkUrl: string | null;
  durationMs: number;
}

export interface NowPlaying {
  status: 'playing' | 'paused' | 'stopped' | 'closed' | 'unsupported';
  track: Track | null;
  /** Position at the moment of sampling; the UI interpolates from sampledAt. */
  positionMs: number;
  /** Epoch ms when the server sampled the player. */
  sampledAt: number;
}

export interface Meeting {
  id: string;
  title: string;
  /** ISO strings */
  start: string;
  end: string;
  location: string | null;
}

export interface CalendarState {
  meetings: Meeting[];
}

export interface WeatherHour {
  /** Local time, "YYYY-MM-DDTHH:mm" as returned by Open-Meteo */
  time: string;
  temp: number;
  precipProb: number | null;
  code: number;
  isDay: boolean;
}

export interface WeatherState {
  current: {
    temp: number;
    feelsLike: number;
    code: number;
    isDay: boolean;
    windKmh: number;
  };
  hourly: WeatherHour[];
}

export interface OutageWindow {
  /** ISO strings */
  start: string;
  end: string;
}

export interface OutageState {
  queue: string;
  provider: 'manual' | 'ics';
  /** Current and upcoming windows (next ~48h), sorted and merged. */
  windows: OutageWindow[];
}

export interface SourceData {
  nowPlaying: NowPlaying;
  calendar: CalendarState;
  weather: WeatherState;
  outages: OutageState;
}

export interface DashboardState {
  data: Partial<SourceData>;
  errors: Partial<Record<SourceId, string>>;
}

export type UpdateEvent = {
  [K in SourceId]: { type: 'update'; id: K; data: SourceData[K] };
}[SourceId];

export type ServerEvent =
  | { type: 'snapshot'; state: DashboardState }
  | UpdateEvent
  | { type: 'error'; id: SourceId; message: string };
