# Kimi Readiness Inventory — Modmail Receptionist

Date: 2026-05-22T07:34+05:30  
Agent: Kimi (grunt verification; not final architectural authority)  
Workspace: `/Users/gabrielantonyxaviour/Documents/hackathons/reddit-mod-tools-and-migrated-apps-hackathon/execution/2026-05-21T00-46-19Z-modmail-receptionist`

---

## 1. Source Files Inventory

| File | Lines | Type | Purpose |
|---|---|---|---|
| `src/client/App.tsx` | 333 | React component | Root UI: nav, hero, ticket list, detail panel, draft, actions, audit |
| `src/client/TicketList.tsx` | 58 | React component | Ticket rail with selectable rows, SLA badges, source-aware eyebrow |
| `src/client/Pipeline.tsx` | 28 | React component | Static visual pipeline (Modmail → Label → Context → Reply) |
| `src/client/main.tsx` | 10 | React entry | StrictMode root render |
| `src/client/styles.css` | 4 | CSS entry | Imports Inter font + base/hero/ops |
| `src/client/styles/base.css` | — | CSS | (not individually scanned; imported) |
| `src/client/styles/hero.css` | — | CSS | (not individually scanned; imported) |
| `src/client/styles/ops.css` | 214 | CSS | Grid layout, ticket rail, detail panel, responsive breakpoints |
| `src/server/app.ts` | 153 | Hono app | API routes, internal endpoints, validation, error handling |
| `src/server/devvit.ts` | 86 | Devvit adapter | Dynamic imports of `@devvit/web/server` and `@devvit/redis`; live ModMail/Redis/scheduler clients |
| `src/server/local.ts` | 28 | Local server | Hono node server using `MemoryReceptionStore` + `FixtureModmailClient` + fixture scheduler |
| `src/server/modmail.ts` | 85 | ModMail mapper | `FixtureModmailClient`, `packetFromModmailResponse`, `priorContextFromModmailResponse` |
| `src/server/store.ts` | 122 | Store | `ReceptionStore` interface, `MemoryReceptionStore`, `RedisReceptionStore`, `TicketNotFoundError` |
| `src/shared/types.ts` | 93 | Types | Domain types: `TicketStatus`, `SourceMode`, `ReceptionState`, `ReceptionTicket`, etc. |
| `src/shared/triage.ts` | 157 | Triage logic | `chooseLabel`, `createTicketFromPacket`, `saveDraft`, `resolveTicket`, `createFixtureState` |
| `src/shared/fixtures.ts` | 86 | Fixtures | `defaultLabels`, `defaultTemplates`, `fixtureConversation`, `fixturePriorContext` |
| `tests/api.test.ts` | 137 | Vitest | 5 API test cases: fixture state, prepare without send, trigger ingestion, empty devvit store, failed reply safety |
| `tests/triage.test.ts` | 36 | Vitest | 3 triage tests: label matching, fixture state, draft/resolution audit |
| `tests/e2e/readiness.e2e.ts` | 198 | Playwright | 5 E2E tests: primary flow, failure path, integration smoke, responsive visual QA, auth probe |
| `playwright.config.ts` | 35 | Playwright config | Desktop Chrome, local webserver on PORT=8791, HTML reporter |
| `devvit.json` | 44 | Devvit manifest | App config: permissions, triggers, scheduler, menu, entrypoints |
| `vite.config.ts` | 19 | Vite config | React plugin, dev proxy to :8787 |
| `tsconfig.json` | 20 | TS config | Client + tests |
| `tsconfig.server.json` | 13 | TS config | Server build emits CommonJS to `dist/` |
| `package.json` | 32 | NPM manifest | 9 scripts, 7 deps, 7 devDeps |

---

## 2. No-Dummy-Action Audit

Rule: every visible action is `working`, `disabled-with-reason`, `removed-needed`, or `blocker`.

### Navigation

| Element | Type | File:line | Status | Reason / evidence |
|---|---|---|---|---|
| `Queue` anchor | `<a href="#queue">` | `App.tsx:166` | working | Same-page anchor; E2E verifies URL changes to `/#queue` |
| `Context` anchor | `<a href="#context">` | `App.tsx:167` | working | Same-page anchor; E2E verifies URL changes to `/#context` |
| `Audit` anchor | `<a href="#audit">` | `App.tsx:168` | working | Same-page anchor; E2E verifies URL changes to `/#audit` |

### Primary Actions

