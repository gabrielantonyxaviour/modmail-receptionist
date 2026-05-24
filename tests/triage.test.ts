import { describe, expect, it } from 'vitest';
import { defaultLabels, fixtureConversation } from '../src/shared/fixtures';
import { chooseLabel, createFixtureState, createTicketFromPacket, resolveTicket, saveDraft } from '../src/shared/triage';

describe('modmail triage', () => {
  it('uses moderator-owned labels and visible match reasons', () => {
    const suggestion = chooseLabel(fixtureConversation, defaultLabels);

    expect(suggestion.labelId).toBe('appeal-temp-ban');
    expect(suggestion.confidence).toBeGreaterThan(0.65);
    expect(suggestion.reasons.join(' ')).toContain('Matched moderator term');
    expect(suggestion.matchedTerms.length).toBeGreaterThan(1);
  });

  it('creates fixture state with explicit fixture source', () => {
    const state = createFixtureState();

    expect(state.source).toBe('fixture');
    expect(state.openTickets).toHaveLength(1);
    expect(state.openTickets[0].packet.source).toBe('fixture');
  });

  it('preserves audit history through draft and resolution', () => {
    const ticket = createTicketFromPacket(fixtureConversation);
    const drafted = saveDraft(ticket, 'Edited response', 'u/moderator');
    const result = resolveTicket(
      drafted,
      { actor: 'u/moderator', responseBody: 'Edited response', sendMode: 'prepare' },
      'fixture:prepared',
    );

    expect(result.ticket.status).toBe('resolved');
    expect(result.ticket.audit.map((entry) => entry.action)).toEqual(['ingested', 'draft-saved', 'reply-prepared']);
    expect(result.externalResult).toBe('fixture:prepared');
  });
});
