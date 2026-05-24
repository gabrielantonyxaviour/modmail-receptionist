# Modmail Receptionist Hardening Report

Date: 2026-05-22 IST
Final status: demo-ready

`demo-ready` is the honest status: the local product demo is implemented and verified, but live Devvit playtest, public repo, formal `/polish`, and Devpost submission are blocked.

## Changes Made

- Updated `FEATURE_MATRIX.md`, `INTEGRATION_MATRIX.md`, `TRUTH_AUDIT.md`, and `QUALITY_GATE.md` from placeholders to evidence-backed status.
- Hardened `src/server/app.ts` so Devvit-source tickets call `modmail.reply` before writing `reply-sent`; if the reply fails, the ticket remains open and no fake sent audit is written.
- Added JSON 404 handling for missing tickets and response body length validation at API boundaries.
- Added `tests/api.test.ts` covering fixture API behavior, Devvit trigger fake-client ingestion, scheduler call, and failed-live-reply safety.
- Relabeled UI queue state from `Live queue` to `Fixture queue` / `Devvit queue` in `src/client/TicketList.tsx`.
- Changed UI copy from `Devvit connected` to `Devvit mode` and made empty Devvit store state start without fixture tickets.
- Locked resolved tickets in `src/client/App.tsx`: response textarea becomes readonly and Save/Resolved actions are disabled.
- Updated `README.md`, `EXECUTION_PACKET.md`, `STATE.json`, and `PROGRESS.md` to label fixture/live state and final status honestly.

## Checks Run

| Check | Result |
|---|---|
| `npm test` | Passed: 2 files, 8 tests |
| `npm run typecheck` | Passed |
| `npm run build` | Passed; generated `dist/client/*` and `dist/server/devvit.js` |
| `npm audit --omit=dev` | Passed; 0 vulnerabilities |
| `git diff --check -- . ':!dist' ':!node_modules'` | Passed |
| `node -e JSON.parse(fs.readFileSync('devvit.json'))` | Passed |
| `npx devvit --version` | `@devvit/cli/0.12.24 darwin-arm64 node-v25.9.0` |
| `npx devvit whoami` | Blocked as expected: not logged in |
| Local API smoke | Passed for health, draft, resolve, trigger, scheduler, menu, and missing-ticket 404 |

API smoke highlights:
- Draft save returned `source=fixture`, `open=1`, `status=drafting`, audit `ingested,draft-saved`.
- Resolve returned `fixture:prepared:modmail-fixture-appeal-001`, `open=0`, `resolved=1`, audit `ingested,draft-saved,reply-prepared`.
- Missing ticket returned JSON `404`.

## Visual Proof

Formal `/polish` remains blocked:

```text
PLAYWRIGHT_CLI_REMOTE=m2worker npx playwright-cli-sessions@latest browser start
ssh: connect to host 100.115.214.82 port 22: Operation timed out
```

Local visual QA fallback passed and is labeled as:

`local-visual-qa-passed; formal-polish-blocked-by-m2`

Screenshot evidence:
- `outputs/visual-qa/modmail-receptionist-375.png`
- `outputs/visual-qa/modmail-receptionist-768.png`
- `outputs/visual-qa/modmail-receptionist-1440.png`
- `outputs/visual-qa/modmail-receptionist-flow-resolved-1440.png`
- `outputs/visual-qa/modmail-receptionist-375-exact.png`
- `outputs/visual-qa/modmail-receptionist-768-exact.png`
- `outputs/visual-qa/modmail-receptionist-1440-exact.png`

Browser proof verified:
- fixture labels visible at 375, 768, and 1440
- no horizontal overflow at 375, 768, or 1440
- primary flow: seed fixture -> edit textarea -> save draft -> prepare fixture response
- audit after flow: `ingested`, `draft-saved`, `reply-prepared`
- resolved state locks the textarea and disables Save/Resolved actions

## Real Integrations Proven

- Local React/Vite UI served through the Hono preview server.
- Local Hono API endpoints for state, fixture seed, draft save, resolve, internal trigger, scheduler, and menu response.
- Devvit-compatible build output: `dist/client` and `dist/server/devvit.js`.
- Devvit API contract audited against `reddit/devvit-docs` version 0.12 for `onModMail`, `reddit.modMail.getConversation`, `reddit.modMail.getUserConversations`, `reddit.modMail.reply`, Redis, Scheduler, and menu actions.
- Devvit package imports are available locally: `@devvit/web/server` exports `reddit`, `scheduler`, `redis`; `@devvit/redis` exports `redis`.

## Fixtures / Mocks

- Local preview uses `FixtureModmailClient` and `MemoryReceptionStore`.
- Fixture conversation: `modmail-fixture-appeal-001`.
- Fixture resolve result: `fixture:prepared:<ticketId>`.
- Local internal trigger smoke uses the fixture client, so it is not live `onModMail` proof.
- UI, README/demo script, `TRUTH_AUDIT.md`, and `QUALITY_GATE.md` now label fixture mode explicitly.

## Blockers

- Primary submitter, repo owner, Chrome profile, email, and Reddit username are unassigned in `TEAM.md`.
- Devvit CLI is not logged in; `npx devvit whoami` fails.
- No Devvit app listing, upload, install, or playtest subreddit exists yet.
- No live `onModMail`, ModMail read/write, Redis, scheduler, or Reddit menu proof exists.
- Public GitHub repo was not created because owner/profile is unassigned.
- Devpost draft and final submission were not mutated.
- Formal M2 `/polish` is blocked by SSH timeout.

## Exact Next Actions

1. Assign primary submitter, repo owner, Chrome profile directory/display name, email, and Reddit username in `TEAM.md`.
2. Use the assigned profile for `npx devvit login`, app creation/upload, and playtest on a small subreddit.
3. Verify live `onModMail`, `reddit.modMail.getConversation`, `reddit.modMail.getUserConversations`, `reddit.modMail.reply`, Redis persistence, scheduler SLA job, and Reddit menu action.
4. Create and push the public GitHub repo under the assigned owner.
5. Re-run formal `/polish` when M2 is reachable.
6. Fill Devpost draft only after profile assignment; do not final-submit or accept legal attestations without explicit Gabriel approval.
