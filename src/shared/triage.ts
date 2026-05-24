import { defaultLabels, defaultTemplates, fixtureConversation, fixturePriorContext } from './fixtures';
import type {
  AuditEntry,
  ConversationPacket,
  PriorContext,
  ReceptionLabel,
  ReceptionState,
  ReceptionTicket,
  ResolveRequest,
  ResponseTemplate,
  ResolutionResult,
  TriageSuggestion,
} from './types';

const nowIso = () => new Date().toISOString();

const normalize = (value: string) => value.trim().toLowerCase();

export function chooseLabel(packet: ConversationPacket, labels: ReceptionLabel[]): TriageSuggestion {
  const haystack = normalize(`${packet.subject} ${packet.latestMessage}`);
  const ranked = labels
    .map((label) => {
      const matchedTerms = label.matchTerms.filter((term) => haystack.includes(normalize(term)));
      return {
        label,
        matchedTerms,
        score: matchedTerms.length * 10 - label.priority,
      };
    })
    .sort((a, b) => b.score - a.score);

  const best = ranked[0];
  if (!best || best.matchedTerms.length === 0) {
    const fallback = labels[0];
    return {
      labelId: fallback.id,
      confidence: 0.42,
      reasons: ['No exact label terms matched; defaulted to the highest-priority moderator label.'],
      matchedTerms: [],
      missingInfo: ['Moderator should confirm label before responding.'],
    };
  }

  const confidence = Math.min(0.96, 0.55 + best.matchedTerms.length * 0.13);
  return {
    labelId: best.label.id,
    confidence,
    reasons: best.matchedTerms.map((term) => `Matched moderator term "${term}" in subject or latest message.`),
    matchedTerms: best.matchedTerms,
    missingInfo:
      best.label.id === 'appeal-temp-ban'
        ? ['Confirm whether the user understands the specific rule before shortening the ban.']
        : [],
  };
}

export function templateForSuggestion(
  suggestion: TriageSuggestion,
  labels: ReceptionLabel[],
  templates: ResponseTemplate[],
): ResponseTemplate {
  const label = labels.find((item) => item.id === suggestion.labelId) ?? labels[0];
  const templateId = label.templateIds[0];
  return templates.find((item) => item.id === templateId) ?? templates[0];
}

export function createTicketFromPacket(
  packet: ConversationPacket,
  labels: ReceptionLabel[] = defaultLabels,
  templates: ResponseTemplate[] = defaultTemplates,
  priorContext: PriorContext = fixturePriorContext,
): ReceptionTicket {
  const suggestion = chooseLabel(packet, labels);
  const template = templateForSuggestion(suggestion, labels, templates);
  const createdAt = nowIso();
  const dueAt = new Date(Date.now() + 1000 * 60 * 60 * 6).toISOString();
  const audit: AuditEntry[] = [
    {
      id: `${packet.id}:ingested`,
      ticketId: packet.id,
      action: 'ingested',
      actor: 'Modmail Receptionist',
      createdAt,
      note: packet.source === 'fixture' ? 'Fixture conversation seeded for local demo.' : 'Modmail event ingested.',
    },
  ];

  return {
    id: packet.id,
    conversationId: packet.id,
    packet,
    suggestion,
    priorContext,
    status: 'open',
    slaDueAt: dueAt,
    responseDraft: template.body,
    audit,
  };
}

export function createFixtureState(): ReceptionState {
  const ticket = createTicketFromPacket(fixtureConversation);
  return {
    source: 'fixture',
    labels: defaultLabels,
    templates: defaultTemplates,
    openTickets: [ticket],
    resolvedTickets: [],
    activeTicketId: ticket.id,
  };
}

export function saveDraft(ticket: ReceptionTicket, responseDraft: string, actor = 'moderator'): ReceptionTicket {
  return {
    ...ticket,
    status: 'drafting',
    responseDraft,
    audit: [
      ...ticket.audit,
      {
        id: `${ticket.id}:draft:${ticket.audit.length}`,
        ticketId: ticket.id,
        action: 'draft-saved',
        actor,
        createdAt: nowIso(),
        note: 'Response draft updated by moderator.',
      },
    ],
  };
}

export function resolveTicket(ticket: ReceptionTicket, request: ResolveRequest, externalResult: string): ResolutionResult {
  const resolvedAt = nowIso();
  const updated: ReceptionTicket = {
    ...ticket,
    status: 'resolved',
    responseDraft: request.responseBody,
    resolvedAt,
    audit: [
      ...ticket.audit,
      {
        id: `${ticket.id}:resolved:${ticket.audit.length}`,
        ticketId: ticket.id,
        action: request.sendMode === 'send' ? 'reply-sent' : 'reply-prepared',
        actor: request.actor,
        createdAt: resolvedAt,
        note:
          request.sendMode === 'send'
            ? 'Moderator approved and sent the response.'
            : 'Moderator prepared the response without claiming a live send.',
        externalResult,
      },
    ],
  };

  return { ticket: updated, externalResult };
}
