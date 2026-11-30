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

const HOUR_MS = 3_600_000;
/** Hours of history shown left of the "now" line; the rest of the 24h strip looks ahead. */
const STRIP_PAST_HOURS = 4;

/** Rolling 24h bar starting a few hours back: red segments = outages, line = now. */
function DayStrip({ windows, now }: { windows: OutageWindow[]; now: number }) {
  const t0 = new Date(now);
  t0.setMinutes(0, 0, 0);
  t0.setHours(t0.getHours() - STRIP_PAST_HOURS);
  const start = t0.getTime();
  const pct = (t: number) => `${Math.min(100, Math.max(0, ((t - start) / DAY_MS) * 100))}%`;
  const labels = [0, 6, 12, 18, 24].map((h) => String(new Date(start + h * HOUR_MS).getHours()).padStart(2, '0'));

  return (
    <div className="day-strip">
      <div className="day-strip-bar">
        {windows.map((w) => {
          const s = new Date(w.start).getTime();
          const e = new Date(w.end).getTime();
          if (e <= start || s >= start + DAY_MS) return null;
          const left = Math.max(s, start);
          const right = Math.min(e, start + DAY_MS);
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
        {labels.map((l, i) => (
          <span key={i}>{l}</span>
        ))}
      </div>
    </div>
  );
}
