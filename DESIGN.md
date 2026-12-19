---
description: Svitlo shows Kyiv residents whether their building has electricity right now. The page is a warm paper "day" when the building has power and a deep blue "night" when it doesn't; one lamp yellow carries "power on" in both. The motif is a window with four panes, lit or dark. Unbounded for the big answers, Onest for everything else.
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
    dark: "#26304a"        # no power: pills and timeline
    pane-off: "#2c3650"    # dark window pane
    frame: "#2b2720"       # window frame, building wall
    nodata: "#d6cfc0"
    focus: "#9a6400"
    flicker: "#d2462f"     # short drop tick
  night:
    bg: "#0c1120"
    surface: "#141a2d"
    sunk: "#1b2238"
    ink: "#eef0f7"
    muted: "#9ba4bb"
    line: "#252d45"
    lamp: "#ffc93d"
    dark: "#3c4767"
    pane-off: "#121829"
    frame: "#262e45"
    nodata: "#5f6370"
    focus: "#ffc93d"
    flicker: "#ff7a5c"
typography:
  display: "Unbounded (variable, 560–640), letter-spacing −0.02 to −0.035em. Status words, headings, big numbers."
  text: "Onest (variable, 400–650), 16.5px / 1.55; tabular numbers only on times, durations and figures (addresses keep normal figures)."
  license: "Both SIL OFL, self-hosted woff2 (Cyrillic + Latin) in web/assets/fonts and admin/fonts with OFL.txt."
spacing:
  page: "max 52rem (admin 68rem), 20px side padding, 16px under 560px"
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

- **Window** (`lightWindow()` in `common.js`): frame + four panes. Lit panes are lamp yellow (top two lighter), dark panes navy with one moon-glint pane. When the status flips while watching, panes flick on one after another (`.hero.switched`).
- **Opening** (home): question, lede, search and the spotlight on the left; the building facade on the right (stacked under 900px).
- **Facade** (home): every building is one window in a wall with a roof line; a link labelled with address and status, and a caption naming the hovered or focused window. Starred buildings get a lamp-yellow outline.
- **Spotlight** (home): the first starred address, big. With nothing starred, a one-line hint explains the star and the night theme.
- **Rows** (home): "Мої адреси", then "Усі адреси"; buildings without power first. Address, status pill, "district · since … · duration", star. Two columns from 900px. No cards.
- **Hero** (building page): window + status word in Unbounded + "уже 1 год 48 хв" + live dot with when the sensor last reported.
- **Facts**: three hairline-separated figures derived from the 7-day history only (total off, number of outages, longest).
- **Timelines**: 24 h bar with ticks on Kyiv 00/06/12/18 h and a "now" mark; the unfinished part of today is faint hatching; 7 rows by Kyiv day. They draw in from the left with a scroll-driven animation (`animation-timeline: view()`), static where unsupported.
- **Pill** status: shape + word + colour (a filled block for on, an outlined block for off), never colour alone.
- **Buttons**: ink pills; hover lifts 1px, press scales to 0.96 with a spring; the star pops when toggled. `touch-action: manipulation`.
- **Demo bar**: slim ink pill fixed at the bottom saying the data is invented, a "Справжні дані" exit, and on building pages a power switch. On the first demo visit one building without power is starred, so the night theme shows at once.

## Motion

One signature moment: day ↔ night with the panes lighting up. Everything else is small (button press, star pop, row hover shift, timeline draw-in). All motion is disabled under `prefers-reduced-motion`.

## Do

- Show the answer first: status word, then how long, then evidence.
- Keep numbers with units (`1 год 48 хв` with non-breaking spaces) and times in Kyiv time.
- Label sample data as sample on every page that shows it.

## Don't

- Emoji as status icons, glow everywhere, gradients beyond the lit pane.
- Colour-only status.
- Inline styles or scripts (CSP is `'self'` only); build DOM with text nodes.
- A third font family.
