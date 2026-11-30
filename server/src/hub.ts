import type { DashboardState, ServerEvent, SourceData, SourceId } from '../../shared/types';
import type { Source, AnySource } from './sources/types';

type Listener = (event: ServerEvent) => void;

/** Polls every source on its own interval, keeps the latest state, pushes changes to listeners. */
export class Hub {
  private state: DashboardState = { data: {}, errors: {} };
  private listeners = new Set<Listener>();
  private last = new Map<SourceId, { json: string; data: unknown }>();
  private inFlight = new Set<SourceId>();
  private timers: NodeJS.Timeout[] = [];

  constructor(private readonly sources: AnySource[]) {}

  start() {
    for (const source of this.sources) {
      void this.run(source);
      this.timers.push(setInterval(() => void this.run(source), source.intervalMs));
    }
  }

  stop() {
    this.timers.forEach(clearInterval);
    this.timers = [];
  }

  snapshot(): DashboardState {
    return structuredClone(this.state);
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private async run<K extends SourceId>(source: Source<K>) {
    if (this.inFlight.has(source.id)) return; // previous fetch still running
    this.inFlight.add(source.id);
    try {
      const data = await source.fetch();
      const json = JSON.stringify(data);
      const hadError = source.id in this.state.errors;
      const prev = this.last.get(source.id);
      const same = prev && (prev.json === json || source.isSame?.(prev.data as SourceData[K], data));
      if (same && !hadError) return;

      this.last.set(source.id, { json, data });
      delete this.state.errors[source.id];
      (this.state.data as Partial<SourceData>)[source.id] = data;
      this.emit({ type: 'update', id: source.id, data } as ServerEvent);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      if (this.state.errors[source.id] !== message) {
        console.warn(`[${source.id}] ${message}`);
        this.state.errors[source.id] = message;
        this.emit({ type: 'error', id: source.id, message });
      }
    } finally {
      this.inFlight.delete(source.id);
    }
  }

  private emit(event: ServerEvent) {
    for (const listener of this.listeners) listener(event);
  }
}
