# Svitlo ⚡

Real-time electricity status for apartment buildings in Kyiv, with Telegram alerts within about a minute when power goes off or comes back.

> **Status:** live pilot. Pilot building: Revutskogo 54a.

| | Link |
|---|---|
| Website (real data) | https://svitlo.yanasworks.com |
| Demo (invented data that changes by itself) | https://svitlo.yanasworks.com/?demo |
| Admin panel (Cloudflare Access login) | https://svitlo-admin.yanasworks.com |
| Telegram bot | https://t.me/yhLightBot |

## How it works

Each building has **one sensor**: an ESP32 board with its own LTE connection and 18650 battery, powered by an ordinary USB charger in a wall socket. The sensor reports whether that charger has power every 60 s, and **at once** when it changes. Because the board runs on its own battery, it can report "grid off" instead of just going silent. Because it has its own mobile connection, it doesn't depend on the host's router or internet provider, which often lose power in a blackout too.

```mermaid
flowchart LR
  S[ESP32 sensor<br/>per building] -- signed HTTPS POST --> W[Cloudflare Worker<br/>/api/v1/report]
  W --> D[(D1 database)]
  C[Cron · every minute<br/>status logic] --> D
  C -- status changed --> Q[Queue<br/>40 chats / message]
  Q --> T[Telegram bot alerts]
  D --> A[GET /api/v1/buildings<br/>CDN-cached]
  A --> P[Static site<br/>Cloudflare Pages]
  U[Users] -- subscribe --> B[Bot webhook] --> D
```

- **Accurate:** a battery-backed sensor tells "power lost" apart from "internet lost".
- **Fast:** status pages are static and cached at the CDN, and alerts arrive within about 60 s.
- **Safe:** sensors only send signed outgoing messages, the public site is read-only, and admin sits behind Cloudflare Access.
- **Free to run:** everything fits Cloudflare's free plan (up to 10 buildings and a few thousand users).

## Repository layout

| Folder | What's inside |
|---|---|
| [`worker/`](worker/) | Cloudflare Worker: sensor API, cron status logic, queue fan-out, Telegram bot webhook |
| [`web/`](web/) | Static website (served by the Worker as static assets, PWA) |
| [`firmware/`](firmware/) | ESP32 sensor firmware |
| [`admin/`](admin/) | Admin panel UI (behind Cloudflare Access) |
| [`docs/`](docs/) | Architecture, decision records, runbook |

## Links

- Website: https://svitlo.yanasworks.com (for example, [Revutskoho 54a](https://svitlo.yanasworks.com/b/revutskogo-54a))
- Telegram bot: [@yhLightBot](https://t.me/yhLightBot)

## Roadmap

- [x] **Phase 0:** setup (domain, accounts, repo)
- [ ] **Phase 1:** sensor prototype
- [ ] **Phase 2:** backend core (Workers, D1, cron)
- [ ] **Phase 3:** notification fan-out (Queues)
- [ ] **Phase 4:** Telegram bot
- [ ] **Phase 5:** website
- [ ] **Phase 6:** admin panel
- [ ] **Phase 7:** pilot at Revutskogo 54a
- [ ] **Phase 8:** more buildings
- [ ] **Phase 9:** portfolio polish

## Security

Secrets (bot token, master key, sensor keys, SIM details) never go in this repository. See [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE) © 2026 Yana Hlybovets
