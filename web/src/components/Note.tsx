import { TriangleAlert } from 'lucide-react';

/** A source's failure, at the foot of its tile. The tile's last good data stays visible above it. */
export function Note({ error }: { error?: string }) {
  if (!error) return null;
  return (
    <p className="note">
      <TriangleAlert size="1em" strokeWidth={2.25} />
      <span>{error}</span>
    </p>
  );
}
