# Auth Plan

Hackathon: Reddit Mod Tools and Migrated Apps Hackathon
Idea: Modmail Receptionist
Readiness date: 2026-05-22 IST

Auth category: `platform-auth`

Decision: Modmail Receptionist does not need wallet auth or standalone email/password auth. The real user is a Reddit moderator operating inside Devvit/Reddit surfaces, so the required auth path is Devvit CLI plus the assigned Reddit moderator profile and subreddit permissions.

Evidence:
- `devvit.json` declares moderator-scoped Reddit permissions and a subreddit moderator menu action.
- Devvit docs cache for version 0.12 lists `onModMail` as an available trigger and says trigger endpoints receive POST JSON under `/internal/...`.
- Devvit ModMail docs expose `reddit.modMail.getConversation`, `getUserConversations`, and `reply`, which are moderator/platform API calls rather than standalone app login flows.
- `TEAM.md` says the submitter/profile/repo owner/Reddit username are unassigned.
- `npx devvit --version` works: `@devvit/cli/0.12.24 darwin-arm64 node-v25.9.0`.
- `npx devvit whoami` and the E2E probe `npx --no-install devvit whoami` both report `Not currently logged in. Try devvit login first`.
- E2E auth artifact: `outputs/e2e/devvit-auth-probe.json`.

| Actor / role | Required auth | Implementation path | Real credential/profile/wallet | Test proof | Status | Blocker |
|---|---|---|---|---|---|---|
| Local demo moderator | No standalone auth; fixture-only local preview | `PORT=8791 npm run preview:local` with explicit fixture labels | None | `npm run test:e2e` primary flow; screenshots in `outputs/e2e/` | local-proven | None for local fixture testing. |
| Reddit moderator / Devvit operator | Devvit/Reddit platform auth with moderator permissions | `npx devvit login`, `npx devvit upload`, `npx devvit playtest <test-subreddit>` after profile assignment | Unassigned; registry has multiple valid profiles but no chosen submitter | `npx devvit whoami` and `outputs/e2e/devvit-auth-probe.json` | auth-blocked | Submitter/profile/Reddit username not assigned; CLI not logged in. |
| Devpost/submission owner | Submission portal account matching assigned persona | `agent-browser` with the assigned Chrome profile from `submission-profile-registry.json` | Unassigned | Registry read; no portal mutation attempted | blocked | No profile assignment and no final-submit/legal approval. |

Rules carried forward:
- Do not add dummy login buttons or fake moderator state.
- Do not run `devvit login`, upload, playtest, or portal actions under a guessed identity.
- Once Gabriel assigns a profile, use the browser execution runbook and `agent-browser` for signed-in portal work; use Devvit CLI for Devvit auth/upload/playtest.

## Kimi Readiness Inventory Findings (2026-05-22)

- Auth category confirmed: `platform-auth`.
- No wallet auth, `localStorage`, `sessionStorage`, or token storage found in any source file.
- Only env var: `PORT` in `src/server/local.ts:24` (default 8787).
- `actor` defaults to `"moderator"` server-side if request body omits it; UI hard-codes `"local-moderator"` for draft/resolve requests.
- `devvit.json` declares `reddit.scope: "moderator"` and menu `forUserType: "moderator"`.
- `npx devvit whoami` still returns `Not currently logged in`.
- `outputs/e2e/devvit-auth-probe.json` exists and records `status: "not-logged-in"`.
- No assigned submitter/profile/Reddit username in `TEAM.md`; all 11 registry profiles remain unchosen.
- Status remains `auth-blocked`.
