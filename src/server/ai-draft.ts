import type { ReceptionTicket } from "../shared/types";

export type AiDraftResult = {
  draft: string;
  source: "ai" | "template";
};

/** Read the OpenAI API key from Devvit settings. Returns null when unavailable. */
async function getApiKey(): Promise<string | null> {
  try {
    const { settings } = await import("@devvit/web/server");
    const key = await settings.get("openaiApiKey");
    return typeof key === "string" && key.trim().length > 0 ? key.trim() : null;
  } catch {
    return null;
  }
}

/** Build a template-only draft from the ticket label and subject — no AI needed. */
export function templateDraft(ticket: ReceptionTicket): string {
  const greeting = `Hi u/${ticket.packet.participant.replace(/^u\//, "")},`;
  const labelName = ticket.suggestion.labelId
    .replace(/-/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
  const labelLine = ticket.suggestion.labelId
    ? `We've reviewed your ${labelName.toLowerCase()} request.`
    : `We've reviewed your message.`;

  return [
    greeting,
    "",
    `Thank you for reaching out regarding "${ticket.packet.subject}".`,
    "",
    labelLine,
    "",
    "After reviewing your case and the relevant context, [explain the decision and reasoning here].",
    "",
    "If you have any further questions, you can reply to this thread.",
    "",
    "— The Mod Team",
  ].join("\n");
}

/** Generate an AI-assisted draft using OpenAI, falling back to template. */
export async function generateDraft(
  ticket: ReceptionTicket,
): Promise<AiDraftResult> {
  const apiKey = await getApiKey();
  if (!apiKey) {
    return { draft: templateDraft(ticket), source: "template" };
  }

  const systemPrompt = [
    "You are a Reddit moderator assistant. Write a professional, empathetic reply to a modmail appeal.",
    "Guidelines:",
    "- Address the user by their Reddit username",
    "- Acknowledge their concern",
    "- Reference the relevant rule or reason briefly",
    "- Be concise (under 200 words)",
    "- Do not make promises you cannot keep",
    "- End with an invitation to follow up if they have questions",
    "- Do not include greetings like 'Dear' — use 'Hi u/username,'",
    "- Sign off as '— The Mod Team'",
  ].join("\n");

  const userPrompt = [
    `Subject: ${ticket.packet.subject}`,
    `User: ${ticket.packet.participant}`,
    `Label: ${ticket.suggestion.labelId || "unlabeled"}`,
    `Confidence: ${Math.round(ticket.suggestion.confidence * 100)}%`,
    `Match reasons: ${ticket.suggestion.reasons.join("; ") || "none"}`,
    `Latest message: ${ticket.packet.latestMessage}`,
    ticket.priorContext
      ? `Prior context: ${ticket.priorContext.priorActions.join("; ")}`
      : "",
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        max_tokens: 400,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      await response.text().catch(() => "");
      return { draft: templateDraft(ticket), source: "template" };
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = data.choices?.[0]?.message?.content?.trim();

    if (!content) {
      return { draft: templateDraft(ticket), source: "template" };
    }

    return { draft: content, source: "ai" };
  } catch {
    // Network or parsing error — fall back silently
    return { draft: templateDraft(ticket), source: "template" };
  }
}
