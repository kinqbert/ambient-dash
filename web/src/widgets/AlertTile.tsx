import type { AlertsState } from '../../../shared/types';
import { Tile, Value } from '../components/Tile';
import { fmtTime } from '../lib/format';

interface Props {
  data?: AlertsState;
  error?: string;
  now: number;
}

/** Air-raid status for the oblast, in the board's usual anatomy: one big word or timer, a ruled footer with the detail. */
export function AlertTile({ data, error, now }: Props) {
  const label = `AIR RAID · ${data ? data.region.replace(' Oblast', '').toUpperCase() : 'LVIV'}`;

  if (!data) {
    return (
      <Tile area="alert" label={label} error={error}>
        <Value value="—" />
      </Tile>
    );
  }

  if (data.status === 'clear') {
    return (
      <Tile area="alert" label={label} error={error}>
        <Value value="CLEAR" unit="/ NO ALERT" />
        <Foot left="OBLAST" right="ALL CLEAR" />
      </Tile>
    );
  }

  const elapsedMin = Math.max(0, Math.floor((now - new Date(data.since!).getTime()) / 60_000));
  const elapsed = `${Math.floor(elapsedMin / 60)}:${String(elapsedMin % 60).padStart(2, '0')}`;
  const active = data.status === 'active';
  return (
    <Tile
      area="alert"
      label={label}
      tone={active ? 'alert' : 'soon'}
      aside={<span className={`chip is-on ${active ? 'is-alert' : 'is-soon'}`}>{active ? 'ALERT' : 'PARTIAL'}</span>}
      error={error}
    >
      <Value value={elapsed} unit="/ H ON ALERT" />
      <Foot
        left={active ? 'WHOLE OBLAST' : `${(data.areas[0] ?? 'PART OF OBLAST').toUpperCase()}${data.areas.length > 1 ? ` +${data.areas.length - 1}` : ''}`}
        right={data.since ? `SINCE ${fmtTime(data.since)}` : ''}
      />
    </Tile>
  );
}

function Foot({ left, right }: { left: string; right: string }) {
  return (
    <div className="tile-foot">
      <div className="tile-rule" />
      <div className="foot-row">
        <span>{left}</span>
        <span>{right}</span>
      </div>
    </div>
  );
}
