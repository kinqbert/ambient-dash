import { settings } from '../settings';

export function Clock({ now }: { now: number }) {
  const d = new Date(now);
  const time = d.toLocaleTimeString(settings.locale, { hour: '2-digit', minute: '2-digit', hour12: false });
  const date = d.toLocaleDateString(settings.locale, { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <div className="clock">
      <div className="clock-time">{time}</div>
      <div className="clock-date">{date}</div>
    </div>
  );
}
