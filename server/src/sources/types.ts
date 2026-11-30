import type { SourceData, SourceId } from '../../../shared/types';

/**
 * A widget data source. To add a widget: add its type to shared/types.ts,
 * write one file here implementing Source, register it in index.ts.
 */
export interface Source<K extends SourceId = SourceId> {
  id: K;
  intervalMs: number;
  fetch(): Promise<SourceData[K]>;
  /**
   * Optional equality check used to skip pushing unchanged data. Defaults to comparing JSON.
   * Useful when a payload contains fields that change every poll but don't matter to the UI.
   */
  isSame?(prev: SourceData[K], next: SourceData[K]): boolean;
}

export type AnySource = { [K in SourceId]: Source<K> }[SourceId];
