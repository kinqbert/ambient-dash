import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer, type ServerResponse } from 'node:http';
import { extname, join, normalize } from 'node:path';
import type { ServerEvent } from '../../shared/types';
import { config } from './config';
import { Hub } from './hub';
import { alertsSource } from './sources/alerts';
import { calendarSource } from './sources/calendar';
import { nowPlayingSource } from './sources/nowPlaying';
import { outagesSource } from './sources/outages';
import { weatherSource } from './sources/weather';

// Identifies the built frontend (index.html references content-hashed bundles). The page reloads itself when it changes,
// so a deploy that rebuilds the frontend reaches the kiosk without anyone touching it.
const indexHtml = join(config.webDist, 'index.html');
const BUILD = existsSync(indexHtml) ? createHash('sha1').update(readFileSync(indexHtml)).digest('hex').slice(0, 12) : 'dev';

const hub = new Hub([nowPlayingSource, calendarSource, weatherSource, outagesSource, alertsSource]);
hub.start();

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost');

  if (url.pathname === '/api/stream') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    });
    const send = (event: ServerEvent) => res.write(`data: ${JSON.stringify(event)}\n\n`);
    send({ type: 'hello', build: BUILD });
    send({ type: 'snapshot', state: hub.snapshot() });
    const unsubscribe = hub.subscribe(send);
    const ping = setInterval(() => res.write(': ping\n\n'), 15_000);
    req.on('close', () => {
      unsubscribe();
      clearInterval(ping);
    });
    return;
  }

  if (url.pathname === '/api/state') return json(res, hub.snapshot());
  if (url.pathname === '/api/health') return json(res, { ok: true, build: BUILD });

  return serveStatic(url.pathname, res);
});

function json(res: ServerResponse, body: unknown) {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
}

// In production the server also serves the built frontend, so the kiosk needs one process.
async function serveStatic(pathname: string, res: ServerResponse) {
  if (!existsSync(config.webDist)) {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Frontend not built. Run `npm run build`, or use `npm run dev` and open http://localhost:5173');
    return;
  }
  const safe = normalize(pathname).replace(/^(\.\.[/\\])+/, '');
  let file = join(config.webDist, safe);
  if (!file.startsWith(config.webDist) || !existsSync(file) || !statSync(file).isFile()) {
    file = join(config.webDist, 'index.html');
  }
  try {
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': MIME[extname(file)] ?? 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(500);
    res.end();
  }
}

server.listen(config.port, () => {
  console.log(`ambient-dash server on http://localhost:${config.port}`);
});

const shutdown = () => {
  hub.stop();
  server.close();
  process.exit(0);
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
