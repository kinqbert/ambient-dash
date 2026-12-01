import { useEffect, useState } from 'react';
import type { DashboardState, ServerEvent, SourceData } from '../../../shared/types';

/**
 * Subscribes to the server's SSE stream. EventSource reconnects on its own; the server re-sends a snapshot.
 * If a reconnect lands on a server serving a different frontend build (after an auto-update), the page reloads.
 */
export function useDashboard() {
  const [state, setState] = useState<DashboardState>({ data: {}, errors: {} });
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const es = new EventSource('/api/stream');
    let build: string | null = null;
    es.onopen = () => setConnected(true);
    es.onerror = () => setConnected(false);
    es.onmessage = (msg) => {
      const event = JSON.parse(msg.data) as ServerEvent;
      if (event.type === 'hello') {
        if (build && build !== event.build && event.build !== 'dev') window.location.reload();
        build = event.build;
        return;
      }
      setState((prev) => {
        switch (event.type) {
          case 'snapshot':
            return event.state;
          case 'update': {
            const errors = { ...prev.errors };
            delete errors[event.id];
            return { data: { ...prev.data, [event.id]: event.data } as Partial<SourceData>, errors };
          }
          case 'error':
            return { ...prev, errors: { ...prev.errors, [event.id]: event.message } };
        }
      });
    };
    return () => es.close();
  }, []);

  return { state, connected };
}

/** Re-renders every `intervalMs` and returns the current epoch ms. */
export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}
