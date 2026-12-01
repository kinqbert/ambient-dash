import type { ReactNode } from 'react';
import { Note } from './Note';

interface TileProps {
  area: string;
  label: ReactNode;
  /** Right side of the header: chips, a small figure. */
  aside?: ReactNode;
  tone?: 'accent' | 'stone' | 'soon' | 'alert';
  error?: string;
  className?: string;
  children?: ReactNode;
}

/** A flat square tile with a caps label. Every fact on the board lives in one. */
export function Tile({ area, label, aside, tone, error, className = '', children }: TileProps) {
  return (
    <section className={`tile ${tone ? `is-${tone}` : ''} ${className}`} style={{ gridArea: area }}>
      <header className="tile-head">
        <h2 className="tile-label">{label}</h2>
        {aside}
      </header>
      {children}
      <Note error={error} />
    </section>
  );
}

/** The tile's one big number, with its "/ denominator". Flips in once on mount; later updates swap in place. */
export function Value({ value, unit, tone }: { value: string; unit?: string; tone?: 'soon' | 'alert' }) {
  return (
    <div className={`value-row ${tone ? `is-${tone}` : ''}`}>
      <span className="value flip">
        <Num text={value} />
      </span>
      {unit && <span className="value-unit">{unit}</span>}
    </div>
  );
}

/** Mono figures give the degree sign a whole cell; tuck it in against the digits. */
export function Num({ text }: { text: string }) {
  if (!text.endsWith('°')) return <>{text}</>;
  return (
    <>
      {text.slice(0, -1)}
      <span className="deg">°</span>
    </>
  );
}

/** A thin bar; the fill eases to its new width. */
export function Bar({ fraction }: { fraction: number }) {
  return (
    <div className="bar">
      <div className="bar-fill" style={{ transform: `scaleX(${Math.min(1, Math.max(0, fraction))})` }} />
    </div>
  );
}
