# ADR 0009: Publish on every merge to main

- **Status:** Accepted
- **Date:** 2026-12-30

## Context

Svitlo was deployed by hand from the maintainer's Mac after each merge, so `main` and the live site could differ. HomeIQ already publishes itself on merge with Cloudflare Workers Builds.

## Decision

- Both Workers (`svitlo`, `svitlo-admin`) are connected to this repository in Cloudflare Workers Builds, root directory `worker`, production branch `main`, preview builds off.
- The checks (`npm run ci:check`) are the build command, so a failing check stops the deploy. GitHub Actions runs the same checks on every pull request, before the merge.
- Both deploy commands apply pending migrations first, so whichever build runs first is safe.
- The two Workers share one folder. Workers Builds publishes under the connected Worker's name even if the config says another, so a wrong command could put the public site's code on the admin Worker. Each deploy command names its config file and stops if the connected Worker is a different one.
- Secrets stay in the Workers and on the maintainer's Mac. They are never given to the build.

## Consequences

- A merge is a release: review and checks happen before it.
- A migration must work with the code that is already live, because it is applied a moment before the new code.
- Changing a secret is still done by hand (see the runbook).
