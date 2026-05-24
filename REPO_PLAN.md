# Repo Plan

## Intended Public Repo
- Proposed name: `modmail-receptionist`
- Intended owner: unassigned until `TEAM.md` is resolved.
- Visibility: public, because hackathon submissions should be public unless rules explicitly require private.

## Creation Method
- Use `agent-browser` for repo creation when a persona-owned GitHub account is assigned.
- Use `gh` only if `gh auth status` proves the active CLI account is the assigned repo owner.

## Current Status
- No repo was created because the team/profile is ambiguous.
- Local workspace is a git repo but currently contains untracked source and planning files.

## Required Proof After Assignment
1. Verify active GitHub account under assigned Chrome profile.
2. Create public repo under assigned owner.
3. Push `main`.
4. Open public repo URL and capture/summarize visibility proof.
5. Add repo URL to `EXECUTION_PACKET.md` and `SUBMISSION_PORTAL_PLAN.md`.

## Push/Deploy Steps After Assignment
- `git remote add origin <assigned-public-repo-url>`
- `git branch -M main`
- `git push -u origin main`
- Devvit path: `npx devvit login`, `npx devvit upload`, `npx devvit playtest <test-subreddit>`
