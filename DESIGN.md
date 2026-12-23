---
description: Svitlo shows Kyiv residents whether their building has electricity right now. The page is a warm paper "day" when the building has power and a near-black blacked-out "night" when it doesn't; one lamp yellow carries "power on" in both. The motif is a window you can see into (a room lit by a lamp, or dark with a candle), set in a 3D apartment tower in front of a drawn Kyiv skyline. Full-screen on desktop. Unbounded for the big answers, Onest for everything else.
colors:
  day:
    bg: "#f6f1e6"
    surface: "#fffcf5"
    sunk: "#efe8d9"
    ink: "#1c1a15"
    muted: "#6d665a"
    line: "#e4dccb"
    lamp: "#f5b400"        # power on, lit window
    lamp-ink: "#2b2000"
    dark: "#2c2e34"        # no power: pills and timeline
    room-off: "#2a2b30"    # a dark room behind the glass
    frame: "#3a342b"       # window frames
    wall: "#e8decb"        # tower concrete (side #cbbda3, roof #f3ecdf)
    nodata: "#d6cfc0"
    focus: "#9a6400"
    flicker: "#d2462f"     # short drop tick
  night:
    bg: "#08090b"
    surface: "#111215"
    sunk: "#16171b"
    ink: "#f2f0ea"
    muted: "#9b998f"
    line: "#23252a"
    lamp: "#ffc93d"
    dark: "#3d4048"
    room-off: "#0b0c0e"
    frame: "#2a2b30"
    wall: "#1b1c20"        # side #121316, roof #26272c
    nodata: "#6e6a5e"
    focus: "#ffc93d"
    flicker: "#ff7a5c"
typography:
  display: "Unbounded (variable, 560–640), letter-spacing −0.02 to −0.035em. Status words, headings, big numbers."
  text: "Onest (variable, 400–650), 16.5px / 1.55; tabular numbers only on times, durations and figures (addresses keep normal figures)."
  license: "Both SIL OFL, self-hosted woff2 (Cyrillic + Latin) in web/assets/fonts and admin/fonts with OFL.txt."
spacing:
  page: "full width; side gutter clamp(16px, 4.2vw, 72px) (admin max 68rem)"
  radius: "18px cards, 999px pills and buttons, 10px timeline bars"
---

# Svitlo design

## Theme rule

`<html data-power>` decides everything (see `docs/decisions/0008-day-night-theme.md`):

- **Day** when the building has power, no data or maintenance.
- **Night** only when there is no power.
- Building page follows its building; home follows the first starred address, otherwise day.
- `boot.js` restores the last seen theme before paint. The fade is 0.9 s, off with reduced motion.

## Components

- **Stage** (home): fills the first screen on desktop. Left: the headline (words rise in; the question mark is lamp yellow, drops in and swings), lede, search, spotlight or hint, on a soft patch of page colour. Right: the tower. Behind both, the skyline. Stacked under 900px.
- **Skyline** (`skyline.js`, canvas): three depth layers of Kyiv blocks with rooftop tanks and masts; sun by day, a thin moon and stars at night (moon only on wide screens). Windows switch every 0.7 s; layers shift with the pointer and the scroll; colours fade with the theme. Paused off screen; drawn once and still with reduced motion. Also a faded band behind the building page.
- **Tower** (CSS 3D): front, side and roof faces, `rotateX(-7deg) rotateY(-26deg)`, tilts up to ±8° towards the pointer, floats. Each building in the network is one window (a link); spare cells on the last floor are plain windows; ground floor with a door and a lamp. A caption names the hovered or focused window. Windows update in place, so their motion never restarts.
- **Window** (`lightWindow()`): frame, room, two curtains, sash, glass. Lit: warm lamp light fills the room, curtains glow and sway, light spills outside (more at night, `--glow`). Dark: a cold sky reflection on the glass. No data: frosted grey; maintenance: stripes. On a change while watching: flickers on (`.just-on`) or fades out (`.just-off`). Hover sweeps a reflection across the glass.
- **Big window** (building page hero): the same plus a hanging lamp with a beam, and a candle with a moving flame on the sill when the power is out.
- **Spotlight** (home): the first starred address, big. With nothing starred, a one-line hint explains the star and the night theme.
- **Rows** (home): "Мої адреси", then "Усі адреси"; buildings without power first. Address, status pill, "district · since … · duration", star. Two columns from 900px, three from 1440px. Rise in once.
- **Building page**: two columns from 1040px. Left (sticky): title, hero, Telegram button, facts. Right: timelines.
- **Facts**: three hairline-separated figures derived from the 7-day history only.
- **Timelines**: 24 h bar with ticks on Kyiv 00/06/12/18 h and a "now" mark; 7 rows by Kyiv day with a "без світла" column; the unfinished part of today is faint hatching. Scroll-driven draw-in.
- **Pill** status: shape + word + colour, never colour alone.
- **Buttons**: ink pills with a light sweep on hover, lift 2px, press to 0.95 with a spring; the star spins and pops.
- **Demo** (`?demo`): invented data that changes by itself (one building every 6–13 s, the visitor's buildings more often). A small ink note bottom-left says so. No link out of the demo; the real site's footer links to it. One dark building starred on the first visit.

## Motion

Signature: day ↔ night, with windows flickering on or fading out. Around it: the skyline's windows, the tower's tilt and float, swaying curtains, the candle, the swinging question mark, button and star feedback, rows and timelines drawing in. All of it stops under `prefers-reduced-motion` (the skyline is drawn once, still).

## Do

- Show the answer first: status word, then how long, then evidence.
- Keep numbers with units (`1 год 48 хв` with non-breaking spaces) and times in Kyiv time.
- Label sample data as sample on every page that shows it.

## Don't

- Emoji as status icons; blue in the night palette; glow anywhere but lit windows and the lamp yellow.
- Colour-only status.
- Inline styles or scripts (CSP is `'self'` only); build DOM with text nodes.
- A third font family.
