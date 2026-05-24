# Modmail Receptionist Readiness Report

Date: 2026-05-22 IST
Final readiness status: `auth-blocked`

`auth-blocked` is the honest status. The app is ready for serious local E2E testing, but live Reddit/Devvit testing requires platform auth under an assigned moderator profile, and no submitter/profile is assigned.

## Auth Implementation / Proof

Decision: `platform-auth`.

Modmail Receptionist is a Reddit moderator tool. It does not need wallet auth and should not add email/password auth. The real auth path is Devvit/Reddit moderator identity plus subreddit permissions.

Evidence:
- `devvit.json` declares moderator-scoped Reddit permission, `onModMail`, scheduler task, and subreddit moderator menu item.
- Devvit docs cache used from `reddit/devvit-docs` version 0.12:
  - `capabilities/server/triggers.mdx` lists `onModMail` and internal trigger endpoint setup.
  - `api/redditapi/models/classes/ModMailService.md` documents `getConversation`, `getUserConversations`, and `reply`.
  - `capabilities/server/redis.mdx` documents `@devvit/redis`.
  - `capabilities/server/scheduler.mdx` documents `scheduler.runJob`.
  - `quickstart/quickstart-mod-tool.md` documents moderator menu items in `devvit.json`.
- `npx devvit --version` returned `@devvit/cli/0.12.24 darwin-arm64 node-v25.9.0`.
- `npx devvit whoami` returned `Not currently logged in. Try devvit login first`.
- `npm run test:e2e` wrote `outputs/e2e/devvit-auth-probe.json` with `status:"not-logged-in"`.

Self-service attempted:
- Read `submission-profile-registry.json`: multiple valid Chrome profiles exist.
- Read `TEAM.md`: primary submitter, repo owner, Chrome profile, email, and Reddit username are unassigned.
- Did not run `devvit login`, upload, playtest, or portal mutation under a guessed identity.

## E2E Tests Added / Run

Added:
- `playwright.config.ts`
- `tests/e2e/readiness.e2e.ts`
- `package.json` script: `npm run test:e2e`

Passed:
- `npm run test:e2e` -> 5 passed.
- Primary browser flow: fixture labels visible, nav anchors work, seed fixture, edit draft, save draft, prepare fixture response, audit shows `draft-saved` and `reply-prepared`, resolved buttons disabled.
- Failure path: empty draft returns JSON 400; missing ticket resolve returns JSON 404.
- Local integration proof: `/api/health`, `/internal/triggers/modmail`, `/internal/scheduler/sla-reminder`, and `/internal/menu/open-receptionist` return expected JSON.
- Responsive visual QA: 375, 768, and 1440 px screenshots captured; no horizontal overflow.
- Platform auth probe: Devvit CLI classified as not logged in without attempting login.

Screenshots/artifacts:
- `outputs/e2e/primary-flow-resolved.png`
- `outputs/e2e/visual-375.png`
- `outputs/e2e/visual-768.png`
- `outputs/e2e/visual-1440.png`
- `outputs/e2e/devvit-auth-probe.json`
- `outputs/playwright-report/`

## Live Integrations Proven

Proven locally:
- React/Vite UI served through Hono preview server.
- Hono API for health, state, fixture seed, draft save, resolve, trigger, scheduler, and menu endpoints.
- Devvit-compatible build output via `npm run build`.
- Devvit API contract audited against local `reddit/devvit-docs` cache.
- Local Playwright/Chrome browser automation against the built app.

Not proven live:
- Devvit upload/playtest.
- Real `onModMail` trigger delivery.
- Real `reddit.modMail.getConversation`, `getUserConversations`, or `reply`.
- Real Devvit Redis persistence.
- Real scheduler job execution.
- Real Reddit moderator menu surface.

## Dummy / Mock Removals

- No dummy auth button was added.
- Fixture flow remains visibly labeled as fixture mode.
- E2E asserts the UI no longer shows `Live queue` or `Devvit connected`.
- Fixture resolve path says `Prepare fixture response` and writes `reply-prepared`, not `reply-sent`.
- Added visible action hint text for empty/resolved/fixture states.
- Resolved tickets lock the textarea and disable Save/Resolved actions.

## Exact Commands

```bash
node /Users/gabrielantonyxaviour/.agents/skills/devvit-docs/scripts/ensure-docs.cjs --project-dir .
npm install --save-dev @playwright/test
npm install
npm test
npm run typecheck
npm run build
npm audit --omit=dev
npm audit
node -e "const fs=require('fs'); JSON.parse(fs.readFileSync('devvit.json','utf8')); console.log('devvit.json valid')"
npx devvit --version
npx devvit whoami
npm run test:e2e
PLAYWRIGHT_CLI_REMOTE=m2worker npx playwright-cli-sessions@latest browser status
PLAYWRIGHT_CLI_REMOTE=m2worker npx playwright-cli-sessions@latest browser start
git diff --check -- . ':!dist' ':!node_modules'
```

Results:
- `npm test`: 2 files / 8 tests passed.
- `npm run typecheck`: passed.
- `npm run build`: passed.
- `npm audit --omit=dev`: 0 vulnerabilities.
- `npm audit`: 0 vulnerabilities.
- `devvit.json` parse: passed.
- `npx devvit --version`: `@devvit/cli/0.12.24 darwin-arm64 node-v25.9.0`.
- `npx devvit whoami`: blocked, not logged in.
- `npm run test:e2e`: 5 passed.
- M2 formal polish probe: `browser status` found no attached Chrome; `browser start` failed preflight with SSH timeout to `100.115.214.82:22`.
- `git diff --check -- . ':!dist' ':!node_modules'`: passed.

## Blockers

- Auth blocker: no assigned submitter/profile/Reddit username, and Devvit CLI is not logged in.
- Integration blocker: live Devvit upload/playtest cannot proceed before platform auth.
- Repo blocker: public repo owner/profile is unassigned.
- Submission blocker: Devpost/portal actions require assigned profile and explicit approval; no legal attestation or final submit was touched.
- Formal `/polish` blocker: current M2 preflight still times out over SSH; current local visual fallback is refreshed but is not a formal `/polish` pass.

## Next Actions

1. Assign primary submitter, repo owner, Chrome profile directory/display name, email, and Reddit username in `TEAM.md`.
2. Run Devvit auth under that identity: `npx devvit login`, then `npx devvit whoami`.
3. Upload/playtest against a small moderator-owned subreddit.
4. Verify live `onModMail`, ModMail read/user-history/reply, Redis persistence, scheduler job, and moderator menu.
5. Create/push the public repo under the assigned owner.
6. Re-run `npm test`, `npm run test:e2e`, `npm run typecheck`, `npm run build`, and `npm audit`.
7. Re-run formal `/polish` when M2 is reachable.
8. Only then consider Devpost draft work; final submit/legal attestation still requires explicit Gabriel approval.
