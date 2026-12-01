---
name: ambient-dash
description: A terminal-quiet bento board. Every fact gets its own flat square tile, a caps label and one huge monospaced number with its denominator.
colors:
  room: "#232325"
  frame: "#111113"
  tile: "#1e1e21"
  tile-sunk: "#29292d"
  stone: "#adaba3"
  stone-ink: "#18181a"
  accent-slate: "#506182"
  ink: "#efece3"
  ink-2: "#b9b6ad"
  ink-3: "#8c8a83"
  rule: "#37373b"
  bar: "#adaba3"
  soon: "#f2b45a"
  alert: "#f0705f"
  night-veil: "rgba(0, 0, 0, 0.55)"
typography:
  value:
    fontFamily: "Share Tech Mono, JetBrains Mono Variable, JetBrains Mono, ui-monospace, monospace"
    fontSize: "4.6rem"
    fontWeight: 400
    lineHeight: 0.95
    letterSpacing: "-0.02em"
    fontFeature: "tnum"
  title:
    fontFamily: "Share Tech Mono, JetBrains Mono Variable, JetBrains Mono, ui-monospace, monospace"
    fontSize: "2.6rem"
    fontWeight: 400
    lineHeight: 1.05
  poster:
    fontFamily: "Share Tech Mono, JetBrains Mono Variable, JetBrains Mono, ui-monospace, monospace"
    fontSize: "2.4rem"
    fontWeight: 400
    lineHeight: 1.08
  date:
    fontFamily: "Share Tech Mono, JetBrains Mono Variable, JetBrains Mono, ui-monospace, monospace"
    fontSize: "2rem"
    fontWeight: 400
    lineHeight: 1.05
  mini:
    fontFamily: "Share Tech Mono, JetBrains Mono Variable, JetBrains Mono, ui-monospace, monospace"
    fontSize: "1.5rem"
    fontWeight: 400
  body:
    fontFamily: "Share Tech Mono, JetBrains Mono Variable, JetBrains Mono, ui-monospace, monospace"
    fontSize: "1.35rem"
    fontWeight: 400
  small:
    fontFamily: "Share Tech Mono, JetBrains Mono Variable, JetBrains Mono, ui-monospace, monospace"
    fontSize: "0.95rem"
    fontWeight: 400
  label:
    fontFamily: "Share Tech Mono, JetBrains Mono Variable, JetBrains Mono, ui-monospace, monospace"
    fontSize: "0.8rem"
    fontWeight: 400
    letterSpacing: "0.08em"
rounded:
  none: "0"
  round: "50%"
spacing:
  space-1: "0.25rem"
  space-2: "0.5rem"
  space-3: "0.75rem"
  space-4: "1rem"
  gutter: "0.75rem"
  pad: "1.25rem"
components:
  tile:
    backgroundColor: "{colors.tile}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "{spacing.pad}"
  tile-accent:
    backgroundColor: "{colors.accent-slate}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "{spacing.pad}"
  tile-stone:
    backgroundColor: "{colors.stone}"
    textColor: "{colors.stone-ink}"
    rounded: "{rounded.none}"
    padding: "{spacing.pad}"
  tile-mini:
    backgroundColor: "{colors.tile-sunk}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "0.5rem 0.75rem"
  chip:
    textColor: "{colors.ink-3}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0.2rem 0.45rem"
  chip-on:
    backgroundColor: "{colors.tile-sunk}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0.2rem 0.45rem"
  bar-track:
    backgroundColor: "{colors.rule}"
    rounded: "{rounded.none}"
    height: "0.55rem"
  bar-fill:
    backgroundColor: "{colors.accent-slate}"
    rounded: "{rounded.none}"
    height: "0.55rem"
---

# Design System: ambient-dash

## Overview

**Creative North Star: "The Terminal-Quiet Bento Board"**

