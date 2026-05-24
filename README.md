# Modmail Receptionist

Devvit-native modmail triage desk for the Reddit Mod Tools and Migrated Apps Hackathon.

## What It Does

Modmail Receptionist turns a noisy incoming appeal into one accountable moderator packet:

- moderator-owned label suggestion with visible match reasons
- prior context from modmail/user history
- editable response template
- SLA state for unresolved tickets
- audit trail for draft and resolution actions

The app intentionally does not send automated responses. A moderator must approve or edit the response first.

## Stack

- React + Vite + TypeScript client
- Hono server endpoints
- Devvit Web manifest in `devvit.json`
- Devvit adapter code for `onModMail`, `reddit.modMail`, Redis, Scheduler, and moderator menu actions
- Local fixture mode for preview while Devvit login/team assignment is blocked; fixture data is labeled in the UI and is not live Reddit data

## Local Run

```bash
npm install
npm run build
PORT=8791 npm run preview:local
```

Open `http://127.0.0.1:8791`.

## Verification

Current verified checks from the 2026-05-22 hardening pass:

```bash
npm test
npm run test:e2e
npm run typecheck
npm run build
npm audit
git diff --check -- . ':!dist' ':!node_modules'
```

The readiness E2E run writes:

- `outputs/e2e/primary-flow-resolved.png`
- `outputs/e2e/visual-375.png`
- `outputs/e2e/visual-768.png`
- `outputs/e2e/visual-1440.png`
- `outputs/e2e/devvit-auth-probe.json`

API smoke checks were run against `http://127.0.0.1:8791`:

- `GET /api/health`
- `POST /api/reception/ticket/modmail-fixture-appeal-001/draft`
- `POST /api/reception/ticket/modmail-fixture-appeal-001/resolve`
- `POST /internal/triggers/modmail` through the local fixture client
- `POST /internal/scheduler/sla-reminder`
- `POST /internal/menu/open-receptionist`
- `GET /api/reception/state`

Browser proof captured the fixture flow at 375, 768, and 1440 px in `outputs/visual-qa/`.
Formal `/polish` is blocked by M2 SSH timeout, so the visual result is labeled
`local-visual-qa-passed; formal-polish-blocked-by-m2`.

## Devvit Path

The Devvit code path is implemented but not live-proven. After the submitter profile is assigned:

1. Run `npx devvit login`.
2. Create/connect the app on `https://developers.reddit.com/new`.
3. Run `npm run build`.
4. Run `npx devvit upload`.
5. Run `npx devvit playtest <small-test-subreddit>`.
6. Verify `onModMail` delivery, `reddit.modMail.getConversation`, `reddit.modMail.reply`, Redis ticket persistence, and scheduler SLA state.

Do not call the local fixture path a live ModMail integration. The local demo prepares fixture responses only; it does not send a Reddit reply.

## Current Blockers

- No assigned submitter/profile/repo owner, so no persona-owned GitHub repo or Devpost draft was created.
- Devvit CLI is available, but `npx devvit whoami` reports not logged in.
- M2 Playwright worker was unreachable during visual QA, so formal `/polish` is blocked.
- Final status is `demo-ready`, not `submit-ready`.
