import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

const artifactDir = "outputs/e2e";

test.describe.configure({ mode: "serial" });

test.beforeAll(() => {
  mkdirSync(artifactDir, { recursive: true });
});

test("primary browser flow works without unlabeled fixture claims", async ({
  page,
}) => {
  await page.goto("/");

  await expect(page.getByText("Fixture mode").first()).toBeVisible();
  await expect(page.getByText("Fixture queue")).toBeVisible();
  await expect(page.getByText("Devvit connected")).toHaveCount(0);
  await expect(page.getByText("Live queue")).toHaveCount(0);

  await page.getByRole("link", { name: "Queue" }).click();
  await expect(page).toHaveURL(/#queue$/);
  await page.getByRole("link", { name: "Context" }).click();
  await expect(page).toHaveURL(/#context$/);
  await page.getByRole("link", { name: "Audit" }).click();
  await expect(page).toHaveURL(/#audit$/);

  await page.getByRole("button", { name: "Seed fixture" }).click();
  await expect(
    page.getByText(
      "Fixture appeal seeded. This is demo data, not a live Reddit send.",
    ),
  ).toBeVisible();

  const draft = page.getByLabel("Response draft");
  await draft.fill(
    "E2E-reviewed response: temporary ban appeal checked against context.",
  );
  await expect(
    page.getByText(
      "Fixture mode prepares the response locally and never claims a Reddit send.",
    ),
  ).toBeVisible();
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(page.getByText("Draft saved with audit entry.")).toBeVisible();
  await expect(page.getByText("draft-saved")).toBeVisible();

  await page.getByRole("button", { name: "Prepare fixture response" }).click();
  await expect(
    page.getByText(
      "Fixture response prepared. No live Reddit reply was claimed.",
    ),
  ).toBeVisible();
  await expect(page.getByText("reply-prepared")).toBeVisible();
  await expect(page.getByRole("button", { name: "Resolved" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "Save draft" })).toBeDisabled();
  await expect(draft).toHaveJSProperty("readOnly", true);
  await expect(
    page.getByText("Resolved tickets are locked to preserve the audit trail."),
  ).toBeVisible();

  const hasHorizontalOverflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth >
      document.documentElement.clientWidth,
  );
  expect(hasHorizontalOverflow).toBe(false);
  await page.screenshot({
    path: `${artifactDir}/primary-flow-resolved.png`,
    fullPage: true,
  });
});

test("failure path rejects invalid actions with explicit API errors", async ({
  request,
}) => {
  const emptyDraft = await request.post(
    "/api/reception/ticket/modmail-fixture-appeal-001/draft",
    {
      data: { responseDraft: "" },
    },
  );
  expect(emptyDraft.status()).toBe(400);
  expect(await emptyDraft.json()).toEqual({
    error: "responseDraft is required and must be 4000 characters or fewer",
  });

  const missingTicket = await request.post(
    "/api/reception/ticket/not-a-ticket/resolve",
    {
      data: { responseBody: "Valid body", actor: "e2e", sendMode: "prepare" },
    },
  );
  expect(missingTicket.status()).toBe(404);
  const payload = await missingTicket.json();
  expect(payload.error).toContain("Ticket not-a-ticket was not found");
});

test("local integration endpoints and fixture boundaries are smoke tested", async ({
  request,
}) => {
  const health = await request.get("/api/health");
  expect(await health.json()).toEqual({
    ok: true,
    product: "modmail-receptionist",
    fixtureSafe: true,
  });

  const trigger = await request.post("/internal/triggers/modmail", {
    data: { conversationId: "e2e-trigger-conversation" },
  });
  expect(trigger.status()).toBe(200);
  expect(await trigger.json()).toEqual({
    status: "ok",
    ticketId: "e2e-trigger-conversation",
    stateSource: "fixture",
  });

  const scheduler = await request.post("/internal/scheduler/sla-reminder", {
    data: { ticketId: "e2e-trigger-conversation" },
  });
  expect(await scheduler.json()).toEqual({
    status: "ok",
    ticketId: "e2e-trigger-conversation",
  });

  const menu = await request.post("/internal/menu/open-receptionist");
  expect(await menu.json()).toEqual({
    showToast: "Open Modmail Receptionist from the app webview.",
  });
});

test("responsive visual QA captures current UI at required breakpoints", async ({
  page,
}) => {
  for (const width of [375, 768, 1440]) {
    await page.setViewportSize({ width, height: 960 });
    await page.goto("/");
    await expect(page.getByText("Fixture mode").first()).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Seed fixture" }),
    ).toBeVisible();
    await expect(
      page.getByText(
        "Fixture mode prepares the response locally and never claims a Reddit send.",
      ),
    ).toBeVisible();
    const hasHorizontalOverflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth,
    );
    expect(hasHorizontalOverflow).toBe(false);
    await page.screenshot({
      path: `${artifactDir}/visual-${width}.png`,
      fullPage: true,
    });
  }
});

test("platform auth probe records Devvit CLI state without guessing an identity", async () => {
  test.setTimeout(90_000);
  let stdout = "";
  let stderr = "";
  let exitCode = 0;

  try {
    stdout = execFileSync("npx", ["--no-install", "devvit", "whoami"], {
      encoding: "utf8",
      timeout: 75_000,
    });
  } catch (error) {
    const failure = error as {
      status?: number;
      stdout?: Buffer | string;
      stderr?: Buffer | string;
    };
    exitCode = failure.status ?? 1;
    stdout = String(failure.stdout ?? "");
    stderr = String(failure.stderr ?? "");
  }

  const combined = `${stdout}\n${stderr}`.trim();
  const status = /not currently logged in/i.test(combined)
    ? "not-logged-in"
    : exitCode === 0
      ? "logged-in"
      : "command-error";

  writeFileSync(
    `${artifactDir}/devvit-auth-probe.json`,
    `${JSON.stringify({ command: "npx --no-install devvit whoami", exitCode, status, output: combined }, null, 2)}\n`,
  );

  expect(status).not.toBe("command-error");
});
