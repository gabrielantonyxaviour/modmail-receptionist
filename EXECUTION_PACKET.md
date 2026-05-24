# Execution Packet

## Project
Modmail Receptionist

## One-Liner
A Devvit modmail triage desk that labels incoming appeals with moderator-owned rules, assembles prior context, drafts approved responses, and records the outcome.

## Judging Criteria Mapping
- Community Impact: reduces repetitive modmail appeal handling for large communities.
- Polish: high-end operational UI, explicit fixture/live state labels, and simple install mental model.
- Reliable UX: moderator-owned labels and templates avoid opaque AI categorization.
- Ecosystem Impact: fills the council-identified gap for direct modmail tooling.
- Devvit Native Depth: `onModMail`, `reddit.modMail`, Redis, Scheduler, moderator menu actions.

## Target Communities
- `r/science`
- `r/movies`
- `r/Music`

## README Draft
Modmail Receptionist helps subreddit teams process modmail without losing context. When an appeal arrives, the app turns it into a structured ticket: subject, latest message, user history, configured label match, response template, SLA, and audit log. Moderators keep judgment and approve every response.

## Demo Script
1. "A ban appeal arrives in modmail."
2. "The app recognizes it as `Appeal after temp ban` using labels the mod team configured."
3. "It shows why: subject and message matched the team's terms, plus the user has three prior actions."
4. "The response template is drafted but not sent automatically."
5. "The moderator edits/approves the response, resolves the ticket, and the audit trail updates."
6. "The implemented Devvit adapter path is `onModMail` -> `reddit.modMail` -> Redis ticket -> moderator-approved reply -> Scheduler SLA cleanup; live playtest is still blocked by unassigned submitter/login."

## Video Script
"Moderators don't need another black-box classifier. They need the five clicks they repeat in every appeal compressed into one accountable screen. In the local demo, Modmail Receptionist uses clearly labeled fixture modmail to build a triage packet, show the configured label and reasons, attach prior context, and prepare a response template for moderator approval. The Devvit adapter path for live modmail is implemented, but live playtest still requires an assigned Reddit/Devvit profile. Nothing is sent until a mod confirms it, and fixture mode never claims a live Reddit reply."

## Current Links
- Public repo: https://github.com/gabrielantonyxaviour/modmail-receptionist (TEMP — under gabrielantonyxaviour, must transfer to JenifaJoanna)
- Devvit app listing: blocked, Devvit login/Reddit OAuth blocked on this Mac.
- Demo URL: local preview verified at `http://127.0.0.1:8791` in this session.
- Submission portal: `https://mod-tools-migration.devpost.com/`
- Hardening report: `outputs/hardening-report.md`

## Final Checklist
- [x] Team assignment resolved (Jenifa/JenifaJoanna).
- [x] Public GitHub repo created — TEMP: `gabrielantonyxaviour/modmail-receptionist`. Must transfer to `JenifaJoanna/modmail-receptionist`.
- [ ] Devvit login and app upload completed. BLOCKED: Reddit OAuth blocked on this Mac.
- [ ] Playtest subreddit verified. BLOCKED: requires Devvit login.
- [ ] Live `onModMail` or manual ModMail sync spike recorded. BLOCKED.
- [x] Local fixture API proof completed.
- [x] Local browser/visual QA proof completed at 375, 768, and 1440 px.
- [ ] Formal `/polish` passing report recorded. Current status: blocked by M2 SSH timeout.
- [ ] Devpost draft prepared. BLOCKED: Jenifa not logged into Devpost (Google OAuth tab reset issue).
- [ ] Gabriel approves final submit.