A dark slab hung on a slightly lighter charcoal room. On it, a 4-column bento grid of flat square tiles, each holding exactly one fact: a small caps label in the top-left corner, one huge monospaced number sitting on the tile's floor, and its "/ denominator" pushed to the bottom-right. Everything is one squarish monospace face in capitals. The board reads like a quiet instrument panel from two metres away and does nothing to ask for attention.

Colour is almost absent. The tiles are greys a single step apart; the only hue on the board is the accent family (the time tile, the meeting poster, the progress fills), which is sampled live from the current album cover and muted to a mid-dark tone, falling back to slate when nothing plays or the art is grey. One warm-grey stone tile with dark text gives the grid its counterweight. Amber and red appear only next to words that say why.

The world was pinned by the owner from a reference image of a dark bento dashboard, and it replaces the earlier blurred-cover "Gallery Wall" entirely. Album art lives inside a tile, in full colour, never as an ambient backdrop.

**Key Characteristics:**
- Flat square tiles, no radius, no border, no shadow; depth is only the step between room, frame, tile and sunk tile.
- One mono face, caps everywhere, tabular figures.
- One big number per tile with a "/ denominator".
- One hue family on the board, borrowed from the music.
- Zero interaction: no hover, focus or touch states exist anywhere.

## Colors

A near-monochrome stack of warm-neutral greys, with one borrowed hue and two status colours that never appear without words.

### Primary
- **Cover-Borrowed Accent** (runtime, `hsl(<cover hue> 24–36% 38%)`; fallback Reference Slate {colors.accent-slate}): the background of the accent tiles (local time, meeting poster), the fill of the track bar and the outage bars when power is simply scheduled off. Sampled from the album cover by saturation-weighted average, clamped to low saturation and 38% lightness so off-white ink always reads on it. Near-neutral covers keep the slate.

### Secondary
- **Warm Stone** ({colors.stone}): the one warm-grey tile (the date). Carries Stone Ink text. Also the base fill of the power hour-chart bars (the `bar` token, same value, separate role).

### Neutral
- **Charcoal Room** ({colors.room}): the page around the board. Lighter than the board so the board reads as a slab.
- **Board Black** ({colors.frame}): the board itself.
- **Tile Grey** ({colors.tile}): every ordinary tile.
- **Sunk Grey** ({colors.tile-sunk}): mini tiles inside a tile (forecast hours), the active chip, the empty cover.
- **Bone Ink** ({colors.ink}): values, titles, tile labels.
- **Ash Ink** ({colors.ink-2}): captions, sublabels, artist, footer rows, tile icons.
- **Dust Ink** ({colors.ink-3}): inactive chips, quiet idle titles, hour labels. Holds 4.5:1 on Tile Grey; do not use it on lighter fills.
- **Rule** ({colors.rule}): 1px dividers, bar tracks.
- **Stone Ink** ({colors.stone-ink}): text on Warm Stone only.
- **Night Veil** ({colors.night-veil}): full-screen dimming layer during night hours.

### Status
- **Soon Amber** ({colors.soon}): an outage or meeting is close.
- **Alert Red** ({colors.alert}): power is off now, server reconnecting.

### Named Rules
**The Borrowed Hue Rule.** The board owns no hue of its own. The accent is the album cover's colour, muted; anything that needs "the colour" uses `var(--accent)`, never a literal.

**The Status Speaks Rule.** Amber and red only ever colour a value or bar that sits beside a word naming the state (OFF SOON, OFF NOW, OFF AT 20:32, RECONNECTING). Colour alone never carries a status.

**The Two Tones Rule.** Besides ordinary tiles, only two tile tones exist: accent and stone. Do not add a third.

## Typography

**Display Font:** Share Tech Mono (with JetBrains Mono Variable as the Cyrillic fallback, then ui-monospace)
**Body Font:** the same
**Label/Mono Font:** the same

**Character:** One squarish technical monospace, caps throughout, weight 400 only. Hierarchy comes from size alone, from a 0.8rem tracked label to a 4.6rem value. Ukrainian content (meeting titles, outage data) falls through to JetBrains Mono, which is why it sits second in the stack.

