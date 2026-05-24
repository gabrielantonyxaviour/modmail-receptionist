# Quality Gate

Hackathon: Reddit Mod Tools and Migrated Apps Hackathon
Idea: Modmail Receptionist
Hardening date: 2026-05-22 IST
Readiness update: 2026-05-22 IST

Final status: demo-ready
Readiness status: auth-blocked

`demo-ready` means a real local demo exists and is verified, while live Devvit upload/playtest, public repo, formal `/polish`, and submission are blocked.

| Gate | Evidence | Status |
|---|---|---|
| Unit/API tests | `npm test` passed: 2 files, 8 tests. Coverage includes triage labels, fixture state, draft/resolve audit, API validation, Devvit trigger fake-client path, empty Devvit store state, and failed-live-reply safety. | passed |
| Browser E2E tests | `npm run test:e2e` passed: 5 tests. Coverage includes primary browser flow, no unlabeled fixture claims, nav/actions audit, failure path, local integration endpoints, responsive screenshots, and Devvit auth probe. | passed-local; auth-blocked-live |
| Typecheck | `npm run typecheck` passed. | passed |
| Build | `npm run build` passed, emitting `dist/client/index.html`, `dist/client/assets/*`, and `dist/server/devvit.js`. | passed |
| Dependency audit | `npm audit --omit=dev` and `npm audit` returned `found 0 vulnerabilities`. | passed |
| Whitespace/diff hygiene | `git diff --check -- . ':!dist' ':!node_modules'` passed. | passed |
| Devvit manifest parse | `node -e JSON.parse(fs.readFileSync('devvit.json'))` passed. | passed |
| Devvit docs/API contract audit | Used `devvit-docs` cache for app version 0.12. Docs confirm `onModMail`, `reddit.modMail.getConversation`, `reddit.modMail.getUserConversations`, `reddit.modMail.reply`, Redis, scheduler, and menu action patterns used by the code. | code-contract-audited |
| Devvit CLI availability | `npx devvit --version` returned `@devvit/cli/0.12.24 darwin-arm64 node-v25.9.0`. | available |
| Devvit login/upload readiness | `npx devvit whoami` returned `Not currently logged in. Try devvit login first`. E2E auth probe `npx --no-install devvit whoami` wrote `outputs/e2e/devvit-auth-probe.json` with `status:"not-logged-in"`. No login/upload/playtest attempted under an unassigned identity. | auth-blocked |
| Local API smoke | `GET /api/health` ok; draft smoke returned `source=fixture`, `open=1`, `status=drafting`, audit `ingested,draft-saved`; resolve smoke returned `fixture:prepared:modmail-fixture-appeal-001`, `open=0`, `resolved=1`, audit `ingested,draft-saved,reply-prepared`; missing ticket returns JSON 404. | passed |
| Internal endpoint smoke | `POST /internal/triggers/modmail` returned ok through local fixture client; `POST /internal/scheduler/sla-reminder` returned ok; `POST /internal/menu/open-receptionist` returned `showToast`. | local-fixture-passed |
| Live Reddit/Devvit integration smoke | Not run. No assigned submitter, no Devvit login, no app listing, no playtest subreddit. | blocked |
| Browser proof for primary flow | Local browser flow at `http://127.0.0.1:8791` seeded fixture, edited response, saved draft, prepared response, and verified audit actions `ingested`, `draft-saved`, `reply-prepared`; resolved ticket has readonly textarea and disabled Save/Resolved buttons. | passed |
| E2E no-dummy-action audit | Playwright verified nav anchors, `Seed fixture`, `Save draft`, `Prepare fixture response`, resolved lock state, action hint copy, no `Live queue`, and no `Devvit connected` copy. | passed |
| Local visual QA at 375 / 768 / 1440 | Captured screenshots and measured no horizontal overflow: `scrollWidth === clientWidth` at 375, 768, and 1440. | local-visual-qa-passed |
| Screenshot evidence | Fresh readiness captures: `outputs/e2e/primary-flow-resolved.png`, `outputs/e2e/visual-375.png`, `outputs/e2e/visual-768.png`, `outputs/e2e/visual-1440.png`. Previous hardening captures remain in `outputs/visual-qa/`. | recorded |
| Formal /polish | Current readiness probe: `PLAYWRIGHT_CLI_REMOTE=m2worker npx playwright-cli-sessions@latest browser status` reported no attached Chrome; `PLAYWRIGHT_CLI_REMOTE=m2worker npx playwright-cli-sessions@latest browser start` failed preflight with SSH timeout to `100.115.214.82:22`. | formal-polish-blocked-by-m2 |
| Hidden mock/fake claim audit | Replaced UI `Live queue` and `Devvit connected` copy with fixture-aware labels; README/demo/gates now distinguish local fixture, implemented Devvit code path, and live blocked state. | passed |
| Public repo | Not created. `TEAM.md` has no assigned repo owner/profile. | blocked |
| Deploy/app listing | Not created. Requires Devvit login/upload/playtest and app listing. | blocked |
| Submission portal/final submit | Not mutated. No legal attestation, eligibility checkbox, or final submit touched. | blocked |

## Required Next Actions

1. Assign primary submitter, repo owner, Chrome profile directory/display name, email, and Reddit username in `TEAM.md`.
2. Use the assigned profile for Devvit login, app creation/upload, and playtest on a small subreddit.
3. Verify real `onModMail`, `reddit.modMail.getConversation`, `reddit.modMail.getUserConversations`, `reddit.modMail.reply`, Redis persistence, scheduler SLA job, and Reddit menu action.
4. Create the public repo under the assigned owner and push the verified workspace.
5. Re-run formal `/polish` when M2 is reachable.
6. Fill Devpost draft only after profile assignment; do not final-submit or accept legal attestations without explicit Gabriel approval.
