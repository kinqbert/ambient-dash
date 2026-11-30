import { config } from '../config';
import { fetchIcsEvents } from '../lib/ics';
import type { Source } from './types';

export const calendarSource: Source<'calendar'> = {
  id: 'calendar',
  intervalMs: 60_000,
  async fetch() {
    const { icsUrls, lookaheadHours, maxEvents } = config.calendar;
    if (icsUrls.length === 0) throw new Error('Not configured — set CALENDAR_ICS_URLS');

    const now = new Date();
    const to = new Date(now.getTime() + lookaheadHours * 3_600_000);
    const events = await fetchIcsEvents(icsUrls, now, to);

    return {
      meetings: events
        .filter((e) => !e.allDay && e.end > now)
        .slice(0, maxEvents)
        .map((e) => ({
          id: e.uid,
          title: e.title,
          start: e.start.toISOString(),
          end: e.end.toISOString(),
          location: e.location,
        })),
    };
  },
};
