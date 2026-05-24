# UI Template Plan

## Selected Production Template
Primary catalog inspiration: `enterprise-security` / Shift5-style command interface from `/Users/gabrielantonyxaviour/Documents/templates/INDEX.md`.

## Selected MotionSites Prompts
- `cybersecurity-hero` (`/Users/gabrielantonyxaviour/Documents/templates/.motionsites-prompts/cybersecurity-hero.md`) for the black operational shell, top command card, animated trust pipeline, constrained 1600px layout, and grid/arc depth.
- `datacore-booking` (`/Users/gabrielantonyxaviour/Documents/templates/.motionsites-prompts/datacore-booking.md`) for pill labels, section reveal rhythm, compact SaaS copy density, and button/tag hierarchy.

## Source Patterns To Reuse Or Adapt
- Adapt `template-cybersecurity-hero/src/App.tsx` pipeline concept into a message triage pipeline: incoming modmail -> reception labels -> moderator response.
- Adapt `template-cybersecurity-hero/src/index.css` dark surface variables, border language, neumorphic nodes, grid mask, and responsive nav mechanics.
- Avoid copying the product name, copy, purple-heavy palette, or decorative-only brand row.

## Visual System
- Product name: Modmail Receptionist.
- Tone: incident-desk calm, high-trust moderator operations, not AI chatbot.
- Palette: black ink base, warm white text, muted steel borders, signal magenta only as one highlight, amber SLA warnings, green resolved state, cyan evidence links.
- Typography: use the Cybersecurity prompt's compact Inter system for reliability and add a restrained serif accent only for the landing headline if needed.
- Layout: full-screen operational console, not a marketing page. Top first-viewport hero shows the actual triage product.
- Cards: allowed for individual tickets and repeated templates only; no nested cards and no feature-card grids.

## First-Screen Judge Moment
Within 10 seconds, the judge should see:
1. A new ban appeal has arrived in modmail.
2. It matches moderator-owned label `Appeal after temp ban`, with visible reasons.
3. Prior context is already assembled: previous actions, recent appeal, unresolved question.
4. A response template is ready but clearly requires moderator approval.
5. The SLA clock and audit trail show this is an operational mod tool, not a mock inbox.

## Motion Language
- One animated pipeline across the hero/console header: message -> label -> response.
- Ticket rows reveal in a staggered sequence.
- SLA pulse is subtle and only for active overdue/soon-due tickets.
- Respect reduced motion.

## Interaction Details
- Selecting a ticket updates the detail panel without route changes.
- Label controls are moderator-owned and editable.
- Response template requires an explicit `Resolve` action.
- Fixture mode is visibly tagged when running locally without Devvit login.
- The UI never claims a reply was sent unless the server returns a real send result.

## Visual QA Acceptance Criteria
- Routes/screens pass at 375, 768, and 1440px.
- No overlapping text, clipped buttons, or unreadable small labels.
- First viewport visibly communicates product and working flow.
- Fixture labels are visible in local mode.
- `/polish` report path must be recorded before claiming UI done.
