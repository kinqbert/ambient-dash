import type { OutageState, OutageWindow } from '../../../shared/types';
import { Card } from '../components/Card';
import { fmtDayLabel, fmtDuration, fmtTime } from '../lib/format';
import { settings } from '../settings';

interface Props {
  data?: OutageState;
  error?: string;
  now: number;
}

const DAY_MS = 24 * 3_600_000;

export function Outages({ data, error, now }: Props) {
  const windows = (data?.windows ?? []).filter((w) => new Date(w.end).getTime() > now);
  const current = windows.find((w) => new Date(w.start).getTime() <= now);
  const next = windows.find((w) => new Date(w.start).getTime() > now);

  let status: { tone: 'on' | 'warn' | 'off'; text: string };
  if (current) {
    status = { tone: 'off', text: `Power off · back in ${fmtDuration(new Date(current.end).getTime() - now)}` };
  } else if (next) {
    const until = new Date(next.start).getTime() - now;
    status = {
      tone: until <= settings.outageSoonMinutes * 60_000 ? 'warn' : 'on',
      text: `Power on · off in ${fmtDuration(until)}`,
    };
  } else {
    status = { tone: 'on', text: 'Power on · no outages scheduled' };
  }

  return (
    <Card title={`Power · queue ${data?.queue ?? '—'}`} error={error} className="outages">
      {data && (
        <>
          <div className={`outage-status ${status.tone}`}>{status.text}</div>
          <DayStrip windows={windows} now={now} />
          {windows.length > 0 && (
            <ul className="outage-list">
              {windows.slice(0, 4).map((w) => (
                <li key={w.start}>
                  <span className="muted">{fmtDayLabel(new Date(w.start), new Date(now))}</span>{' '}
                  {fmtTime(w.start)}–{fmtTime(w.end)}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </Card>
  );
}

/** 24h bar for today: dark segments = outages, line = now. */
function DayStrip({ windows, now }: { windows: OutageWindow[]; now: number }) {
  const dayStart = new Date(now);
  dayStart.setHours(0, 0, 0, 0);
  const t0 = dayStart.getTime();
  const pct = (t: number) => `${Math.min(100, Math.max(0, ((t - t0) / DAY_MS) * 100))}%`;

  return (
    <div className="day-strip">
      <div className="day-strip-bar">
        {windows.map((w) => {
          const s = new Date(w.start).getTime();
          const e = new Date(w.end).getTime();
          if (e <= t0 || s >= t0 + DAY_MS) return null;
          const left = Math.max(s, t0);
          const right = Math.min(e, t0 + DAY_MS);
          return (
            <div
              key={w.start}
              className="day-strip-off"
              style={{ left: pct(left), width: `calc(${pct(right)} - ${pct(left)})` }}
            />
          );
        })}
        <div className="day-strip-now" style={{ left: pct(now) }} />
      </div>
      <div className="day-strip-labels">
        <span>00</span>
        <span>06</span>
        <span>12</span>
        <span>18</span>
        <span>24</span>
      </div>
    </div>
  );
}
