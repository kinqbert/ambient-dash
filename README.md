# ambient-dash

A glanceable always-on dashboard for the spare Mac. It shows the current Spotify track, upcoming meetings, power outages (queue 6.1), the weather and the time. It runs locally and needs no hosting.

See [PLAN.md](./PLAN.md) for the architecture and roadmap.

## Setup

```bash
npm install
cp .env.example .env              # fill in CALENDAR_ICS_URLS etc.
```

**Calendar ICS URL:** in Google Calendar go to Settings → (your calendar) → Integrate calendar → *Secret address in iCal format*. For several calendars, separate the URLs with commas.

## Run

```bash
npm run dev     # server :4000 + Vite :5173 with hot reload → open http://localhost:5173
npm run prod    # production server that keeps itself up to date from GitHub (no browser)
npm run kiosk   # on the Mac: `prod` + Brave/Chrome full screen + keep the Mac awake
```

**Auto-update (`prod` / `kiosk`):** every 5 minutes the supervisor (`scripts/supervise.sh`) runs `git fetch`. If `origin/<branch>` moved forward, it fast-forwards, runs `npm ci` when the lockfile changed, then typecheck, tests and a build into `web/dist-next`. Only if all of that passes does it swap the build in and restart the server. The open kiosk page sees the new build id when it reconnects and reloads itself. A failing commit is rolled back and skipped until a newer one arrives. It never touches a checkout with local edits or local-only commits. It also restarts the server if it crashes.

- `UPDATE_INTERVAL=600 npm run kiosk` changes the check interval (seconds).
- `UPDATE_BRANCH=main` follows a different branch.
- The Mac needs to be able to `git fetch` without a prompt: an SSH key without a passphrase, or one held in the keychain.

The first run on the Mac shows a macOS prompt asking whether Terminal (or iTerm) can control Spotify. Allow it. If you dismissed it, go to System Settings → Privacy & Security → Automation.

Working on another machine? Set `NOW_PLAYING_MOCK=1` in `.env` to get a fake playing track.

To leave kiosk mode, press `⌘Q` in the browser. The browser is the first of Brave, Chrome, Chromium, Edge that is installed; set `KIOSK_BROWSER` (env or `.env`) to pick one.

## Adding a widget

1. Add its data type to `SourceData` in `shared/types.ts`
2. Create `server/src/sources/<name>.ts` that implements `Source<'<name>'>`, and register it in `server/src/index.ts`
3. Create `web/src/widgets/<Name>.tsx` and place it in `App.tsx`. Follow [web/DESIGN.md](web/DESIGN.md)

## Structure

```
shared/types.ts          types shared by server + web
server/src/
  index.ts               http server: /api/stream (SSE), /api/state, static web/dist
  hub.ts                 polls sources, dedupes, broadcasts
  config.ts              .env loading
  lib/ics.ts             ICS fetch + recurrence expansion
  lib/loe.ts             Lvivoblenergo schedule API fetch + parsing
  sources/               nowPlaying · calendar · weather · outages
web/src/
  App.tsx                layout + night dimming
  lib/hooks.ts           useDashboard (SSE), useNow
  widgets/               Clock · NowPlaying · Meetings · Outages · Weather
  settings.ts            locale, night hours, "soon" thresholds
  components/            Backdrop (blurred cover light) · Note (source errors)
  lib/artColor.ts        accent colour sampled from the album cover
  styles/                tokens.css · base.css · app.css
scripts/kiosk.sh         launches the whole thing full screen
```
