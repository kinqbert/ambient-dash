import { useEffect, useState } from 'react';
import type { DashboardState, ServerEvent, SourceData } from '../../../shared/types';

/** Subscribes to the server's SSE stream. EventSource reconnects on its own; the server re-sends a snapshot. */
export function useDashboard() {
  const [state, setState] = useState<DashboardState>({ data: {}, errors: {} });
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const es = new EventSource('/api/stream');
    es.onopen = () => setConnected(true);
    es.onerror = () => setConnected(false);
    es.onmessage = (msg) => {
      const event = JSON.parse(msg.data) as ServerEvent;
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
