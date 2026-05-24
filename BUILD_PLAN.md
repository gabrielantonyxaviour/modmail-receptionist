# Build Plan

## Product
Modmail Receptionist is a Devvit-native moderation console that turns messy modmail appeals into structured, moderator-owned response packets.

## Stack
- Devvit Web configuration in `devvit.json`.
- React 19 + Vite + TypeScript client.
- Hono server for local/API endpoints and Devvit internal endpoints.
- Pure TypeScript shared domain logic for deterministic tests.
- CSS adapted from Gabriel's `cybersecurity-hero` template source and MotionSites prompts.

## MVP Scope
- One operational console with open/resolved tickets and selected-ticket detail.
- Moderator-owned labels and visible match reasons.
- Saved response templates with editable draft.
- Fixture seed path for local preview, clearly marked.
- Devvit-compatible `onModMail`, menu, scheduler, Redis, and ModMail API code paths.
- README, demo script, and submission packet.

## Demo Path
1. Open local app.
2. Seed demo data using the visible fixture control or API.
3. Select the incoming ban appeal.
4. Show label reasons and prior context.
5. Edit or approve the response template.
6. Resolve the ticket and show audit state.
7. Explain the Devvit real path: `onModMail` -> ModMail API -> Redis ticket -> moderator reply -> scheduler clear.

## Milestones
1. Write required planning docs and current spec.
2. Scaffold Devvit Web-compatible app.
3. Implement shared triage state machine and tests.
4. Implement local server and Devvit internal endpoints.
5. Implement high-end console UI.
6. Run typecheck/build/tests.
7. Run local browser proof and polish workflow.
8. Write builder report.

## Non-Goals Before Team Assignment
- No public GitHub repo creation.
- No Devvit login/upload/playtest.
- No Devpost mutation.
- No final submit or legal attestation.
