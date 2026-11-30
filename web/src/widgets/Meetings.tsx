import type { CalendarState } from '../../../shared/types';
import { Card } from '../components/Card';
import { fmtDayLabel, fmtDuration, fmtTime, isSameDay } from '../lib/format';
import { settings } from '../settings';

interface Props {
  data?: CalendarState;
  error?: string;
  now: number;
}

export function Meetings({ data, error, now }: Props) {
  const nowDate = new Date(now);
  const meetings = (data?.meetings ?? []).filter((m) => new Date(m.end).getTime() > now);

  return (
    <Card title="Up next" error={error} className="meetings">
      {data && meetings.length === 0 && <p className="muted">Nothing scheduled — enjoy the focus time</p>}
      <ul className="meeting-list">
        {meetings.map((m) => {
          const start = new Date(m.start);
          const end = new Date(m.end);
          const ongoing = start.getTime() <= now;
          const untilStart = start.getTime() - now;
          const soon = !ongoing && untilStart <= settings.meetingSoonMinutes * 60_000;

          return (
            <li key={m.id} className={`meeting ${ongoing ? 'ongoing' : ''} ${soon ? 'soon' : ''}`}>
              <div className="meeting-when">
                <span className="meeting-time">
                  {fmtTime(start)}–{fmtTime(end)}
                </span>
                {!isSameDay(start, nowDate) && <span className="meeting-day">{fmtDayLabel(start, nowDate)}</span>}
              </div>
              <div className="meeting-title">{m.title}</div>
              <div className="meeting-rel">
                {ongoing ? `now · ${fmtDuration(end.getTime() - now)} left` : `in ${fmtDuration(untilStart)}`}
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