### Hierarchy
- **Value** (400, 4.6rem, 0.95, −0.02em): the one big number per tile.
- **Title** (400, 2.6rem, 1.05, caps, up to 3 lines): the track title, the board's largest text block.
- **Poster** (400, 2.4rem, 1.08, caps, up to 4 lines): the next meeting's name.
- **Date** (400, 2rem, 1.05): weekday and date on the stone tile.
- **Mini** (400, 1.5rem): temperatures in forecast mini tiles.
- **Body** (400, 1.35rem): artist, meeting countdown.
- **Small** (400, 0.95rem): secondary text.
- **Label** (400, 0.8rem, 0.08em, caps): tile labels, units, denominators, chips, footer rows.

The root font size scales with the screen (`clamp(14px, 1.1vw, 22px)`), so every rem above scales with it. Figures are tabular everywhere.

### Named Rules
**The Denominator Rule.** A tile's big value is followed, on the same baseline at the far right, by a Label-size "/ something" that gives it scale: / MON, / FEELS −11°, / MIN TO OFF, / 4:03, / HIGH −6°.

**The Tucked Degree Rule.** Mono gives the degree sign a full cell. Any temperature rendered large goes through the `Num` helper, which wraps ° in `.deg` to pull it against the digits. Negative numbers use U+2212 (−), not a hyphen.

**The All-Caps Rule.** Board-authored text is uppercase. Content keeps its own words but is shown in caps through `text-transform`.

## Layout

The page is the Charcoal Room with the board inset by 2.5vh / 2vw. The board holds only the grid: no header or ticker, because everything a ticker would say already has a tile (the owner removed it for repeating the board). Gutters between tiles and around the grid are `{spacing.gutter}`; tiles pad by `{spacing.pad}`.

The grid is fixed: four equal columns and four rows (1fr 1fr 1.55fr 1fr), placed by named areas:

```
time  power  play  play
wx    power  play  play
fc    poster track alert
fc    poster date  date
```

Now playing (`play`) takes the largest area, per the music-first principle. There are no breakpoints and no mobile layout (a non-goal); the grid fills whatever kiosk screen it lands on and type scales with the root size.

Inside a tile, content stacks from the top label down, and the value row takes `margin-top: auto` so the number sits on the floor. Dividers are 1px Rule lines. Inner spacing uses only `space-1` to `space-4`.

### Adding a tile
1. Give it a named grid area and fit it into `grid-template-areas` in `app.css`; keep four columns and keep `play` the largest area.
2. Build it from `Tile` (area, caps `label`, optional `aside` chips or icon, `tone` of `accent` or `stone` only if it replaces an existing one, `error`) with one `Value` (value plus "/ unit"). Use `Bar` or `tile-sunk` mini tiles only when the fact needs them.
3. Use tokens only: no literal colours, sizes or durations in components. Pass the source's `error` so failure shows at the tile's foot.

## Elevation & Depth

Completely flat. There are no shadows, borders or blur anywhere. Depth is tonal layering only, in four steps: Charcoal Room → Board Black → Tile Grey → Sunk Grey. The night veil is a dimming layer, not elevation.

### Named Rules
**The Flat Slab Rule.** Tiles never lift, glow or carry a border. If something needs separating, it gets its own tile or a 1px Rule line.

## Shapes

Square corners everywhere (radius 0): tiles, mini tiles, chips, bars, the cover. The only circles are things that are circles by nature: the poster's pagination dots. The meeting poster carries thin line-art geometry (a quarter circle and three lines) in its top-right corner, stroked in ink at 0.55 opacity.

## Components

### Tile
The unit of the board. Flat, square, one fact.
- **Anatomy:** caps Label top-left (with optional chips or a lucide icon at Ash Ink on the right), content, one Value row on the floor, an optional failure Note at the foot.
- **Tones:** ordinary (Tile Grey), accent (Cover-Borrowed Accent, transitions 1.5s as the cover changes), stone (Warm Stone with Stone Ink).
- **Failure:** the last good data stays; a Soon Amber caps line with a warning icon appears at the foot.

