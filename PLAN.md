# ambient-dash — plan

An always-on dashboard for the spare Mac that also plays music. You glance at it from across the desk, and you never have to touch it.

## Goals

- Show the current song, upcoming meetings, the power outage status for queue 6.1, the weather and the time, all readable from a couple of metres away.
- Zero interaction. Playback is controlled with Mac keybinds, so the screen only displays.
- Runs entirely locally with no hosting and no accounts beyond what each data source needs.
- Survives sleep, Wi-Fi drops and restarts without anyone babysitting it.

## Non-goals

- No playback controls, no tasks widget, no multi-user support, no mobile layout.

## Architecture

```
┌──────────────────────────── spare Mac ────────────────────────────┐
│                                                                    │
│  Spotify.app ◄── osascript (1s)                                    │
│                      │                                             │
│  ICS feeds ◄──── fetch (60s) ──┐                                   │
│  Open-Meteo ◄── fetch (10m) ───┼──► Hub (state + dedupe) ──SSE──► Chrome --kiosk
│  LOE schedule API (60s) ───────┘          │                    (React UI, ticks
│                                           └── also serves web/dist   every 1s locally)
└────────────────────────────────────────────────────────────────────┘
```

- **The server** (`server/`, Node + tsx, no framework) polls each source on its own interval. It only pushes when a source's data actually changes, and it sends updates to the UI over Server-Sent Events. In production it also serves the built frontend, so the kiosk runs as one process on one port.
- **The frontend** (`web/`, Vite + React) holds no data-fetching logic. It receives state over SSE and does the time-based rendering itself: countdowns, interpolating the song's progress bar, and night dimming.
- **Sources** implement a single interface (`server/src/sources/types.ts`). A new widget takes one type in `shared/types.ts`, one source file and one React component.

## Data sources

| Widget | Source | Auth | Notes |
|---|---|---|---|
| Now playing | AppleScript → Spotify.app | None (one-time macOS automation prompt) | Polls every 1s. The UI interpolates progress between polls. `NOW_PLAYING_MOCK=1` fakes a track for dev off the Mac. |
| Meetings | Google Calendar "secret iCal address" | Secret URL | Supports multiple feeds (work + personal). Recurring events are expanded and all-day events skipped. |
| Weather | Open-Meteo | None | Current conditions + the next 8 hours. Lviv coordinates by default. |
| Power outages | Lvivoblenergo's schedule API (`api.loe.lviv.ua`, undocumented) | None | Today's and tomorrow's schedules, parsed per queue. Found via [go-off-lviv](https://github.com/petroprotsakh/go-off-lviv). LOE revises schedules during the day, so it polls every 60s. |
| Air-raid alerts | alerts.in.ua `/v1/alerts/active.json`, or the keyless `ubilling.net.ua/aerialalerts/` feed when there's no token | Personal token (`ALERTS_TOKEN`), optional | Polls every 30s (alerts.in.ua's soft limit is 8–10/min). Reduced to Lviv Oblast: clear, whole oblast, or partial (partial needs the token). |
| Clock | Browser | — | — |

## Phases

### Phase 0: Scaffold ✅
- [x] Monorepo (npm workspaces): `server`, `web`, `shared`
- [x] Source interface + hub with SSE streaming and a reconnect snapshot
- [x] All 5 widgets with a first-pass layout
- [x] Kiosk launch script (Chrome `--kiosk` + `caffeinate`)

### Phase 1: Make it real on the Mac
- [ ] `npm install`, `cp .env.example .env`, fill in the ICS URLs
- [ ] Run `npm run dev` on the Mac and allow the "control Spotify" automation prompt
- [ ] Check each widget against reality: does the song match, are the meeting times right (recurring events and time zones especially), does the outage window match the official schedule?
- [x] Outage source: read Lvivoblenergo's schedule API directly (replaced the ICS/manual providers)

### Phase 2: Design pass
- [ ] Tune the layout to the Mac's actual resolution (check `screen.width/height` in the kiosk)
- [x] Design system: monochrome dark tokens + Card/Stat/Badge primitives ([web/DESIGN.md](web/DESIGN.md))
- [x] Pick a typeface: Inter (bundled, works offline)
- [ ] Take an accent colour from the album art (draw it to a canvas and get the dominant colour) and use it for the progress bar and highlights
- [ ] Animate track changes (crossfade the art and title)
- [ ] Make the outage-soon and meeting-soon states hard to miss from across the room

### Phase 3: Always-on
- [ ] Add a `launchd` agent so the kiosk starts at login (`~/Library/LaunchAgents/dev.kinqbert.ambient-dash.plist`)
- [ ] macOS settings: auto-login, never sleep the display while on power, hide the Dock and menu bar
- [x] Self-healing: the frontend reloads itself when the server's build hash changes; the supervisor restarts a crashed server
- [x] Auto-deploy: `npm run prod` / `kiosk` pull from GitHub every 5 min, verify (typecheck, tests, build) and restart; failed commits are rolled back
- [ ] Show stale data: "updated 25 min ago" when a source has been failing for a while

### Phase 4: Nice to have
- [ ] Google Calendar OAuth source, if the work account blocks secret iCal links (common in Workspace orgs)
- [ ] An "up next" track from the Spotify queue (would need the Web API)
- [ ] A burn-in-safe idle mode: show only the clock when music is off and nothing is coming up for 2h+

## Risks and open questions

- ~~**Work calendar ICS may be disabled**~~: checked 2026-11-30, the work account's secret iCal link works.
- **LOE API is undocumented** and could change without notice. The parser fails loudly (the widget shows the error) instead of silently reporting "power on".
- **Time zones on recurring events:** node-ical 0.20's rrule expansion shifted TZID events by the machine's UTC offset and missed some overrides. Upgraded to 0.27 and switched to `expandRecurringEvent`, which was correct in synthetic tests (Kyiv/UTC/New York machine TZ, DST, EXDATE, moved and cancelled occurrences). Still verify in Phase 1 with a real Google feed.
- **AppleScript + Spotify:** this works today, but Spotify could change its scripting dictionary. The source is isolated, so swapping it for the Web API later means rewriting one file.
