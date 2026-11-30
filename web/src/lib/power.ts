import type { OutageState, OutageWindow } from '../../../shared/types';
import { settings } from '../settings';

const DAY_MS = 24 * 3_600_000;

export interface PowerView {
  windows: OutageWindow[];
  current?: OutageWindow;
  next?: OutageWindow;
  /** Minutes until the next outage, or until power returns. */
  soon: boolean;
  /** Hours with power in the next 24h. */
  powerHours: number;
}

export function powerView(data: OutageState | undefined, now: number): PowerView {
  const windows = (data?.windows ?? []).filter((w) => new Date(w.end).getTime() > now);
  const current = windows.find((w) => new Date(w.start).getTime() <= now);
  const next = windows.find((w) => new Date(w.start).getTime() > now);
  const soon = !current && !!next && new Date(next.start).getTime() - now <= settings.outageSoonMinutes * 60_000;
  let offMs = 0;
  for (const w of windows) {
    const s = Math.max(new Date(w.start).getTime(), now);
    const e = Math.min(new Date(w.end).getTime(), now + DAY_MS);
    if (e > s) offMs += e - s;
  }
  return { windows, current, next, soon, powerHours: (DAY_MS - offMs) / 3_600_000 };
}
