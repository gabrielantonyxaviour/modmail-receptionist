# E2E Test Plan

Hackathon: Reddit Mod Tools and Migrated Apps Hackathon
Idea: Modmail Receptionist
Readiness date: 2026-05-22 IST

E2E command:

```bash
npm run test:e2e
```

The Playwright config builds the app, starts `PORT=8791 npm run preview:local`, drives Chrome against `http://127.0.0.1:8791`, writes browser artifacts under `outputs/e2e/`, and keeps the Playwright report under `outputs/playwright-report/`.

| Flow | Preconditions | Test command/browser proof | Expected result | Status | Blocker |
|---|---|---|---|---|---|
| Primary happy path | Built local preview; fixture mode allowed and labeled | `npm run test:e2e`, test `primary browser flow works without unlabeled fixture claims`; screenshot `outputs/e2e/primary-flow-resolved.png` | Fixture mode visible, nav anchors work, fixture seeded, draft edited/saved, fixture response prepared, audit shows `ingested`, `draft-saved`, `reply-prepared`, resolved buttons disabled | passed | None for local fixture flow. |
| Auth flow | Devvit CLI installed; no profile guessing | `npm run test:e2e`, test `platform auth probe records Devvit CLI state without guessing an identity`; artifact `outputs/e2e/devvit-auth-probe.json` | Probe records `not-logged-in` and does not mutate auth | auth-blocked-classified | Needs assigned profile and `devvit login`. |
| Failure path | Local preview running | `npm run test:e2e`, test `failure path rejects invalid actions with explicit API errors` | Empty draft returns JSON 400; missing ticket resolve returns JSON 404 | passed | None. |
| Local integration proof | Local Hono preview uses fixture ModMail client by design | `npm run test:e2e`, test `local integration endpoints and fixture boundaries are smoke tested` | `/api/health`, `/internal/triggers/modmail`, `/internal/scheduler/sla-reminder`, and `/internal/menu/open-receptionist` return expected JSON; trigger response remains labeled `stateSource: fixture` | passed-local | Live Devvit trigger/Redis/scheduler/menu still blocked by platform auth. |
| Responsive visual QA | Local preview running | `npm run test:e2e`, test `responsive visual QA captures current UI at required breakpoints` | Fresh screenshots at 375/768/1440, fixture labels visible, no horizontal overflow | local-visual-qa-passed | Formal `/polish` still requires reachable M2 worker. |

Every visible primary action audit:
- `Queue`, `Context`, `Audit` nav links: same-page anchors verified by E2E.
- `Seed fixture`: resets local fixture state and labels data as fixture.
- Ticket row buttons: select real tickets from current state.
- `Response draft`: editable while open; readonly once resolved.
- `Save draft`: works for non-empty drafts; disabled with visible reason when empty/resolved.
- `Prepare fixture response`: prepares local fixture response only; disabled with visible reason when empty/resolved.
- `Send and resolve`: only appears for Devvit-source tickets; server calls `modmail.reply` before writing `reply-sent`; live use blocked until platform auth/playtest.

## Kimi Readiness Inventory Findings (2026-05-22)

- E2E suite: 5 tests passed (`tests/e2e/readiness.e2e.ts`).
- Artifacts present and sized:
  - `outputs/e2e/primary-flow-resolved.png` (539,399 bytes)
  - `outputs/e2e/visual-375.png` (263,270 bytes)
  - `outputs/e2e/visual-768.png` (379,892 bytes)
  - `outputs/e2e/visual-1440.png` (591,671 bytes)
  - `outputs/e2e/devvit-auth-probe.json` (361 bytes)
- Playwright config: `playwright.config.ts` uses `Desktop Chrome`, baseURL `http://127.0.0.1:8791`, webServer builds and runs `preview:local`.
- No `VITE_` env vars; no `localStorage` / `sessionStorage` usage.
- `E2E_PORT` env var defaults to `8791` in Playwright config.
- Responsive QA asserts `scrollWidth === clientWidth` at 375/768/1440; no horizontal overflow detected.
- Auth probe uses `execFileSync("npx", ["--no-install", "devvit", "whoami"])` with 90s timeout; correctly classified `not-logged-in` without mutating auth.
