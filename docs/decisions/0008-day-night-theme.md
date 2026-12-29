# ADR 0008: The website's theme follows the building's power, not the system setting

- **Status:** Accepted
- **Date:** 2026-12-19

## Context

The first website used the system light/dark setting. The redesign wanted the page itself to say the answer before any text is read: a light page when there is power, a dark one when there isn't. The site also had no way to show the full design while the pilot building has little history.

## Decision

- `<html data-power="on|off">` picks the palette. Day (warm paper) for power on, no data and maintenance; night (near-black with lamp yellow) only for "no power".
- A building page follows that building. The home page follows the first starred address ("Мої адреси"); with none starred it stays in day.
- `web/assets/boot.js` runs in `<head>` and applies the last status this browser saw for the page, so a building without power doesn't flash a light page first. It is a file, not inline script, so the CSP stays `script-src 'self'`.
- The switch is a 0.9 s colour fade (registered CSS custom properties) and the hero window's panes flick on one by one. Both are off under `prefers-reduced-motion`.
- The system light/dark setting is not used on the public site. The admin panel still follows it.
- `?demo` shows invented sample buildings and outages from `web/assets/demo.js`, not labelled on the page (the owner decided against the note; the demo is reached only through the footer link "Приклад із даними"). The data changes by itself (one building every 6–13 s, refreshed every 3 s) so both themes and the transitions show without clicking. The demo has no link to the real site; the real site's footer links to the demo. It never calls the API and keeps its own starred list. `worker/scripts/demo-seed.sql` fills the **local** database with similar data for the admin panel (`npm run db:seed:demo`, local only).

## Consequences

- No new requests, storage or third-party code: fonts are self-hosted (`web/assets/fonts/`, `admin/fonts/`, SIL OFL), and the free-plan budget is unchanged.
- Someone who prefers dark mode sees a light page while their building has power. That is the point of the design; revisit if residents ask for it.
- The demo data must never reach production D1: the seed script only runs with `--local`.
