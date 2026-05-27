import { Hono } from "hono";
import {
  createTicketFromPacket,
  resolveTicket,
  saveDraft,
} from "../shared/triage";
import type {
  ReceptionState,
  ReceptionTicket,
  ResolveRequest,
} from "../shared/types";
import type { ModmailClient } from "./modmail";
import { TicketNotFoundError, type ReceptionStore } from "./store";

export type SchedulerClient = {
  scheduleSla(ticketId: string, runAt: string): Promise<string>;
  cancelSla(jobId: string): Promise<void>;
};

export type AiDraftResult = {
  draft: string;
  source: "ai" | "template";
};

export type ServerDeps = {
  store: ReceptionStore;
  modmail: ModmailClient;
  scheduler: SchedulerClient;
  createBoardPost: () => Promise<{ url: string }>;
  generateAiDraft: (ticket: ReceptionTicket) => Promise<AiDraftResult>;
};

const jsonHeaders = {
  "cache-control": "no-store",
};

const isNonEmpty = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;
const maxResponseLength = 4000;

function getTicket(state: ReceptionState, ticketId: string): ReceptionTicket {
  const ticket = [...state.openTickets, ...state.resolvedTickets].find(
    (item) => item.id === ticketId,
  );
  if (!ticket) throw new TicketNotFoundError(ticketId);
  return ticket;
}

function isValidResponseBody(value: string): boolean {
  return value.trim().length > 0 && value.length <= maxResponseLength;
}

function getConversationId(payload: unknown): string {
  if (!payload || typeof payload !== "object") return "";
  const data = payload as Record<string, unknown>;
  const direct = data.conversationId ?? data.id;
  if (isNonEmpty(direct)) return direct;
  const conversation = data.conversation;
  if (conversation && typeof conversation === "object") {
    const nested = (conversation as Record<string, unknown>).id;
    if (isNonEmpty(nested)) return nested;
  }
  const modmail = data.modmail ?? data.modMail ?? data.event;
  if (modmail && typeof modmail === "object") {
    const nested =
      (modmail as Record<string, unknown>).conversationId ??
      (modmail as Record<string, unknown>).id;
    if (isNonEmpty(nested)) return nested;
  }
  return `modmail-${Date.now()}`;
}

export function createApp(deps: ServerDeps) {
  const app = new Hono();

  app.onError((error, c) => {
    if (error instanceof TicketNotFoundError) {
      return c.json({ error: error.message }, 404, jsonHeaders);
    }
    return c.json({ error: "internal server error" }, 500, jsonHeaders);
  });

  app.get("/api/health", (c) =>
    c.json(
      {
        ok: true,
        product: "modmail-receptionist",
        fixtureSafe: true,
      },
      200,
      jsonHeaders,
    ),
  );

  app.get("/api/reception/state", async (c) =>
    c.json(await deps.store.loadState(), 200, jsonHeaders),
  );

  app.post("/api/demo/seed", async (c) => {
    const state = await deps.store.reset("fixture");
    return c.json(state, 200, jsonHeaders);
  });

  app.post("/api/reception/ticket/:id/draft", async (c) => {
    const ticketId = c.req.param("id");
    const body = (await c.req.json().catch(() => ({}))) as Record<
      string,
      unknown
    >;
    if (
      !isNonEmpty(body.responseDraft) ||
      !isValidResponseBody(body.responseDraft)
    ) {
      return c.json(
        {
          error: `responseDraft is required and must be ${maxResponseLength} characters or fewer`,
        },
        400,
        jsonHeaders,
      );
    }
    const responseDraft = body.responseDraft;
    const actor = isNonEmpty(body.actor) ? body.actor : "moderator";
    const state = await deps.store.updateTicket(ticketId, (ticket) =>
      saveDraft(ticket, responseDraft, actor),
    );
    return c.json(state, 200, jsonHeaders);
  });

  app.post("/api/reception/ticket/:id/ai-draft", async (c) => {
    const ticketId = c.req.param("id");
    const state = await deps.store.loadState();
    const ticket = getTicket(state, ticketId);
    const result = await deps.generateAiDraft(ticket);
    return c.json(result, 200, jsonHeaders);
  });

  app.post("/api/reception/ticket/:id/resolve", async (c) => {
    const ticketId = c.req.param("id");
    const request = (await c.req
      .json()
      .catch(() => ({}))) as Partial<ResolveRequest>;
    if (
      !isNonEmpty(request.responseBody) ||
      !isValidResponseBody(request.responseBody)
    ) {
      return c.json(
        {
          error: `responseBody is required and must be ${maxResponseLength} characters or fewer`,
        },
        400,
        jsonHeaders,
      );
    }
    const responseBody = request.responseBody;
    const actor = isNonEmpty(request.actor) ? request.actor : "moderator";
    const sendMode = request.sendMode === "send" ? "send" : "prepare";

    const currentTicket = getTicket(await deps.store.loadState(), ticketId);
    const isLiveSend =
      sendMode === "send" && currentTicket.packet.source === "devvit";
    const resolvedSendMode = isLiveSend ? "send" : "prepare";
    const externalResult = isLiveSend
      ? await deps.modmail.reply(currentTicket.conversationId, responseBody)
      : `fixture:prepared:${currentTicket.id}`;
    const resultState = await deps.store.updateTicket(ticketId, (ticket) => {
      const result = resolveTicket(
        ticket,
        {
          actor,
          responseBody,
          sendMode: resolvedSendMode,
        },
        externalResult,
      );
      return result.ticket;
    });

    return c.json({ state: resultState, externalResult }, 200, jsonHeaders);
  });

  app.post("/internal/triggers/modmail", async (c) => {
    const payload = await c.req.json().catch(() => ({}));
    const conversationId = getConversationId(payload);
    const read = await deps.modmail.readConversation(conversationId, payload);
    const ticket = createTicketFromPacket(
      read.packet,
      undefined,
      undefined,
      read.priorContext,
    );
    const state = await deps.store.upsertTicket(ticket);
    await deps.scheduler.scheduleSla(ticket.id, ticket.slaDueAt);
    return c.json(
      { status: "ok", ticketId: ticket.id, stateSource: state.source },
      200,
      jsonHeaders,
    );
  });

  app.post("/internal/menu/create-post", async (c) => {
    try {
      const post = await deps.createBoardPost();
      return c.json(
        {
          navigateTo: post.url,
          showToast: {
            text: "Modmail Receptionist desk created.",
            appearance: "success",
          },
        },
        200,
        jsonHeaders,
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : "unknown error";
      return c.json(
        {
          showToast: {
            text: `Could not create desk: ${message}`,
            appearance: "neutral",
          },
        },
        200,
        jsonHeaders,
      );
    }
  });

  app.post("/internal/menu/open-receptionist", async (c) =>
    c.json(
      {
        showToast: "Open Modmail Receptionist from the app webview.",
      },
      200,
      jsonHeaders,
    ),
  );

  app.post("/internal/scheduler/sla-reminder", async (c) => {
    const body = (await c.req.json().catch(() => ({}))) as Record<
      string,
      unknown
    >;
    const ticketId = isNonEmpty(body.ticketId) ? body.ticketId : "unknown";
    return c.json({ status: "ok", ticketId }, 200, jsonHeaders);
  });

  return app;
}