| Element | Type | File:line | Status | Reason / evidence |
|---|---|---|---|---|
| `Seed fixture` button | `<button onClick={seedFixture}>` | `App.tsx:170-178` | working | Calls `POST /api/demo/seed`; resets fixture state; E2E asserts success message visible |
| `Save draft` button | `<button onClick={saveDraft}>` | `App.tsx:268-277` | disabled-with-reason | Disabled when `busy \|\| isResolved \|\| !draft.trim()`; `title` and `.action-hint` explain why |
| `Prepare fixture response` button | `<button onClick={resolveActive}>` | `App.tsx:279-297` | disabled-with-reason | Same disable logic; label changes to `Resolved` after resolution; for fixture source shows `Prepare fixture response` |
| `Send and resolve` button | `<button onClick={resolveActive}>` | `App.tsx:279-297` | blocker | Only appears when `packet.source === 'devvit'`; live send requires Devvit playtest and moderator approval; not proven live |

### Ticket Selection

| Element | Type | File:line | Status | Reason / evidence |
|---|---|---|---|---|
| Ticket row buttons | `<button onClick={() => onSelect(ticket.id)}>` | `TicketList.tsx:30-53` | working | Selects real ticket from current state; highlights selected row |

### Form / Input

| Element | Type | File:line | Status | Reason / evidence |
|---|---|---|---|---|
| Response draft textarea | `<textarea onChange={...} readOnly={isResolved}>` | `App.tsx:259-264` | working / disabled-with-reason | Editable while open; `readOnly` when resolved; E2E verifies `readOnly` JS property |

### Disabled-State Reasons (visible copy)

| Condition | Visible hint | File:line |
|---|---|---|
| Resolved ticket | `"Resolved tickets are locked to preserve the audit trail."` | `App.tsx:154` |
| Empty draft | `"Enter response text before saving or preparing a response."` | `App.tsx:159` |
| Fixture mode with draft | `"Fixture mode prepares the response locally and never claims a Reddit send."` | `App.tsx:158` |
| Devvit mode with draft | `"Moderator approval will send through Devvit only for live Devvit tickets."` | `App.tsx:157` |

### Placeholder / Mock / Simulation Labels

| Label | Location | Status | Evidence |
|---|---|---|---|
| `Fixture mode` | Hero status pill, queue eyebrow, source badge, system message | working / visible | `App.tsx:185`, `TicketList.tsx:22`, `App.tsx:217`, `App.tsx:59` |
| `Fixture queue` | Queue rail header when `source === 'fixture'` | working / visible | `TicketList.tsx:22` |
| `Devvit queue` | Queue rail header when `source === 'devvit'` | working / visible | `TicketList.tsx:22` |
| `fixture` | Source badge on active ticket | working / visible | `App.tsx:217` |
| `reply-prepared` | Audit action for fixture resolution | working / visible | `triage.ts:144`; E2E asserts visible |
| `reply-sent` | Audit action for live Devvit send | blocker | Only written after successful `deps.modmail.reply`; not proven live |

### Removed / Not Found

| Item | Status | Evidence |
|---|---|---|
| Dummy login button | removed | No wallet/email/password login UI in any source file |
| `Live queue` copy | removed | E2E asserts count is 0 (`readiness.e2e.ts:20`) |
| `Devvit connected` copy | removed | E2E asserts count is 0 (`readiness.e2e.ts:19`) |
| Fake `reply-sent` on fixture | removed | Fixture path writes `reply-prepared` only |
| Unlabeled fixture data | removed | All fixture paths carry explicit `source: 'fixture'` |

---

## 3. Auth-Readiness Audit

Auth category: `platform-auth` (no wallet auth, no standalone email/password).

| Actor / role | Required auth | Current implementation | Real credential | Test evidence | Status | Exact gap |
|---|---|---|---|---|---|---|
| Local demo moderator | None; fixture-only | `PORT=8791 npm run preview:local` with `MemoryReceptionStore` + `FixtureModmailClient` | None | `npm test` passed; `npm run test:e2e` passed; screenshots exist | local-proven | None for local testing |
| Reddit moderator / Devvit operator | Devvit CLI login + moderator-scoped Reddit permissions | `devvit.json` declares `reddit.scope: "moderator"`; `src/server/devvit.ts` imports `@devvit/web/server` and `@devvit/redis`; menu item `forUserType: "moderator"` | Unassigned | `npx devvit --version` = `@devvit/cli/0.12.24`; `npx devvit whoami` = `Not currently logged in`; `outputs/e2e/devvit-auth-probe.json` records `status: "not-logged-in"` | auth-blocked | Primary submitter, repo owner, Reddit username unassigned in `TEAM.md`; CLI not logged in |
| Devpost/submission owner | Submission portal account matching assigned persona | `SUBMISSION_PORTAL_PLAN.md` exists; no portal mutation performed | Unassigned | Registry read only; no draft edit or final submit | blocked | No profile assignment; no Gabriel approval for legal/final actions |

