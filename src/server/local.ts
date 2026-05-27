import { serve } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";
import { templateDraft } from "./ai-draft";
import { createApp } from "./app";
import { FixtureModmailClient } from "./modmail";
import { MemoryReceptionStore } from "./store";

const app = createApp({
  store: new MemoryReceptionStore(),
  modmail: new FixtureModmailClient(),
  scheduler: {
    async scheduleSla(ticketId) {
      return `fixture-sla:${ticketId}`;
    },
    async cancelSla() {
      return undefined;
    },
  },
  async createBoardPost() {
    return { url: "http://127.0.0.1:8787/?board=fixture" };
  },
  async generateAiDraft(ticket) {
    return { draft: templateDraft(ticket), source: "template" as const };
  },
});

app.use("/assets/*", serveStatic({ root: "./dist/client" }));
app.use("/vite.svg", serveStatic({ root: "./dist/client" }));
app.get("*", serveStatic({ path: "./dist/client/index.html" }));

const port = Number(process.env.PORT ?? 8787);

serve({ fetch: app.fetch, port }, () => {
  process.stdout.write(
    `Modmail Receptionist local preview: http://127.0.0.1:${port}\n`,
  );
});
