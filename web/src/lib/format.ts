import { settings } from '../settings';

/** "1h 05m", "12 min", "<1 min" */
export function fmtDuration(ms: number): string {
  const totalMin = Math.max(0, Math.floor(ms / 60_000));
  if (totalMin < 1) return '<1 min';
  if (totalMin < 60) return `${totalMin} min`;
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return m === 0 ? `${h}h` : `${h}h ${String(m).padStart(2, '0')}m`;
}

/** "3:07" */
export function fmtTrackTime(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function fmtTime(d: Date | string | number): string {
  return new Date(d).toLocaleTimeString(settings.locale, { hour: '2-digit', minute: '2-digit', hour12: false });
}

export function isSameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/** "today" / "tomorrow" / "Wed" */
export function fmtDayLabel(d: Date, now: Date): string {
  if (isSameDay(d, now)) return 'today';
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  if (isSameDay(d, tomorrow)) return 'tomorrow';
  return d.toLocaleDateString(settings.locale, { weekday: 'short' });
}
