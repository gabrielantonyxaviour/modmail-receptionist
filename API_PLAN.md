# API Plan

## Runtime Shape
Modmail Receptionist is implemented as a Devvit Web app:
- React/Vite client in `src/client`.
- Hono server in `src/server` for `/api/*` and `/internal/*` endpoints.
- `devvit.json` for moderator menu actions, `onModMail`, scheduler tasks, Redis, and Reddit API permissions.
- Pure TypeScript core in `src/shared` so local tests can validate the triage state machine without Devvit login.

## Devvit Primitives
- `onModMail`: ingest new or updated modmail events.
- `reddit.modMail.getConversation`: expand event payload into a full conversation packet.
- `reddit.modMail.getUserConversations`: surface recent user context when a conversation id is available.
- `reddit.modMail.reply`: send the selected moderator-approved response.
- `reddit.modMail.archiveConversation`, `highlightConversation`, `readConversations`: optional resolution workflow actions.
- Redis: triage packets, configured labels, templates, audit log, SLA state.
- Scheduler: SLA reminder job for unresolved appeals.
- Moderator menu action: open the app from subreddit context.

## Data Model
- `ReceptionLabel`: id, name, description, matchTerms, priority, templateIds.
- `ResponseTemplate`: id, labelId, title, body, tone, requiresEdit.
- `ConversationPacket`: id, subreddit, subject, participant, state, lastUpdated, messageCount, latestMessage, source.
- `TriageSuggestion`: labelId, confidence, reasons, matchedTerms, missingInfo.
- `PriorContext`: priorActions, priorAppeals, recentPosts, recentComments, riskNotes.
- `ReceptionTicket`: id, conversationId, packet, suggestion, status, slaDueAt, assignedTo, responseDraft, resolvedAt.
- `AuditEntry`: id, ticketId, action, actor, createdAt, note, externalResult.

## Redis Keys
- `labels`: JSON array of `ReceptionLabel`.
- `templates`: JSON array of `ResponseTemplate`.
- `ticket:{conversationId}`: serialized `ReceptionTicket`.
- `ticket-index:open`: sorted set ordered by SLA due time.
- `ticket-index:resolved`: sorted set ordered by resolution time.
- `audit:{conversationId}`: JSON array of `AuditEntry`.
- `sla-job:{conversationId}`: scheduler job id.

## API Endpoints
- `GET /api/reception/state`: return labels, templates, open tickets, resolved tickets, and fixture flag.
- `POST /api/reception/label`: validate and save moderator-owned labels.
- `POST /api/reception/template`: validate and save a response template.
- `POST /api/reception/ticket/:id/draft`: save an edited response draft.
- `POST /api/reception/ticket/:id/resolve`: send or prepare reply, mark ticket resolved, clear SLA.
- `POST /api/demo/seed`: local and playtest-only fixture seeding.
- `POST /internal/triggers/modmail`: Devvit `onModMail` handler.
- `POST /internal/menu/open-receptionist`: moderator entry point.
- `POST /internal/scheduler/sla-reminder`: unresolved-ticket reminder handler.

## Boundary Validation
- Reject labels without a name, empty match terms, or duplicate ids.
- Reject template bodies over a safe length and any unresolved placeholder when `requiresEdit` is false.
- Reject resolution without a conversation id, response body, and moderator intent.
- Treat trigger delivery as at-least-once and make ingestion idempotent by conversation id plus latest update timestamp.

## Real Integration Proof Path
1. Compile and test local state machine.
2. Upload/playtest after team assignment.
3. Trigger or seed one test modmail conversation in the assigned test subreddit.
4. Verify `onModMail` endpoint logs, Redis ticket write, and UI ticket display.
5. Resolve using `reddit.modMail.reply` and confirm audit entry plus ticket status.
6. Record Devvit app listing URL and playtest subreddit URL in `EXECUTION_PACKET.md`.

## Fallback Policy
- If `onModMail` trigger delivery cannot be verified, do not claim live incoming automation; keep manual sync via `reddit.modMail.getConversations` as a fallback only if it is verified.
- If ModMail write fails, label reply as "prepared response" and do not claim sent response.
- If Devvit login/playtest remains blocked by missing team assignment, keep fixture mode local, clearly labeled, and list the exact blocker.
