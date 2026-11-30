import type { OutageState } from '../../../shared/types';
import { Tile, Value } from '../components/Tile';
import { fmtDayLabel, fmtTime } from '../lib/format';
import { powerView } from '../lib/power';

interface Props {
  data?: OutageState;
  error?: string;
  now: number;
}

/** "{minutes}" with a unit, in the board's terse style: 39 / MIN, 1:09 / H. */
function countdown(ms: number): [string, string] {
  const min = Math.max(0, Math.round(ms / 60_000));
  if (min < 60) return [String(min), 'MIN'];
  return [`${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`, 'H'];
}

export function PowerTile({ data, error, now }: Props) {
  const label = `POWER · QUEUE ${data?.queue ?? '—'}`;
  if (!data) {
    return (
      <Tile area="power" label={label} error={error}>
        <Value value="—" />
      </Tile>
    );
  }
  const { windows, current, next, soon } = powerView(data, now);
  const day = (iso: string) => fmtDayLabel(new Date(iso), new Date(now)).toUpperCase();

  let value: string, unit: string, status: string, tone: 'soon' | 'alert' | undefined;
  if (current) {
    [value, unit] = countdown(new Date(current.end).getTime() - now);
    unit = `/ ${unit} TO ON`;
    status = 'OFF NOW';
    tone = 'alert';
  } else if (next) {
    [value, unit] = countdown(new Date(next.start).getTime() - now);
    unit = `/ ${unit} TO OFF`;
    status = soon ? 'OFF SOON' : 'ON';
    tone = soon ? 'soon' : undefined;
  } else {
    value = 'ON';
    unit = '/ 48H CLEAR';
    status = 'ON';
  }

  return (
    <Tile area="power" label={label} aside={<span className={`chip is-on ${tone ? `is-${tone}` : ''}`}>{status}</span>} error={error} className="power">
      <HourChart data={data} now={now} />
      <Value value={value} unit={unit} tone={tone} />
      <div className="tile-foot">
        <div className="tile-rule" />
        {windows.length === 0 ? (
          <div className="foot-row">
            <span>SCHEDULE</span>
            <span>NO OUTAGES</span>
          </div>
        ) : (
          windows.slice(0, 3).map((w) => (
            <div className="foot-row" key={w.start}>
              <span>{w === current ? 'NOW' : day(w.start)}</span>
              <span>
                {fmtTime(w.start)}–{fmtTime(w.end)}
              </span>
            </div>
          ))
        )}
      </div>
    </Tile>
  );
}

/**
 * The next 24 hours as bars, like the reference's balance chart: each bar is a two-hour slot at full height, grey for
 * the share with power and coloured on top for the share without, so colour and height always agree.
 * The first outage is annotated.
 */
function HourChart({ data, now }: { data: OutageState; now: number }) {
  const { windows, current, soon } = powerView(data, now);
  const hourStart = new Date(now);
  hourStart.setMinutes(0, 0, 0);
  const SLOT = 2 * 3_600_000;
  const bars = Array.from({ length: 12 }, (_, i) => {
    const s = hourStart.getTime() + i * SLOT;
    const e = s + SLOT;
    let off = 0;
    for (const w of windows) {
      off += Math.max(0, Math.min(e, new Date(w.end).getTime()) - Math.max(s, new Date(w.start).getTime()));
    }
    return { s, offFraction: off / SLOT };
  });
  const firstOff = bars.findIndex((b) => b.offFraction > 0);
  const tone = current ? 'is-alert' : soon ? 'is-soon' : 'is-off';
  const firstWindow = windows[0];

  return (
    <div className="hour-chart" aria-hidden>
      {firstOff >= 0 && firstWindow && (
        <span className="hour-chart-note" style={{ left: `${Math.min((firstOff / 12) * 100, 68)}%` /* keep the note inside the tile */ }}>
          {current ? `ON ${fmtTime(firstWindow.end)}` : `OFF ${fmtTime(firstWindow.start)}`}
        </span>
      )}
      <div className="hour-chart-bars">
        {bars.map((b, i) => (
          <span key={b.s} className={`hour-bar ${i === 0 ? 'is-now' : ''}`}>
            <span className={`hour-bar-off ${tone}`} style={{ height: `${b.offFraction * 100}%` }} />
          </span>
        ))}
      </div>
    </div>
  );
}