### Auth References in Code

| Reference | File:line | Nature |
|---|---|---|
| `actor: "local-moderator"` | `App.tsx:103`, `App.tsx:125` | Hard-coded local actor string for draft/resolve requests |
| `actor = isNonEmpty(body.actor) ? body.actor : 'moderator'` | `app.ts:89`, `app.ts:101` | Server fallback actor if request body omits it |
| `forUserType: "moderator"` | `devvit.json:38` | Devvit manifest declares menu action for moderators only |
| `reddit.scope: "moderator"` | `devvit.json:20` | Devvit manifest declares moderator-scoped Reddit API permission |
| `devvit login` | CLI probe output | Required but not executed; identity unassigned |

### No Wallet Auth

- No `window.ethereum`, `ethers`, `wagmi`, `viem`, `solana`, or wallet connector imports found.
- No `localStorage` / `sessionStorage` usage found.
- No auth token storage mechanism found.

---

## 4. Integration-Readiness Audit

| Dependency / service | Real access path | Env / credential | Proof command or browser proof | Fixture policy | Status | Blocker |
|---|---|---|---|---|---|---|
| Local Hono API + preview | `PORT=8791 npm run preview:local` | `PORT` env only | `GET /api/health` → `ok`; all smoke endpoints passed | Uses `MemoryReceptionStore` + `FixtureModmailClient` | local-proven | None |
| Devvit Web manifest | `devvit.json` | Devvit account for upload only | `npm run build` emitted `dist/client/index.html` + `dist/server/devvit.js`; `node -e JSON.parse(devvit.json)` passed | No fixture needed | implemented-not-uploaded | `devvit whoami` not logged in; submitter unassigned |
| `onModMail` trigger | `POST /internal/triggers/modmail` | Devvit upload/install/playtest | Devvit docs cache confirms `onModMail`; API test ingests fake packet; local smoke returns `stateSource: fixture` | Local trigger is fixture-only | code-path-proven | No Devvit login, app listing, or test subreddit |
| Reddit ModMail read | `reddit.modMail.getConversation` | Moderator-scoped permission + test subreddit | Devvit docs `ModMailService.md`; build passes; fake-client API test covers mapping | Fixture client returns seeded packet | implemented-unproven-live | Requires Devvit playtest with real modmail conversation |
| Reddit ModMail user history | `reddit.modMail.getUserConversations` | Same as read | Mapper in `src/server/modmail.ts`; fake-client test covers prior context | Fixture prior context is static | implemented-unproven-live | Requires live ModMail API response |
| Reddit ModMail reply | `reddit.modMail.reply` | Same as read/write | Hardening test verifies failed reply does not create `reply-sent` audit | Fixture mode returns `fixture:prepared:<id>` | guarded-code-path-proven | Real reply blocked until Devvit playtest |
| Devvit Redis persistence | `@devvit/redis` | Devvit installation Redis | `node` import check confirmed `@devvit/redis.redis`; build passes | Local preview uses memory store | implemented-unproven-live | Real Redis requires uploaded/playtested app |
| Devvit scheduler | `scheduler.runJob` | Devvit scheduler in playtest/install | API test confirms scheduling call; local scheduler endpoint smoke returns ok | Local scheduler returns `fixture-sla:<ticketId>` | code-path-proven | Real job execution requires Devvit playtest |
| Devvit moderator menu | `devvit.json` menu item | Devvit upload/playtest under moderator account | Local `POST /internal/menu/open-receptionist` returned `showToast` | No fixture data; endpoint response only | endpoint-proven-live-blocked | Actual Reddit menu surface requires playtest |
| Devvit CLI account | `npx devvit whoami` / `npx devvit login` | Assigned Reddit/devvit profile | `npx devvit whoami` returned `Not currently logged in` | N/A | blocked | No assigned profile; do not log in under guessed identity |
| Playwright E2E harness | Local Chrome + Hono preview | None | `npm run test:e2e` passed 5 tests; screenshots in `outputs/e2e/` | Fixture data visible and asserted; live Devvit calls not mocked as live proof | local-proven | Live E2E blocked by platform auth |
| Public GitHub repo | Persona-owned profile | Assigned repo owner/profile | No repo created; `TEAM.md` unassigned | N/A | blocked | Choosing profile would be guessing |
| Devpost portal | `https://mod-tools-migration.devpost.com/` | Assigned submitter profile + Gabriel approval | No portal mutation performed | N/A | blocked | No profile assignment/approval |
| Formal `/polish` | M2 worker Chrome | SSH/Tailscale to M2 worker | `browser status` found no Chrome; `browser start` SSH timeout to `100.115.214.82:22` | Local visual QA fallback is labeled separately | formal-polish-blocked-by-m2 | M2 worker unreachable |
| Local visual QA fallback | Local Playwright/Chrome against `http://127.0.0.1:8791` | None | Fresh screenshots at 375/768/1440; no horizontal overflow; click/input flow passed | Fixture mode visible in all captures | local-visual-qa-passed | Not a formal `/polish` pass |

