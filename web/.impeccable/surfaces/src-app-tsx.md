---
version: 1
slug: "src-app-tsx"
primary_target: "src/App.tsx"
related_targets: []
---

# Surface: the dashboard (web/src/App.tsx)

Scope: the single full-screen kiosk view. Mode: Operate-leaning Experience — glanceable tiles, music first. Audience/job/constraints live in PRODUCT.md (glance from 2 m, zero interaction, 24/7 in a lived-in room).

Owner pin (binding, replaces the Gallery Wall and its "no cards / blurred cover" pins): a reference image of a dark bento dashboard — flat square tiles, a squarish monospace face in caps, huge numerals with "/ denominator" suffixes, one slate-blue accent tile, one warm-grey tile, a ticker bar on top, a ring and small bar charts. Owner's words: "can we make something exactly like this? maybe a bit different colors, but styling IMO should be the same".

## Direction contract

THESIS: A terminal-quiet bento board: every fact gets its own flat tile, a caps label and one huge monospaced number with its denominator. Refuses blurred-art ambience and loose floating type.

OWN-WORLD: Near-black frame (#111113) on a charcoal room, tiles one step lighter (#1e1e21), square corners, 12px gutters, no borders or shadows. One accent tile family tinted from the current cover (muted, ~40% lightness; slate blue when there's no art) and one warm-grey tile (#adaba3) with dark text. Off-white ink (#efece3). Share Tech Mono for everything, JetBrains Mono as the Cyrillic fallback. Album art shown inside a tile, greyscale, like the reference portraits.

STORY: Glance: track and progress (wide tile + poster), time, power, next meeting, weather — each answers in one number.

FIRST VIEWPORT: 1440×900. Ticker bar: dots logo, date, city weather, feels-like, wind, power state; right: tiny cover + artist. Grid 4×2 (bento): R1 c1 time (accent) over weather-now; c2 power (tall); c3–4 now playing (title, artist, greyscale cover, play/pause chips). R2 c1 forecast (hour mini-tiles); c2 accent poster for the next meeting; c3 track time with bar; c4 ring; c3–4 under them a warm-grey date tile.

FORM: seed: none (pinned) — "can we make something exactly like this? maybe a bit different colors, but styling IMO should be the same". The colour difference: the accent family is sampled from the album cover instead of fixed slate. Signature motion: values change with a quick vertical flip (rise), the ring and bars ease to new values; burn-in wander and night veil retained.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
