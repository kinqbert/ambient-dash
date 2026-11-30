# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

One person: the owner, a developer in Lviv. The dashboard runs on a spare Mac that sits in the room and stays on 24/7, through work hours, evenings and nights. They read it at a glance from a couple of metres away, often while doing something else, and never touch it.

## Product Purpose

An always-on ambient display. It answers four questions without any interaction:

- What's playing?
- What's my next meeting?
- Is the power about to go off (queue 6.1)?
- What's the weather and the time?

It succeeds when one glance from across the room gives the answer, and when it keeps running for weeks through sleep, Wi-Fi drops and restarts without anyone looking after it.

**Priority, confirmed:** *now playing* is the hero. The Mac doubles as the music machine, so this is first a music display, with meetings, outages and weather as supporting information.

## Positioning

- **Runs entirely locally.** No hosting, and no accounts beyond what each data source needs.
- **Reads the sources directly:**
  - Spotify.app over AppleScript
  - Google Calendar secret iCal feeds
  - Open-Meteo for weather
  - Lvivoblenergo's own schedule API, parsed for one queue
- **Picks up outage-schedule revisions within a minute.** Lvivoblenergo changes schedules during the day, and generic outage apps miss this.

## Operating Context

- **Display:** Chrome in `--kiosk` mode on the spare Mac. The cursor is hidden and the Mac is kept awake with `caffeinate`.
- **Playback:** controlled with Mac keyboard shortcuts, never through the screen.
- **On all day and night:** night hours are dimmed (23:00–07:00 by default).
- **Location and time zone:** Lviv, Europe/Kyiv. Outage times are always local Kyiv wall time.
- **Development** happens on a Linux PC, with a fake now-playing track (`NOW_PLAYING_MOCK=1`).

## Capabilities and Constraints

- **Zero interaction.** No controls, hover states, focus flows or touch targets.
- **Non-goals:**
  - playback controls
  - a tasks widget
  - multi-user support
  - a mobile layout
- **Widgets:**
  - Clock
  - Now playing: title, artist, album art, interpolated progress
  - Up next: meetings from one or more ICS feeds, recurring events expanded, all-day events skipped
  - Power: queue 6.1 outage windows for today and tomorrow
  - Weather: current conditions plus the next 8 hours
- **UI language:** English, `en-GB` locale. Content stays in whatever language it arrives in: meeting titles can be Ukrainian, and Lvivoblenergo's data is Ukrainian.
- **Failure must be visible.** When a source fails, its last data stays on screen with the error, so a broken source never looks like good news.
- **Undecided:** the Mac's exact screen resolution. It gets measured in the kiosk during Phase 1.

## Brand Commitments

- **Name:** ambient-dash. It has no logo or brand voice.
- **Visual world (pinned by the owner):** a dark bento board taken from the owner's reference image: flat square tiles, a squarish monospace in caps, huge numerals with "/ denominator" suffixes, a ticker bar, an accent tile and a warm-grey tile. Recorded in [DESIGN.md](DESIGN.md).
- **Colour (owner's choice):** the accent tiles take a muted tone sampled from the current album cover; slate blue when nothing plays.

## Evidence on Hand

All content is live personal data: the owner's calendars, their Spotify playback, the Lvivoblenergo schedule and Open-Meteo. There are no testimonials, users or metrics, and none should be invented.

## Product Principles

1. **Music first.** The track is the largest and most present thing on screen. Everything else supports it.
2. **One glance, one answer.** Each widget leads with the single fact that matters, readable from across the room.
3. **Hands off, always.** Nothing on screen asks to be touched, clicked or configured.
4. **Honest over reassuring.** Stale or failed data is labelled as such and is never shown as "all clear".
5. **A good roommate.** It's on 24/7 in a lived-in room, so it stays calm, dims at night and avoids burn-in.

## Accessibility & Inclusion

- Readable from about 2 m: large type and high contrast for the key values.
- Comfortable in a dark room at night, without glare.
- Safe for OLED or LCD burn-in when content stays static for a long time.
