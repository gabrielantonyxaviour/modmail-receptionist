import { describe, expect, it } from "vitest";
import { templateDraft } from "../src/server/ai-draft";
import { createApp, type SchedulerClient } from "../src/server/app";
import type { ConversationRead, ModmailClient } from "../src/server/modmail";
import { MemoryReceptionStore } from "../src/server/store";
import { createTicketFromPacket } from "../src/shared/triage";
import type { ConversationPacket, ReceptionState } from "../src/shared/types";

const devvitPacket: ConversationPacket = {
  id: "devvit-conversation-001",
  subreddit: "science",
  subject: "Appeal: review my temp ban",
  participant: "u/livecontext",
  state: "new",
  lastUpdated: "2026-05-21T01:00:00.000Z",
  messageCount: 2,
  latestMessage: "Can someone review this ban appeal?",
  source: "devvit",
};

function createHarness(options: { replyShouldFail?: boolean } = {}) {
  const replies: Array<{ conversationId: string; body: string }> = [];
  const scheduled: Array<{ ticketId: string; runAt: string }> = [];
  const modmail: ModmailClient = {
    async readConversation(conversationId: string): Promise<ConversationRead> {
      return {
        packet: {
          ...devvitPacket,
          id: conversationId,
        },
        priorContext: {
          priorActions: [
            "Live ModMail API response was mapped into prior context.",
          ],
          priorAppeals: [],
          recentPosts: [],
          recentComments: ["Recent comment from ModMail API response."],
          riskNotes: ["Moderator approval required before reply."],
        },
      };
    },
    async reply(conversationId: string, body: string): Promise<string> {
      if (options.replyShouldFail) throw new Error("modmail reply failed");
      replies.push({ conversationId, body });
      return `devvit:sent:${conversationId}`;
    },
  };
  const scheduler: SchedulerClient = {
    async scheduleSla(ticketId, runAt) {
      scheduled.push({ ticketId, runAt });
      return `fixture-sla:${ticketId}`;
    },
    async cancelSla() {
      return undefined;
    },
  };
  const store = new MemoryReceptionStore();
  const createdPosts: Array<{ url: string }> = [];
  const createBoardPost = async () => {
    const post = {
      url: `https://reddit.com/r/test/comments/board-${createdPosts.length + 1}`,
    };
    createdPosts.push(post);
    return post;
  };
  const generateAiDraft = async (
    ticket: import("../src/shared/types").ReceptionTicket,
  ) => ({
    draft: templateDraft(ticket),
    source: "template" as const,
  });
  return {
    app: createApp({
      store,
      modmail,
      scheduler,
      createBoardPost,
      generateAiDraft,
    }),
    replies,
    scheduled,
    store,
    createdPosts,
  };
}

describe("reception API", () => {
  it("serves labeled fixture state and rejects invalid drafts", async () => {
    const { app } = createHarness();

    const stateResponse = await app.request("/api/reception/state");
    const state = (await stateResponse.json()) as ReceptionState;
    expect(state.source).toBe("fixture");
    expect(state.openTickets[0].packet.source).toBe("fixture");

    const draftResponse = await app.request(
      "/api/reception/ticket/modmail-fixture-appeal-001/draft",
      {
        method: "POST",
        body: JSON.stringify({ responseDraft: "" }),
        headers: { "content-type": "application/json" },
      },
    );
    expect(draftResponse.status).toBe(400);
  });

  it("generates an AI draft (template fallback) for a fixture ticket", async () => {
    const { app } = createHarness();

    const response = await app.request(
      "/api/reception/ticket/modmail-fixture-appeal-001/ai-draft",
      { method: "POST" },
    );
    const payload = (await response.json()) as {
      draft: string;
      source: string;
    };

    expect(response.status).toBe(200);
    expect(payload.source).toBe("template");
    expect(payload.draft).toContain("Thank you for reaching out");
  });

  it("prepares fixture responses without claiming a live send", async () => {
    const { app, replies } = createHarness();

    const response = await app.request(
      "/api/reception/ticket/modmail-fixture-appeal-001/resolve",
      {
        method: "POST",
        body: JSON.stringify({
          actor: "u/mod",
          responseBody: "Prepared response",
          sendMode: "send",
        }),
        headers: { "content-type": "application/json" },
      },
    );

    const payload = (await response.json()) as {
      state: ReceptionState;
      externalResult: string;
    };
    expect(response.status).toBe(200);
    expect(replies).toHaveLength(0);
    expect(payload.externalResult).toBe(
      "fixture:prepared:modmail-fixture-appeal-001",
    );
    expect(payload.state.resolvedTickets[0].audit.at(-1)?.action).toBe(
      "reply-prepared",
    );
  });

  it("ingests Devvit modmail trigger payloads and schedules SLA work", async () => {
    const { app, scheduled } = createHarness();

    const response = await app.request("/internal/triggers/modmail", {
      method: "POST",
      body: JSON.stringify({ conversationId: "devvit-conversation-001" }),
      headers: { "content-type": "application/json" },
    });
    const payload = (await response.json()) as {
      status: string;
      ticketId: string;
      stateSource: string;
    };

    expect(response.status).toBe(200);
    expect(payload).toMatchObject({
      status: "ok",
      ticketId: "devvit-conversation-001",
      stateSource: "devvit",
    });
    expect(scheduled[0].ticketId).toBe("devvit-conversation-001");
  });

  it("starts Devvit store state without fixture tickets", async () => {
    const store = new MemoryReceptionStore();
    const state = await store.reset("devvit");

    expect(state.source).toBe("devvit");
    expect(state.openTickets).toHaveLength(0);
    expect(state.resolvedTickets).toHaveLength(0);
    expect(state.activeTicketId).toBeUndefined();
  });

  it("creates the interactive board post and returns navigateTo", async () => {
    const { app, createdPosts } = createHarness();

    const response = await app.request("/internal/menu/create-post", {
      method: "POST",
    });
    const payload = (await response.json()) as {
      navigateTo?: string;
      showToast?: { text: string; appearance: string };
    };

    expect(response.status).toBe(200);
    expect(createdPosts).toHaveLength(1);
    expect(payload.navigateTo).toBe(createdPosts[0].url);
    expect(payload.showToast?.appearance).toBe("success");
  });

  it("does not mark Devvit tickets resolved when the ModMail reply fails", async () => {
    const { app, store } = createHarness({ replyShouldFail: true });
    await store.upsertTicket(createTicketFromPacket(devvitPacket));

    const response = await app.request(
      "/api/reception/ticket/devvit-conversation-001/resolve",
      {
        method: "POST",
        body: JSON.stringify({
          actor: "u/mod",
          responseBody: "Live response",
          sendMode: "send",
        }),
        headers: { "content-type": "application/json" },
      },
    );
    const state = await store.loadState();
    const devvitTicket = state.openTickets.find(
      (ticket) => ticket.id === "devvit-conversation-001",
    );

    expect(response.status).toBe(500);
    expect(devvitTicket).toBeDefined();
    expect(state.resolvedTickets).toHaveLength(0);
    expect(devvitTicket?.audit.map((entry) => entry.action)).toEqual([
      "ingested",
    ]);
  });
});
