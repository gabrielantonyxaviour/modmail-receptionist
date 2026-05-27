import {
  Archive,
  CheckCircle2,
  RefreshCw,
  Save,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import Pipeline from "./Pipeline";
import TicketList from "./TicketList";
import type { ReceptionState, ReceptionTicket } from "../shared/types";

type ResolvePayload = {
  state: ReceptionState;
  externalResult: string;
};

async function jsonFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      "content-type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  if (!response.ok) throw new Error(await response.text());
  return (await response.json()) as T;
}

const allTickets = (state?: ReceptionState) => [
  ...(state?.openTickets ?? []),
  ...(state?.resolvedTickets ?? []),
];

export default function App() {
  const [state, setState] = useState<ReceptionState>();
  const [activeTicketId, setActiveTicketId] = useState<string>();
  const [draft, setDraft] = useState("");
  const [draftSource, setDraftSource] = useState<"manual" | "ai" | "template">(
    "manual",
  );
  const [message, setMessage] = useState("Loading reception desk...");
  const [busy, setBusy] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  const activeTicket = useMemo(
    () =>
      allTickets(state).find((ticket) => ticket.id === activeTicketId) ??
      allTickets(state)[0],
    [state, activeTicketId],
  );

  useEffect(() => {
    let mounted = true;
    jsonFetch<ReceptionState>("/api/reception/state")
      .then((next) => {
        if (!mounted) return;
        setState(next);
        setActiveTicketId(next.activeTicketId ?? allTickets(next)[0]?.id);
        setMessage(
          next.source === "fixture"
            ? "Fixture mode: local preview data is labeled."
            : "Devvit mode: waiting for modmail.",
        );
      })
      .catch((error) => {
        if (mounted) setMessage(`Unable to load state: ${String(error)}`);
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (activeTicket) setDraft(activeTicket.responseDraft);
  }, [activeTicket?.id, activeTicket?.responseDraft]);

  async function seedFixture() {
    setBusy(true);
    try {
      const next = await jsonFetch<ReceptionState>("/api/demo/seed", {
        method: "POST",
        body: "{}",
      });
      setState(next);
      setActiveTicketId(next.activeTicketId);
      setMessage(
        "Fixture appeal seeded. This is demo data, not a live Reddit send.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function saveDraft() {
    if (!activeTicket) return;
    setBusy(true);
    try {
      const next = await jsonFetch<ReceptionState>(
        `/api/reception/ticket/${activeTicket.id}/draft`,
        {
          method: "POST",
          body: JSON.stringify({
            responseDraft: draft,
            actor: "local-moderator",
          }),
        },
      );
      setState(next);
      setMessage("Draft saved with audit entry.");
    } finally {
      setBusy(false);
    }
  }

  async function resolveActive() {
    if (!activeTicket) return;
    setBusy(true);
    try {
      const sendMode =
        activeTicket.packet.source === "devvit" ? "send" : "prepare";
      const result = await jsonFetch<ResolvePayload>(
        `/api/reception/ticket/${activeTicket.id}/resolve`,
        {
          method: "POST",
          body: JSON.stringify({
            responseBody: draft,
            actor: "local-moderator",
            sendMode,
          }),
        },
      );
      setState(result.state);
      setActiveTicketId(
        result.state.activeTicketId ?? result.state.resolvedTickets[0]?.id,
      );
      setMessage(
        sendMode === "send"
          ? `Devvit reply result: ${result.externalResult}`
          : "Fixture response prepared. No live Reddit reply was claimed.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function requestAiDraft() {
    if (!activeTicket) return;
    setAiLoading(true);
    try {
      const result = await jsonFetch<{
        draft: string;
        source: "ai" | "template";
      }>(`/api/reception/ticket/${activeTicket.id}/ai-draft`, {
        method: "POST",
        body: "{}",
      });
      setDraft(result.draft);
      setDraftSource(result.source);
      setMessage(
        result.source === "ai"
          ? "AI draft generated — review and edit before sending."
          : "Template draft loaded (AI unavailable).",
      );
    } catch (error) {
      setMessage(`AI draft failed: ${String(error)}`);
    } finally {
      setAiLoading(false);
    }
  }

  const selectedLabel = state?.labels.find(
    (label) => label.id === activeTicket?.suggestion.labelId,
  );
  const template = state?.templates.find(
    (item) => item.labelId === selectedLabel?.id,
  );
  const openTickets = state?.openTickets ?? [];
  const isResolved = activeTicket?.status === "resolved";
  const actionHint = isResolved
    ? "Resolved tickets are locked to preserve the audit trail."
    : draft.trim()
      ? activeTicket?.packet.source === "devvit"
        ? "Moderator approval will send through Devvit only for live Devvit tickets."
        : "Fixture mode prepares the response locally and never claims a Reddit send."
      : "Enter response text before saving or preparing a response.";

  return (
    <main className="app-shell">
      <nav className="top-nav">
        <strong>Modmail Receptionist</strong>
        <div className="nav-links">
          <a href="#queue">Queue</a>
          <a href="#context">Context</a>
          <a href="#audit">Audit</a>
        </div>
        <button
          className="ghost-btn"
          onClick={seedFixture}
          disabled={busy}
          type="button"
        >
          <RefreshCw size={16} />
          Seed fixture
        </button>
      </nav>

      <section className="hero-card">
        <div className="hero-grid" />
        <div className="hero-content">
          <span className="status-pill">
            {state?.source === "devvit" ? "Devvit mode" : "Fixture mode"}
          </span>
          <Pipeline />
          <h1>
            The front desk for
            <strong>high-noise modmail appeals</strong>
          </h1>
          <p>
            Moderator-owned labels, prior context, editable templates, SLA
            state, and an audit trail in one Reddit-native workflow.
          </p>
        </div>
      </section>

      <section className="ops-grid" id="queue">
        <TicketList
          tickets={openTickets}
          activeId={activeTicket?.id}
          source={state?.source}
          onSelect={setActiveTicketId}
        />

        <section className="detail-panel" aria-label="Selected modmail packet">
          {activeTicket ? (
            <>
              <div className="panel-head">
                <div>
                  <span className="eyebrow">Selected appeal</span>
                  <h2>{activeTicket.packet.subject}</h2>
                  <p>{activeTicket.packet.latestMessage}</p>
                </div>
                <span className="source-badge">
                  {activeTicket.packet.source}
                </span>
              </div>

              <div className="insight-strip">
                <div>
                  <SlidersHorizontal size={17} />
                  <span>{selectedLabel?.name}</span>
                </div>
                <div>
                  <ShieldCheck size={17} />
                  <span>
                    {Math.round(activeTicket.suggestion.confidence * 100)}%
                    label confidence
                  </span>
                </div>
                <div>
                  <CheckCircle2 size={17} />
                  <span>
                    {template?.requiresEdit
                      ? "Moderator edit required"
                      : "Template ready"}
                  </span>
                </div>
              </div>

              <div className="detail-columns" id="context">
                <Facts
                  title="Why this label"
                  items={activeTicket.suggestion.reasons}
                />
                <Facts
                  title="Prior context"
                  items={[
                    ...activeTicket.priorContext.priorActions,
                    ...activeTicket.priorContext.riskNotes,
                  ]}
                />
              </div>

              <label className="draft-box">
                <div className="draft-header">
                  <span>Response draft</span>
                  {draftSource !== "manual" && (
                    <span className="draft-source-badge">
                      {draftSource === "ai" ? "✦ AI draft" : "⚙ Template"}
                    </span>
                  )}
                </div>
                <textarea
                  value={draft}
                  onChange={(event) => {
                    setDraft(event.target.value);
                    setDraftSource("manual");
                  }}
                  readOnly={isResolved}
                  rows={7}
                />
              </label>

              <div className="actions">
                <button
                  className="ghost-btn ai-draft-btn"
                  onClick={requestAiDraft}
                  disabled={busy || aiLoading || isResolved}
                  title="Generate a suggested reply using AI"
                  type="button"
                >
                  <Sparkles size={16} />
                  {aiLoading ? "Generating..." : "AI Draft"}
                </button>
                <button
                  className="ghost-btn"
                  onClick={saveDraft}
                  disabled={busy || isResolved || !draft.trim()}
                  title={actionHint}
                  type="button"
                >
                  <Save size={16} />
                  Save draft
                </button>
                <button
                  className="primary-btn"
                  onClick={resolveActive}
                  disabled={busy || isResolved || !draft.trim()}
                  title={actionHint}
                  type="button"
                >
                  {isResolved ? (
                    <CheckCircle2 size={16} />
                  ) : activeTicket.packet.source === "devvit" ? (
                    <Send size={16} />
                  ) : (
                    <Archive size={16} />
                  )}
                  {isResolved
                    ? "Resolved"
                    : activeTicket.packet.source === "devvit"
                      ? "Send and resolve"
                      : "Prepare fixture response"}
                </button>
              </div>
              <p className="action-hint">{actionHint}</p>

              <section className="audit-panel" id="audit">
                <span className="eyebrow">Audit</span>
                {activeTicket.audit.map((entry) => (
                  <div className="audit-row" key={entry.id}>
                    <strong>{entry.action}</strong>
                    <span>{entry.note}</span>
                  </div>
                ))}
              </section>
            </>
          ) : (
            <p>No ticket selected.</p>
          )}
        </section>
      </section>

      <p className="system-message">{message}</p>
    </main>
  );
}

function Facts({ title, items }: { title: string; items: string[] }) {
  return (
    <section className="facts">
      <h3>{title}</h3>
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}
