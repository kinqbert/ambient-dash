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

// Last error per feed, so a feed that keeps failing logs once rather than every poll.
const feedErrors = new Map<string, string>();

/**
 * Fetches one or more ICS feeds and returns events overlapping [from, to], recurrences expanded.
 * One broken feed doesn't hide the others; it only throws if every feed fails.
 */
export async function fetchIcsEvents(urls: string[], from: Date, to: Date): Promise<IcsEvent[]> {
  const results = await Promise.allSettled(urls.map((url) => fetchFeed(url, from, to)));
  const events: IcsEvent[] = [];
  const failures: string[] = [];

  results.forEach((r, i) => {
    const url = urls[i]!;
    if (r.status === 'fulfilled') {
      events.push(...r.value);
      feedErrors.delete(url);
      return;
    }
    // Never log the URL itself: secret iCal addresses are credentials.
    const message = `feed ${i + 1}: ${r.reason instanceof Error ? r.reason.message : String(r.reason)}`;
    failures.push(message);
    if (feedErrors.get(url) !== message) {
      feedErrors.set(url, message);
      if (urls.length > 1) console.warn(`[ics] ${message}`);
    }
  });

  if (failures.length === urls.length) throw new Error(failures.join('; '));
  return events.sort((a, b) => a.start.getTime() - b.start.getTime());
}

async function fetchFeed(url: string, from: Date, to: Date): Promise<IcsEvent[]> {
  const res = await fetch(url, { signal: AbortSignal.timeout(15_000) });
  if (!res.ok) throw new Error(`ICS feed returned ${res.status}`);
  const data = ical.sync.parseICS(await res.text());

  const out: IcsEvent[] = [];
  for (const item of Object.values(data)) {
    if (!item || item.type !== 'VEVENT') continue;
    const ev = item as VEvent;

    // Handles TZID, DST, EXDATE and RECURRENCE-ID overrides; non-recurring events come back as one instance.
    const instances = ical.expandRecurringEvent(ev, { from, to, expandOngoing: true });
    for (const inst of instances) {
      if (isCancelled(inst.event)) continue;
      const start = new Date(inst.start.getTime());
      const end = new Date((inst.end ?? inst.start).getTime());
      if (!(end > from && start < to)) continue;
      out.push({
        uid: `${ev.uid}:${start.toISOString()}`,
        title: text(inst.summary) || 'Untitled',
        start,
        end,
        allDay: inst.isFullDay,
        location: text(inst.event.location) || null,
      });
    }
  }
  return out;
}

function isCancelled(ev: VEvent) {
  return String((ev as { status?: string }).status ?? '').toUpperCase() === 'CANCELLED';
}

// node-ical returns either a string or { val, params } for text properties.
function text(v: unknown): string {
  if (typeof v === 'string') return v.trim();
  if (v && typeof v === 'object' && 'val' in v) return String((v as { val: unknown }).val).trim();
  return '';
}