---

## 5. Environment Variables

| Var | Used in | Default | Purpose |
|---|---|---|---|
| `PORT` | `src/server/local.ts:24` | `8787` | Local Hono preview server port |
| `E2E_PORT` | `playwright.config.ts:3` | `8791` | Playwright baseURL port |
| `CI` | `playwright.config.ts:26` | — | If set, `reuseExistingServer: false` |
| `PLAYWRIGHT_CLI_REMOTE` | M2 polish probe (external) | — | Not used in product code; external to M2 worker |

No `.env` file exists in the workspace. No `VITE_` prefixed env vars used.

---

## 6. Test Scripts & Evidence

| Command | Purpose | Last run result | Evidence file |
|---|---|---|---|
| `npm test` | Vitest unit/API tests | 2 files, 8 tests passed | Terminal output |
| `npm run typecheck` | TypeScript no-emit check | Passed | Terminal output |
| `npm run build` | Vite client + tsc server build | Passed; emitted `dist/client/*` + `dist/server/devvit.js` | `dist/` directory listing |
| `npm audit --omit=dev` | Production dependency audit | `found 0 vulnerabilities` | Terminal output |
| `npm audit` | Full dependency audit | `found 0 vulnerabilities` | Terminal output |
| `npm run test:e2e` | Playwright E2E suite | 5 tests passed | `outputs/e2e/*`, `outputs/playwright-report/` |
| `npx devvit --version` | CLI availability check | `@devvit/cli/0.12.24 darwin-arm64 node-v25.9.0` | Terminal output |
| `npx devvit whoami` | CLI auth probe | `Not currently logged in` | `outputs/e2e/devvit-auth-probe.json` |
| `node -e JSON.parse(devvit.json)` | Manifest validity | Passed | Terminal output |
| `git diff --check` | Whitespace hygiene | Passed | Terminal output |

### E2E Artifacts Present

| File | Size | Description |
|---|---|---|
| `outputs/e2e/primary-flow-resolved.png` | 539,399 bytes | Full-page primary flow after resolution |
| `outputs/e2e/visual-375.png` | 263,270 bytes | Responsive screenshot at 375px |
| `outputs/e2e/visual-768.png` | 379,892 bytes | Responsive screenshot at 768px |
| `outputs/e2e/visual-1440.png` | 591,671 bytes | Responsive screenshot at 1440px |
| `outputs/e2e/devvit-auth-probe.json` | 361 bytes | CLI auth probe result |

---

## 7. Fixtures / Mocks / Simulations

| Name | File | Type | Label policy |
|---|---|---|---|
| `fixtureConversation` | `src/shared/fixtures.ts:60-71` | Static conversation packet | `source: 'fixture'` |
| `fixturePriorContext` | `src/shared/fixtures.ts:73-86` | Static prior context | Used only in fixture/demo path |
| `defaultLabels` | `src/shared/fixtures.ts:3-28` | Hard-coded moderator labels | Visible in UI; match terms are moderator-owned |
| `defaultTemplates` | `src/shared/fixtures.ts:30-58` | Hard-coded response templates | Visible in UI; `requiresEdit` flag shown |
| `FixtureModmailClient` | `src/server/modmail.ts:14-29` | Class implementing `ModmailClient` | Returns `source: 'fixture'` packet; `reply` returns `fixture:prepared:<id>` |
| `MemoryReceptionStore` | `src/server/store.ts:29-80` | In-memory store | Default initial state is `createFixtureState()`; `reset('devvit')` produces empty open/resolved arrays |
| `RedisReceptionStore` | `src/server/store.ts:87-122` | Redis-backed store | Wraps `MemoryReceptionStore` for ops; not proven live |
| Fake `ModmailClient` in tests | `tests/api.test.ts:23-44` | Test double | Returns `devvit` source packet for trigger test; simulates reply failure for safety test |
| Fixture scheduler in local server | `src/server/local.ts:10-17` | Test double | `scheduleSla` returns `fixture-sla:<ticketId>`; `cancelSla` no-op |

