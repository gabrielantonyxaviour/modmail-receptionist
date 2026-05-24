# Truth Audit

Hackathon: Reddit Mod Tools and Migrated Apps Hackathon
Idea: Modmail Receptionist
Hardening date: 2026-05-22 IST
Readiness update: 2026-05-22 IST

| Claim | Reality: real / fixture / mock / blocked / not attempted / removed | Evidence | User-facing label needed? | Action |
|---|---|---|---|---|
| Product has a working demo | real local demo | `npm test`, `npm run typecheck`, `npm run build`, API smoke, and browser flow at `http://127.0.0.1:8791` passed | Yes: local demo uses fixture data | Status is `demo-ready`, not `submit-ready`. |
| Product is ready for serious local E2E testing | real local test harness | `npm run test:e2e` passed 5 Playwright tests and captured `outputs/e2e/primary-flow-resolved.png`, `outputs/e2e/visual-375.png`, `outputs/e2e/visual-768.png`, `outputs/e2e/visual-1440.png` | Yes: local fixture data | Local E2E is ready; live Devvit E2E is auth-blocked. |
| Product is fully developed / submit-ready | removed | Live Devvit upload/playtest, public repo, app listing, Devpost draft, and formal `/polish` are blocked | Yes | Do not use "fully developed" or "submit-ready" until `QUALITY_GATE.md` changes to submit-ready. |
| Product is testing-ready under the readiness contract | blocked | Readiness contract requires auth, primary E2E, integration smoke, build/test, and no-dummy-action audit; auth/live integration are blocked by missing Devvit login/profile | Yes | Final readiness status is `auth-blocked`, not `testing-ready`. |
| Local queue data is from Reddit | fixture | `FixtureModmailClient`, `createFixtureState`, and fixture screenshots; local API returns `source:"fixture"` | Yes | UI now says `Fixture mode`, `Fixture queue`, source `fixture`, and "No live Reddit reply" where relevant. |
| Local fixture response was sent to Reddit | fixture / removed | Resolve smoke returns `fixture:prepared:modmail-fixture-appeal-001`; audit action is `reply-prepared` | Yes | The UI button says `Prepare fixture response`; no fixture path claims `sent`. |
| Live Devvit ModMail receive is proven | blocked | Devvit adapter and trigger endpoint exist, but `npx devvit whoami` is not logged in and no playtest app/subreddit exists | Yes | Keep as "code path implemented; live proof blocked." |
| Empty Devvit state contains a fixture ticket | removed | `MemoryReceptionStore.reset('devvit')` test now expects zero open/resolved tickets and no active ticket | No | Prevents Devvit-mode state from inheriting fixture queue data. |
| Live Devvit ModMail reply is proven | blocked | Code calls `reddit.modMail.reply` only for Devvit-source tickets, but no live playtest was run | Yes | Keep as blocked until a real moderator-approved test reply succeeds. |
| Live Devvit reply failure cannot create a fake sent audit | real code-path test | `tests/api.test.ts` verifies failed `modmail.reply` leaves ticket open and audit unchanged | No | Hardened in `src/server/app.ts`; rerun after any send-flow edits. |
| Redis persistence is proven live | blocked | `RedisReceptionStore` and `@devvit/redis` import exist; no Devvit install/playtest | Yes | Keep as implemented-unproven-live. |
| Scheduler SLA job is proven live | blocked | Scheduler client and endpoint exist; API test uses fake scheduler; no Devvit scheduler execution | Yes | Keep as code-path-proven only. |
| Moderator menu works in Reddit UI | blocked | Local endpoint returns `showToast`; no Devvit upload/playtest to surface menu in Reddit | Yes | Keep as endpoint-proven-live-blocked. |
| `devvit.json` is valid and buildable | real | `node -e JSON.parse(...)` passed; `npm run build` emitted `dist/client` and `dist/server/devvit.js` | No | None. |
| Devvit API names match source-of-truth docs | real documentation audit | `reddit/devvit-docs` cache for version 0.12 confirms `onModMail`, `getConversation`, `getUserConversations`, `reply`, Redis, scheduler, and menu patterns | No | Keep docs cache as source for future API claims. |
| Devvit CLI is ready for upload | blocked | `npx devvit --version` works; `npx devvit whoami` returned `Not currently logged in` | Yes | Needs assigned profile and login; do not upload under guessed identity. |
| Platform auth is implemented and verified | blocked | Auth category is `platform-auth`; E2E auth probe records `status:"not-logged-in"` in `outputs/e2e/devvit-auth-probe.json`; no assigned profile in `TEAM.md` | Yes | Needs Gabriel assignment before `devvit login`. |
| Public GitHub repo exists | blocked | `TEAM.md` says repo owner/profile unassigned; no repo URL present | Yes | Create repo only after primary submitter/repo owner assignment. |
| Devpost draft or final submission was edited | not attempted | `SUBMISSION_PORTAL_PLAN.md`; no browser portal mutation performed | Yes | Leave untouched until explicit assignment/approval. |
| Legal attestation/final submit was completed | not attempted | No portal mutation; hardening contract forbids it | Yes | Do not perform without explicit Gabriel approval. |
| Formal `/polish` passed | blocked | Current M2 `PLAYWRIGHT_CLI_REMOTE=m2worker ... browser status` found no attached Chrome; `browser start` failed preflight with SSH timeout to `100.115.214.82:22` | Yes | Label as `formal-polish-blocked-by-m2`; do not claim formal pass. |
| Local visual QA passed | real local fallback | Captured 375/768/1440 screenshots; no horizontal overflow; primary click/input flow passed; screenshots in `outputs/visual-qa/` | Yes: local fallback, not formal polish | `QUALITY_GATE.md` records `local-visual-qa-passed; formal-polish-blocked-by-m2`. |
| Current readiness visual QA passed | real local fallback | `npm run test:e2e` captured fresh screenshots in `outputs/e2e/visual-375.png`, `outputs/e2e/visual-768.png`, and `outputs/e2e/visual-1440.png`; no horizontal overflow at each width | Yes: local fallback, not formal polish | Keep formal `/polish` blocked until M2 is reachable. |
| Disabled buttons have no reason | removed | `src/client/App.tsx` now shows action hints; E2E checks resolved-state hint and disabled Save/Resolved buttons | No | None for local flow. |
| Security dependency audit is clean | real | `npm audit --omit=dev` returned `found 0 vulnerabilities` | No | None. |
| Full dependency audit is clean | real | `npm audit` returned `found 0 vulnerabilities` after adding Playwright E2E dependency | No | None. |
