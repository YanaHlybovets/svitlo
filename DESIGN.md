---
description: Svitlo shows Kyiv residents whether their building has electricity right now. The page is a warm paper "day" when the building has power and a near-black blacked-out "night" when it doesn't; one lamp yellow carries "power on" in both. The motif is a real pendant lamp hanging from the top of the screen, lit or dark with the building's power, and windows you can see into (a room lit by a lamp, or dark with a candle), over a drawn Kyiv skyline. The first screen always fits the window. Unbounded for the big answers, Onest for everything else.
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

- **First screen** (home, `.home-hero`): fits the window at any size (headline sized by width and height, `min(6.2vw, 8.6vh)`). Left column only: headline (words rise in; yellow question mark drops in and swings), lede, search, the answer right under the search (matching buildings, or "Такої адреси ще немає"), the starred building or a hint, and the main call to action "Хочу датчик у своєму будинку" (lamp-yellow button, opens the bot at the request step, `?start=req`). With no match the button pulses and becomes the answer. A low skyline band sits under the content, never behind it.
- **Pendant lamp** (`.pendant`, inline SVG + CSS): enamel dome, brass socket, braided cord from the top edge of the screen, Edison bulb with a filament. Lit (power on): warm glass, bright filament, halo and a soft cone of light; dark (power off): grey glass, cooling filament. Drops in on load with a bounce, settles like a pendulum, then sways slightly; a tap sets it swinging; flickers on when the power returns. Desktop: in the right column, beside the text. Under 900px: small, between the logo and the language button. Never over text.
- **Skyline** (`skyline.js`, canvas): three depth layers of Kyiv blocks with rooftop tanks and masts. Windows switch every 0.7 s; layers shift with the pointer and the scroll; colours fade with the theme. On the home page a low band under the first screen (`{ sky: false }`, no sun or moon); on the building page a faded band with the sun, or a thin moon and stars. Paused off screen; still with reduced motion.
- **Home sections** below the first screen: buildings with a sensor (count + list), how it works (three steps; a lamp-yellow signal travels between them), "Хочу датчик у своєму будинку" (what's needed, privacy, button, a lit window), questions (`details`, FAQPage JSON-LD). Header: logo, section links (from 1100px), a small "Хочу датчик" button (from 640px), language.
- **Window** (`lightWindow()`): frame, room, two curtains, sash, glass. Lit: warm lamp light fills the room, curtains glow and sway, light spills outside (more at night, `--glow`). Dark: a cold sky reflection on the glass. No data: frosted grey; maintenance: stripes. On a change while watching: flickers on (`.just-on`) or fades out (`.just-off`). Hover sweeps a reflection across the glass.
- **Big window** (building page hero): the same plus a hanging lamp with a beam, and a candle with a moving flame on the sill when the power is out.
- **Spotlight** (home): the first starred address, big. With nothing starred, a one-line hint explains the star and the night theme.
- **Rows** (home): "Мої адреси", then "Усі адреси"; buildings without power first. Address, status pill, "district · since … · duration", star. Two columns from 900px, three from 1440px. Rise in once.
- **Building page**: two columns from 1040px. Left (sticky): title, hero, Telegram button, facts. Right: timelines.
- **Facts**: three hairline-separated figures derived from the 7-day history only.
- **Timelines**: 24 h bar with ticks on Kyiv 00/06/12/18 h and a "now" mark; 7 rows by Kyiv day with a "без світла" column; the unfinished part of today is faint hatching. Scroll-driven draw-in.
- **Pill** status: shape + word + colour, never colour alone.
- **Buttons**: ink pills with a light sweep on hover, lift 2px, press to 0.95 with a spring; the star spins and pops.
- **Demo** (`?demo`): invented data that changes by itself (one building every 6–13 s, the visitor's buildings more often). No note on the page (the owner's choice) and no link out of the demo; the real site's footer links to it as "Приклад із даними". One dark building starred on the first visit.

## Motion

Signature: day ↔ night, with windows flickering on or fading out. Around it: the skyline's windows, the tower's tilt and float, swaying curtains, the candle, the swinging question mark, button and star feedback, rows and timelines drawing in. All of it stops under `prefers-reduced-motion` (the skyline is drawn once, still).

## Do

- Show the answer first: status word, then how long, then evidence.
- Keep numbers with units (`1 год 48 хв` with non-breaking spaces) and times in Kyiv time.
- Keep the answer and "Хочу датчик у своєму будинку" on the first screen, and the search answer right under the search.

## Don't

- Emoji as status icons; blue in the night palette; glow anywhere but lit windows and the lamp yellow.
- Colour-only status.
- Inline styles or scripts (CSP is `'self'` only; the JSON-LD data block is not a script); build DOM with text nodes.
- A third font family.
- Cover text with animation or decoration (lamp, light, skyline stay beside or under it).