### Connection
There is no header. When the server stream drops, the local-time tile shows an `OFFLINE` chip (alert red on Sunk Grey) in its top-right corner until it reconnects.

### Chips
Label-size caps text with no background; the active one sits on Sunk Grey in Bone Ink. Status chips (OFF SOON, OFF NOW) colour their text amber or red. Chips show state; they are not buttons.

### Hour Chart
Twelve two-hour bars for the next 24 hours, 6px apart, filled in the `bar` stone at 0.85 opacity. A bar's height is the share of that slot with power (minimum 14%). Slots touched by an outage take the accent (scheduled), amber (soon) or red (off now), and the first one is annotated above the bars ("OFF 20:32").

### Bar and air-raid tile
- **Bar:** 0.55rem Rule track with an accent fill that scales from the left (1s linear for track progress).
- **Air-raid tile** (area `alert`, label `AIR RAID · LVIV`): the standard tile anatomy, no ring. Clear reads `CLEAR  / NO ALERT` with a ruled footer `OBLAST · ALL CLEAR`. An oblast-wide alert shows the elapsed time in red (`0:42  / H ON ALERT`), an `ALERT` chip, and a footer `WHOLE OBLAST · SINCE 19:21`; a partial alert (some raions only, needs the alerts.in.ua token) is amber and names the first area. Errors use the tile's note.
- **Hour chart (power tile):** 12 full-height two-hour bars for the next 24h, grey for the share with power and the status colour stacked on top for the share without, so colour and height always agree; the first outage is annotated in caps (`OFF 20:32` / `ON 21:09`).

### Now Playing
Track title in Title size, artist in Body Ash Ink, the cover on the right as a true square inside the tile (sized from the body height, capped at 45% of the tile width), in full colour; paused darkens it to 55% brightness. PLAY / PAUSE chips show state. Idle states show a quiet Dust Ink title (NOTHING PLAYING, SPOTIFY IS CLOSED).

### Meeting Poster
An accent tile with the line art top-right, the meeting name in Poster size on the floor, a Body countdown (amber when soon), Label time lines and pagination dots for upcoming meetings.

### Forecast Mini Tiles
A 3×2 grid of Sunk Grey squares: hour in Ash Ink top-left, a lucide weather icon, Mini temperature, rain chance top-right when non-zero.

### Motion
- **Flip:** a changed value remounts and rises 0.35em into place while fading in (0.6s, `cubic-bezier(0.16, 1, 0.3, 1)`).
- **Settle:** hour bars ease to new values over 1.2s on the same curve.
- **Accent drift:** the registered `--accent` property transitions over 1.5s, so the whole accent family recolours together when the track changes.
- **Wander:** the board steps between whole-pixel offsets (at most 5px) over an hour, as a burn-in guard.
- **Night veil:** fades in over 3s during night hours.
- **Reduced motion:** wander stops and flips become plain fades.

## Do's and Don'ts

### Do:
- **Do** put every new fact in its own flat square tile with a caps label and one big value with a "/ denominator".
- **Do** use `var(--accent)` for anything that needs colour, so it follows the album cover.
- **Do** pair Soon Amber and Alert Red with words that name the state.
- **Do** keep the last good data on screen and show the failure as a Note at the tile's foot.
- **Do** route large temperatures through `Num` so the degree sign tucks in, and write minus as U+2212.
- **Do** keep every animation slow and calm, with a reduced-motion fallback.

### Don't:
- **Don't** add border radius, borders, shadows or blur to tiles.
- **Don't** put album art behind the board as a blurred backdrop; art lives inside a tile as a square, in full colour.
- **Don't** add a third tile tone or a fixed brand hue.
- **Don't** use a second typeface or a bold weight; hierarchy comes from size.
- **Don't** hard-code a colour, size or duration in a component; use tokens.css.
- **Don't** add hover, focus or interactive states; nothing on the board is touched.
