import { readFile } from 'node:fs/promises';
import { config } from '../config';
import { fetchIcsEvents } from '../lib/ics';
import type { Source } from './types';

interface Interval {
  start: Date;
  end: Date;
}

const HORIZON_MS = 48 * 3_600_000;

/**
 * outages.json format — either form per entry:
 *   { "date": "2026-12-01", "from": "21:00", "to": "01:00" }   (local time; "to" <= "from" rolls to next day)
 *   { "start": "<ISO>", "end": "<ISO>" }
 */
type ManualEntry = { date: string; from: string; to: string } | { start: string; end: string };

async function fromManualFile(): Promise<Interval[]> {
  let raw: string;
  try {
    raw = await readFile(config.outages.file, 'utf8');
  } catch {
    throw new Error('No outages.json — copy outages.example.json or set OUTAGES_PROVIDER=ics');
  }
  const { windows = [] } = JSON.parse(raw) as { windows?: ManualEntry[] };

  return windows.map((w) => {
    if ('start' in w) return { start: new Date(w.start), end: new Date(w.end) };
    const start = new Date(`${w.date}T${w.from}:00`);
    const end = new Date(`${w.date}T${w.to === '24:00' ? '23:59' : w.to}:00`);
    if (w.to === '24:00') end.setMinutes(end.getMinutes() + 1);
    else if (end <= start) end.setDate(end.getDate() + 1);
    return { start, end };
  });
}

async function fromIcs(): Promise<Interval[]> {
  const { icsUrls, icsFilter } = config.outages;
  if (icsUrls.length === 0) throw new Error('Not configured — set OUTAGES_ICS_URLS');
  const now = Date.now();
  const events = await fetchIcsEvents(icsUrls, new Date(now - 12 * 3_600_000), new Date(now + HORIZON_MS));
  return events.filter((e) => !icsFilter || icsFilter.test(e.title));
}

/** Drops past windows, sorts, and merges back-to-back/overlapping ones. */
function normalize(intervals: Interval[]): Interval[] {
  const now = Date.now();
  const sorted = intervals
    .filter((i) => !Number.isNaN(i.start.getTime()) && !Number.isNaN(i.end.getTime()))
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
    const { provider, queue } = config.outages;
    const intervals = provider === 'ics' ? await fromIcs() : await fromManualFile();
    return {
      queue,
      provider,
      windows: normalize(intervals).map((i) => ({
        start: i.start.toISOString(),
        end: i.end.toISOString(),
      })),
    };
  },
};
