import ical from 'node-ical';
import type { VEvent } from 'node-ical';

export interface IcsEvent {
  uid: string;
  title: string;
  start: Date;
  end: Date;
  allDay: boolean;
  location: string | null;
}

/** Fetches one or more ICS feeds and returns events overlapping [from, to], recurrences expanded. */
export async function fetchIcsEvents(urls: string[], from: Date, to: Date): Promise<IcsEvent[]> {
  const perFeed = await Promise.all(urls.map((url) => fetchFeed(url, from, to)));
  return perFeed.flat().sort((a, b) => a.start.getTime() - b.start.getTime());
}

async function fetchFeed(url: string, from: Date, to: Date): Promise<IcsEvent[]> {
  const res = await fetch(url, { signal: AbortSignal.timeout(15_000) });
  if (!res.ok) throw new Error(`ICS feed returned ${res.status}`);
  const data = ical.sync.parseICS(await res.text());

  const out: IcsEvent[] = [];
  for (const item of Object.values(data)) {
    if (!item || item.type !== 'VEVENT') continue;
    const ev = item as VEvent;
    if (String((ev as { status?: string }).status ?? '').toUpperCase() === 'CANCELLED') continue;

    if (!ev.rrule) {
      pushIfOverlaps(out, toEvent(ev, ev.start, ev.end), from, to);
      continue;
    }

    // Recurring: expand occurrences, honouring EXDATEs and per-occurrence overrides.
    const durationMs = Math.max((ev.end ?? ev.start).getTime() - ev.start.getTime(), 0);
    const occurrences = ev.rrule.between(new Date(from.getTime() - durationMs), to, true);
    for (const occ of occurrences) {
      const keys = [occ.toISOString(), occ.toISOString().slice(0, 10)];
      if (keys.some((k) => ev.exdate?.[k])) continue;

      const override = keys.map((k) => ev.recurrences?.[k]).find(Boolean) as VEvent | undefined;
      if (override) {
        pushIfOverlaps(out, toEvent(override, override.start, override.end), from, to);
      } else {
        pushIfOverlaps(out, toEvent(ev, occ, new Date(occ.getTime() + durationMs)), from, to);
      }
    }
  }
  return out;
}

function toEvent(ev: VEvent, start: Date, end: Date | undefined): IcsEvent {
  return {
    uid: `${ev.uid}:${start.toISOString()}`,
    title: text(ev.summary) || 'Untitled',
    start,
    end: end ?? start,
    allDay: (ev as { datetype?: string }).datetype === 'date',
    location: text(ev.location) || null,
  };
}

function pushIfOverlaps(out: IcsEvent[], ev: IcsEvent, from: Date, to: Date) {
  if (ev.end > from && ev.start < to) out.push(ev);
}

// node-ical returns either a string or { val, params } for text properties.
function text(v: unknown): string {
  if (typeof v === 'string') return v.trim();
  if (v && typeof v === 'object' && 'val' in v) return String((v as { val: unknown }).val).trim();
  return '';
}