---

## 8. Build / Dependency Audit

| Check | Result |
|---|---|
| `npm test` | 2 files / 8 tests passed |
| `npm run typecheck` | Passed |
| `npm run build` | Passed; `dist/client/index.html` + assets; `dist/server/devvit.js` |
| `npm audit --omit=dev` | 0 vulnerabilities |
| `npm audit` | 0 vulnerabilities |
| `devvit.json` parse | Valid JSON |
| `git diff --check` | Passed |
| Devvit CLI version | `@devvit/cli/0.12.24` |

Dependencies (production):
- `@devvit/redis@0.12.24`
- `@devvit/web@0.12.24`
- `@hono/node-server@^1.19.6`
- `@vitejs/plugin-react@^5.1.1`
- `hono@^4.10.7`
- `lucide-react@^0.561.0`
- `react@^19.2.3`
- `react-dom@^19.2.3`

DevDependencies:
- `@playwright/test@^1.60.0`
- `@types/node@^25.0.0`
- `@types/react@^19.2.8`
- `@types/react-dom@^19.2.3`
- `tsx@^4.21.0`
- `typescript@^5.9.3`
- `vite@^7.2.7`
- `vitest@^4.0.16`

Override: `protobufjs@7.5.9` (addresses transitive advisory).

---

## 9. Exact Blockers (Readiness Gate)

| # | Blocker | Impact | Unblock condition |
|---|---|---|---|
| 1 | No assigned submitter/profile/Reddit username in `TEAM.md` | Cannot run `devvit login`, upload, playtest, or portal actions | Gabriel assigns profile |
| 2 | Devvit CLI not logged in | Live Devvit integrations (ModMail, Redis, scheduler, menu) cannot be proven | Run `npx devvit login` under assigned profile |
| 3 | No test subreddit / app listing | Real `onModMail` trigger, menu surface, and ModMail API unproven | Upload + install/playtest on moderator-owned subreddit |
| 4 | Public repo owner unassigned | Cannot create/push repo under a persona | Gabriel assigns repo owner |
| 5 | Devpost portal actions blocked | No draft edit or final submit without profile + approval | Gabriel assigns profile and approves portal work |
| 6 | Formal `/polish` blocked | M2 worker SSH timeout (`100.115.214.82:22`) | M2 worker becomes reachable or local fallback accepted as sufficient |
| 7 | No live E2E against Devvit | `npm run test:e2e` only tests local fixture path | After items 1–3, add live Devvit E2E tests |

---

## 10. rg / Search Scan Summary

Commands run (safe, read-only):

```bash
# All source files listed
find src -type f \( -name "*.ts" -o -name "*.tsx" -o -name "*.js" -o -name "*.jsx" -o -name "*.json" -o -name "*.css" \)

# Env / storage / auth pattern scan
grep -rn "localStorage\|sessionStorage\|env\|process.env\|VITE_\|DEVVIT\|REDDIT\|WALLET\|AUTH" src/ tests/
# Result: only `process.env.PORT` in `src/server/local.ts:24`

# href / onClick / disabled / fixture / placeholder scan
grep -rn "href\|onClick\|disabled\|mock\|fixture\|placeholder" src/client/
# Result: all matches accounted for in Section 2
```

---

## 11. File Changes Made by This Inventory

- Created: `outputs/kimi-readiness-inventory.md`
- Updated: `AUTH_PLAN.md` (append Kimi audit findings)
- Updated: `E2E_TEST_PLAN.md` (append Kimi audit findings)
- Updated: `READINESS_GATE.md` (append Kimi audit findings)
- Updated: `PROGRESS.md` (append Kimi audit findings)

No product code was edited.

---

End of inventory.
