// Lvivoblenergo's public schedule API (undocumented; found via github.com/petroprotsakh/go-off-lviv).
// Each schedule is an HTML snippet like:
//   <p><b>Графік погодинних відключень на 30.11.2026</b></p>
//   <p><b>Інформація станом на 18:20 30.11.2026</b></p>
//   <p>Група 6.1. Електроенергії немає з 08:00 до 11:30, з 16:00 до 24:00.</p>
//   <p>Група 6.2. Електроенергія є.</p>

const API = 'https://api.loe.lviv.ua/api';
/** "Today" and "Tomorrow" menu items: ~5 KB each and not cached, unlike the full menu (~3.6 MB, cached 1h+). */
const ITEMS = [
  { id: 238, name: 'Today' },
  { id: 256, name: 'Tomorrow' },
] as const;
const TIME_ZONE = 'Europe/Kyiv';

interface MenuItem {
  name: string;
  rawHtml?: string | null;
}

export interface Interval {
  start: Date;
  end: Date;
}

export interface Schedule {
  /** "30.11.2026" */
  date: string;
  /** When LOE last updated it: "18:20 30.11.2026", if present. */
  asOf: string | null;
  html: string;
}

/** Fetches today's and tomorrow's schedules. Tomorrow's is empty until LOE publishes it (usually evenings). */
export async function fetchSchedules(): Promise<Schedule[]> {
  let items: MenuItem[];
  try {
    items = await Promise.all(ITEMS.map((i) => fetchItem(i.id, i.name)));
  } catch {
    items = await fetchFromMenu(); // item ids changed? Fall back to the full menu and find them by name.
  }
  return items.map((i) => parseHeader(i.rawHtml ?? '')).filter((s): s is Schedule => s !== null);
}

async function fetchItem(id: number, expectedName: string): Promise<MenuItem> {
  const item = (await getJson(`${API}/menu_items/${id}`)) as MenuItem;
  if (item?.name !== expectedName) throw new Error(`menu item ${id} is "${item?.name}", expected "${expectedName}"`);
  return item;
}

async function fetchFromMenu(): Promise<MenuItem[]> {
  const body = (await getJson(`${API}/menus?page=1&type=photo-grafic`)) as unknown;
  // The API returns either a plain array or Hydra JSON-LD ({ "hydra:member": [...] }).
  const menus = (Array.isArray(body) ? body : (body as { 'hydra:member'?: unknown[] })['hydra:member']) ?? [];
  const items = (menus as { menuItems?: MenuItem[] }[]).flatMap((m) => m.menuItems ?? []);
  const found = ITEMS.map((i) => items.find((it) => it.name === i.name));
  if (!found[0]) throw new Error('LOE API: no "Today" schedule found — the API format may have changed');
  return found.filter((i): i is MenuItem => !!i);
}

async function getJson(url: string): Promise<unknown> {
  const res = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(15_000) });
  if (!res.ok) throw new Error(`LOE API returned ${res.status}`);
  return res.json();
}

function toText(html: string): string {
  return html
    .replace(/<[^>]+>/g, '\n')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&');
}

function parseHeader(html: string): Schedule | null {
  const text = toText(html);
  const date = text.match(/відключень на (\d{2}\.\d{2}\.\d{4})/)?.[1];
  if (!date) {
    if (text.trim() === '') return null; // not published yet
    throw new Error('LOE schedule has no date — the format may have changed');
  }
  const asOf = text.match(/станом на (\d{2}:\d{2} \d{2}\.\d{2}\.\d{4})/)?.[1] ?? null;
  return { date, asOf, html };
}

/** Outage windows for one queue ("6.1") from one schedule, in absolute time. */
export function parseQueue(schedule: Schedule, queue: string): Interval[] {
  const text = toText(schedule.html);
  const line = text.split('\n').find((l) => l.trim().startsWith(`Група ${queue}.`));
  if (!line) throw new Error(`Queue ${queue} not found in the ${schedule.date} schedule`);
  if (/Електроенергія є/.test(line)) return [];

  const windows = [...line.matchAll(/з (\d{2}:\d{2}) до (\d{2}:\d{2})/g)];
  if (windows.length === 0) throw new Error(`Can't read queue ${queue}'s line: "${line.trim()}"`);

  return windows
    .map(([, from, to]) => ({ start: kyivTime(schedule.date, from!), end: kyivTime(schedule.date, to!) }))
    .filter((w) => w.end > w.start); // LOE once published "з 00:00 до 00:00" for every group; drop such glitches
}

/** "30.11.2026" + "16:00" (Kyiv wall time; "24:00" = next midnight) → Date, independent of the machine's TZ. */
export function kyivTime(date: string, hhmm: string): Date {
  const [d, m, y] = date.split('.').map(Number) as [number, number, number];
  const [h, min] = hhmm.split(':').map(Number) as [number, number];
  const wall = Date.UTC(y, m - 1, d, h, min); // Date.UTC rolls 24:00 over to the next day
  // Two passes so DST transitions resolve against the offset at the actual instant.
  let t = wall - tzOffset(wall);
  t = wall - tzOffset(t);
  return new Date(t);
}

const offsetFmt = new Intl.DateTimeFormat('en-US', {
  timeZone: TIME_ZONE,
  hourCycle: 'h23',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: 'numeric',
  minute: 'numeric',
});

/** Kyiv's UTC offset in ms at instant t. */
function tzOffset(t: number): number {
  const p = Object.fromEntries(offsetFmt.formatToParts(t).map((x) => [x.type, Number(x.value)]));
  return Date.UTC(p.year!, p.month! - 1, p.day!, p.hour!, p.minute!) - Math.floor(t / 60_000) * 60_000;
}
