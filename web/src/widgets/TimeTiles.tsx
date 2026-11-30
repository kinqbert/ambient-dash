import { Tile, Value } from '../components/Tile';
import { settings } from '../settings';

/** The time, plus the one piece of status that has no tile of its own: whether the server is reachable. */
export function TimeTile({ now, connected }: { now: number; connected: boolean }) {
  const d = new Date(now);
  const time = d.toLocaleTimeString(settings.locale, { hour: '2-digit', minute: '2-digit', hour12: false });
  const weekday = d.toLocaleDateString('en-GB', { weekday: 'short' }).toUpperCase();
  return (
    <Tile
      area="time"
      label="LOCAL TIME"
      tone="accent"
      aside={!connected && <span className="chip is-on is-alert">OFFLINE</span>}
    >
      <Value value={time} unit={`/ ${weekday}`} />
    </Tile>
  );
}

/** The warm-grey tile: the date in big caps, the day of the year as its denominator. */
export function DateTile({ now }: { now: number }) {
  const d = new Date(now);
  const start = new Date(d.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((d.getTime() - start.getTime()) / 86_400_000);
  const daysInYear = new Date(d.getFullYear(), 1, 29).getMonth() === 1 ? 366 : 365;
  const weekday = d.toLocaleDateString('en-GB', { weekday: 'long' }).toUpperCase();
  const date = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }).toUpperCase();
  return (
    <section className="tile is-stone date-tile" style={{ gridArea: 'date' }}>
      <p className="date-big">
        {weekday}
        <br />
        {date}
      </p>
      <p className="date-count">
        DAY {dayOfYear}/ {daysInYear}
      </p>
    </section>
  );
}
