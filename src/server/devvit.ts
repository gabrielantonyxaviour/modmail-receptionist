import { createServer, getServerPort } from "@devvit/web/server";
import { getRequestListener } from "@hono/node-server";
import { createApp, type SchedulerClient } from "./app";
import {
  packetFromModmailResponse,
  priorContextFromModmailResponse,
  type ModmailClient,
} from "./modmail";
import { RedisReceptionStore } from "./store";

type DevvitRedisModule = {
  redis: {
    get(key: string): Promise<string | null>;
    set(key: string, value: string): Promise<unknown>;
  };
};

type DevvitServerModule = {
  reddit: {
    submitCustomPost(params: { title: string }): Promise<{ url: string }>;
    modMail: {
      getConversation(params: {
        conversationId: string;
        markRead?: boolean;
      }): Promise<unknown>;
      getUserConversations(conversationId: string): Promise<unknown>;
      reply(params: {
        conversationId: string;
        body: string;
        isAuthorHidden?: boolean;
        isInternal?: boolean;
      }): Promise<unknown>;
    };
  };
  scheduler?: {
    runJob(job: {
      id: string;
      name: string;
      data: Record<string, unknown>;
      runAt: Date;
    }): Promise<string>;
    cancelJob?(jobId: string): Promise<void>;
  };
};

async function devvitServer(): Promise<DevvitServerModule> {
  return (await import("@devvit/web/server")) as DevvitServerModule;
}

async function devvitRedis() {
  const module = (await import("@devvit/redis")) as DevvitRedisModule;
  return module.redis;
}

const modmail: ModmailClient = {
  async readConversation(conversationId) {
    const { reddit } = await devvitServer();
    const conversation = await reddit.modMail.getConversation({
      conversationId,
      markRead: false,
    });
    let priorResponse: unknown = {};
    try {
      priorResponse = await reddit.modMail.getUserConversations(conversationId);
    } catch {
      priorResponse = {};
    }
    return {
      packet: packetFromModmailResponse(conversationId, conversation),
      priorContext: priorContextFromModmailResponse(priorResponse),
    };
  },

  async reply(conversationId, body) {
    const { reddit } = await devvitServer();
    await reddit.modMail.reply({ conversationId, body, isInternal: false });
    return `devvit:sent:${conversationId}`;
  },
};

const scheduler: SchedulerClient = {
  async scheduleSla(ticketId, runAt) {
    const server = await devvitServer();
    if (!server.scheduler) return `devvit:scheduler-unavailable:${ticketId}`;
    return server.scheduler.runJob({
      id: `sla-${ticketId}`,
      name: "sla-reminder",
      data: { ticketId },
      runAt: new Date(runAt),
    });
  },
  async cancelSla(jobId) {
    const server = await devvitServer();
    if (server.scheduler?.cancelJob) await server.scheduler.cancelJob(jobId);
  },
};

const store = new RedisReceptionStore({
  async get(key) {
    const redis = await devvitRedis();
    return redis.get(key);
  },
  async set(key, value) {
    const redis = await devvitRedis();
    return redis.set(key, value);
  },
});

async function generateAiDraft(
  ticket: import("../shared/types").ReceptionTicket,
) {
  const { generateDraft } = await import("./ai-draft");
  return generateDraft(ticket);
}

async function createBoardPost() {
  const { reddit } = await devvitServer();
  const post = await reddit.submitCustomPost({
    title: "Modmail Receptionist — triage desk",
  });
  return { url: post.url };
}

const app = createApp({
  store,
  modmail,
  scheduler,
  createBoardPost,
  generateAiDraft,
});

// Devvit's createServer expects a Node request listener; bridge Hono's fetch
// handler and listen on the port Devvit assigns. Without this the app server
// never starts and every endpoint returns "fetch failed".
const server = createServer(getRequestListener(app.fetch));
server.listen(getServerPort());

export default app;
