# Sponsor Access Plan

## Official Platform
- Hackathon portal: `https://mod-tools-migration.devpost.com/`
- Devvit app creation: `https://developers.reddit.com/new`
- Devvit docs cache used: `node_modules/.cache/devvit-docs/docs`
- Key docs read:
  - `docs/quickstart/quickstart-mod-tool.md`
  - `docs/capabilities/devvit-web/devvit_web_overview.mdx`
  - `docs/capabilities/devvit-web/devvit_web_configuration.md`
  - `docs/capabilities/server/triggers.mdx`
  - `docs/capabilities/server/redis.mdx`
  - `docs/capabilities/server/scheduler.mdx`
  - `docs/api/redditapi/models/classes/ModMailService.md`

## Current Access State
- Devvit CLI version checked: `@devvit/cli/0.12.24`.
- Devvit CLI login checked with `npx devvit whoami`: not logged in.
- Submitter Chrome profile is ambiguous, so no logged-in Devvit, GitHub, Gmail, or Devpost mutation was attempted.
- Public Devpost requirements were read from the council `devpost-extract.md`.

## Platform Capability Spike
Devvit docs currently show the required primitives exist:
- `onModMail` is listed as a supported trigger in `triggers.mdx` and `devvit_web_configuration.md`.
- `ModMailService` exposes read/write operations including `getConversations`, `getConversation`, `getUserConversations`, `reply`, `archiveConversation`, `highlightConversation`, `readConversations`, and mod notification/inbox creation methods.
- Redis supports per-installation storage, string/hash/sorted-set data, and a documented `permissions.redis` flag.
- Scheduler supports declared tasks, one-off runtime jobs, and cancellation.

## Required Logged-In Flow After Team Assignment
1. Use `agent-browser` with the assigned `chromeDir` from `submission-profile-registry.json`.
2. Open `https://developers.reddit.com/new` and create/connect the Devvit app for Modmail Receptionist.
3. Run `npx devvit login` only under the assigned profile/session if the CLI requires browser auth.
4. Run `npx devvit upload` and `npx devvit playtest <test-subreddit>` in a small test subreddit.
5. Seed one safe test modmail conversation or use a moderator-only fixture trigger payload if Reddit cannot create live modmail in time.
6. Verify `onModMail` receipt, `reddit.modMail.getConversation`, `reddit.modMail.reply`, Redis triage persistence, and scheduler SLA job creation.
7. Create/verify the public GitHub repo under the assigned GitHub account.
8. Open `https://mod-tools-migration.devpost.com/` with the assigned profile and identify draft fields.

## Real State Transition To Prove
The demo must prove this transition:

1. A new modmail appeal arrives through `onModMail`.
2. The app reads the conversation details with the ModMail API.
3. The app stores a triage packet in Redis with moderator-owned label suggestion, explanation, prior context, SLA due time, and status.
4. A moderator opens the Modmail Receptionist console and sees the incoming appeal, why it matched the configured label, and the prior-context packet.
5. The moderator selects or edits a saved template.
6. The app sends or prepares the response through `reddit.modMail.reply`, marks the packet resolved, and records an audit entry.
7. The scheduler either creates or clears the SLA reminder state.

## Fixture Policy
Fixture data is allowed only for local preview and tests while Devvit login/playtest is blocked. All fixture conversations, prior actions, and API responses must be labeled as fixture/demo data in UI and docs. The Devvit server paths must remain separate and show where real `onModMail`, ModMail API, Redis, and Scheduler calls run.

## Blockers
- Primary submitter/profile is not selected.
- Devvit CLI is not logged in.
- No test subreddit, app listing, public repo, or Devpost draft exists yet.
