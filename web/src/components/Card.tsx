import type { ReactNode } from 'react';

interface Props {
  title: string;
  aside?: ReactNode;
  error?: string;
  className?: string;
  children?: ReactNode;
}

/** Shared widget frame. Shows the source's error under the content (stale data stays visible). */
export function Card({ title, aside, error, className = '', children }: Props) {
  return (
    <section className={`card ${className}`}>
      <header className="card-header">
        <h2>{title}</h2>
        {aside}
      </header>
      <div className="card-body">{children}</div>
      {error && <p className="card-error">⚠ {error}</p>}
    </section>
  );
}
