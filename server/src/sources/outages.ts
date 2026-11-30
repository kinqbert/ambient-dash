import { config } from '../config';
import { fetchSchedules, parseQueue, type Interval, type Schedule } from '../lib/loe';
import type { Source } from './types';

const HORIZON_MS = 48 * 3_600_000;

/**
 * One schedule per date. Around midnight LOE's "Today" can still hold yesterday and "Tomorrow" today,
 * so go by the date printed in each schedule rather than which slot it came from.
 */
function latestPerDate(schedules: Schedule[]): Schedule[] {
  const byDate = new Map<string, Schedule>();
  for (const s of schedules) {
    const prev = byDate.get(s.date);
    if (!prev || asOfKey(s) > asOfKey(prev)) byDate.set(s.date, s);
  }
  return [...byDate.values()];
}

/** "18:20 30.11.2026" → "2026.11.30 18:20", sortable as a string. */
function asOfKey(s: Schedule): string {
  const m = s.asOf?.match(/(\d{2}:\d{2}) (\d{2})\.(\d{2})\.(\d{4})/);
  return m ? `${m[4]}.${m[3]}.${m[2]} ${m[1]}` : '';
}

/** Drops past windows, sorts, and merges back-to-back/overlapping ones (e.g. 23:00–24:00 + 00:00–02:00). */
export function normalize(intervals: Interval[], now = Date.now()): Interval[] {
  const sorted = intervals
    .filter((i) => i.end.getTime() > now && i.start.getTime() < now + HORIZON_MS)
    .sort((a, b) => a.start.getTime() - b.start.getTime());

  const merged: Interval[] = [];
  for (const i of sorted) {
    const last = merged.at(-1);
    if (last && i.start <= last.end) {
      if (i.end > last.end) last.end = i.end;
    } else {
      merged.push({ ...i });
    }
  }
  return merged;
}

export const outagesSource: Source<'outages'> = {
  id: 'outages',
  intervalMs: 60_000,
  async fetch() {
    const { queue } = config.outages;
    const schedules = latestPerDate(await fetchSchedules());
    const intervals = schedules.flatMap((s) => parseQueue(s, queue));
    return {
      queue,
      windows: normalize(intervals).map((i) => ({
        start: i.start.toISOString(),
        end: i.end.toISOString(),
      })),
    };
  },
};
