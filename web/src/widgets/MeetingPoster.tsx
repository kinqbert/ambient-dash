import type { CalendarState } from '../../../shared/types';
import { Note } from '../components/Note';
import { fmtDayLabel, fmtDuration, fmtTime, isSameDay } from '../lib/format';
import { settings } from '../settings';

interface Props {
  data?: CalendarState;
  error?: string;
  now: number;
}

/** The accent poster: the next meeting's name in big caps, like the reference's "Aesthetic-usability effect". */
export function MeetingPoster({ data, error, now }: Props) {
  const meetings = (data?.meetings ?? []).filter((m) => new Date(m.end).getTime() > now);
  const [first, second] = meetings;
  const nowDate = new Date(now);

  let title: string;
  let lines: string[] = [];
  let countdown: string | null = null;
  let soon = false;
  if (!data) {
    title = error ? 'CALENDAR UNAVAILABLE' : 'LOADING';
  } else if (!first) {
    title = 'NO MEETINGS';
    lines = ['NOTHING IN THE NEXT 24 HOURS'];
  } else {
    const start = new Date(first.start);
    const end = new Date(first.end);
    const ongoing = start.getTime() <= now;
    soon = !ongoing && start.getTime() - now <= settings.meetingSoonMinutes * 60_000;
    const day = isSameDay(start, nowDate) ? '' : `${fmtDayLabel(start, nowDate).toUpperCase()} `;
    title = first.title;
    countdown = ongoing ? `NOW · ${fmtDuration(end.getTime() - now).toUpperCase()} LEFT` : `IN ${fmtDuration(start.getTime() - now).toUpperCase()}`;
    lines = [`${day}${fmtTime(start)}–${fmtTime(end)}`];
    if (second) lines.push(`THEN ${fmtTime(second.start)} ${second.title}`);
  }

  return (
    <section className="tile is-accent poster" style={{ gridArea: 'poster' }}>
      {/* Line-art geometry, as in the reference's poster tile. */}
      <svg className="poster-art" viewBox="0 0 200 200" aria-hidden>
        <circle cx="200" cy="0" r="160" />
        <line x1="40" y1="0" x2="40" y2="110" />
        <line x1="40" y1="110" x2="200" y2="110" />
        <line x1="40" y1="110" x2="130" y2="0" />
      </svg>
      <h2 className="tile-label">{first && new Date(first.start).getTime() <= now ? 'IN A MEETING' : 'UP NEXT'}</h2>
      <div className="poster-body" key={first?.id ?? title}>
        <p className={`poster-title flip ${soon ? 'is-soon' : ''}`}>{title}</p>
        {countdown && <p className="poster-countdown flip">{countdown}</p>}
        {lines.map((l, i) => (
          <p className="poster-line flip" key={i}>
            {l}
          </p>
        ))}
        <div className="dots" aria-hidden>
          {Array.from({ length: Math.min(Math.max(meetings.length, 1), 5) }, (_, i) => (
            <span key={i} className={`dot ${i === 0 && meetings.length ? 'is-on' : ''}`} />
          ))}
        </div>
      </div>
      <Note error={error} />
    </section>
  );
}
