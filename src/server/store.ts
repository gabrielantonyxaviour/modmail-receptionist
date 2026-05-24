import { createFixtureState } from '../shared/triage';
import type { ReceptionState, ReceptionTicket, SourceMode } from '../shared/types';

export interface ReceptionStore {
  loadState(): Promise<ReceptionState>;
  saveState(state: ReceptionState): Promise<ReceptionState>;
  upsertTicket(ticket: ReceptionTicket): Promise<ReceptionState>;
  updateTicket(ticketId: string, update: (ticket: ReceptionTicket) => ReceptionTicket): Promise<ReceptionState>;
  reset(source?: SourceMode): Promise<ReceptionState>;
}

export class TicketNotFoundError extends Error {
  constructor(ticketId: string) {
    super(`Ticket ${ticketId} was not found`);
    this.name = 'TicketNotFoundError';
  }
}

const stateKey = 'reception:state';

function sortState(state: ReceptionState): ReceptionState {
  const openTickets = [...state.openTickets].sort((a, b) => a.slaDueAt.localeCompare(b.slaDueAt));
  const resolvedTickets = [...state.resolvedTickets].sort((a, b) =>
    (b.resolvedAt ?? b.slaDueAt).localeCompare(a.resolvedAt ?? a.slaDueAt),
  );
  return { ...state, openTickets, resolvedTickets };
}

export class MemoryReceptionStore implements ReceptionStore {
  private state: ReceptionState;

  constructor(initialState: ReceptionState = createFixtureState()) {
    this.state = sortState(initialState);
  }

  async loadState(): Promise<ReceptionState> {
    return this.state;
  }

  async saveState(state: ReceptionState): Promise<ReceptionState> {
    this.state = sortState(state);
    return this.state;
  }

  async upsertTicket(ticket: ReceptionTicket): Promise<ReceptionState> {
    const state = await this.loadState();
    const openTickets = state.openTickets.filter((item) => item.id !== ticket.id);
    const resolvedTickets = state.resolvedTickets.filter((item) => item.id !== ticket.id);

    if (ticket.status === 'resolved') {
      resolvedTickets.push(ticket);
    } else {
      openTickets.push(ticket);
    }

    return this.saveState({
      ...state,
      source: ticket.packet.source,
      openTickets,
      resolvedTickets,
      activeTicketId: ticket.id,
    });
  }

  async updateTicket(ticketId: string, update: (ticket: ReceptionTicket) => ReceptionTicket): Promise<ReceptionState> {
    const state = await this.loadState();
    const ticket = [...state.openTickets, ...state.resolvedTickets].find((item) => item.id === ticketId);
    if (!ticket) throw new TicketNotFoundError(ticketId);
    return this.upsertTicket(update(ticket));
  }

  async reset(source: SourceMode = 'fixture'): Promise<ReceptionState> {
    const fixtureState = createFixtureState();
    const state =
      source === 'devvit'
        ? { ...fixtureState, source, openTickets: [], resolvedTickets: [], activeTicketId: undefined }
        : { ...fixtureState, source };
    return this.saveState(state);
  }
}

type RedisLike = {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<unknown>;
};

export class RedisReceptionStore implements ReceptionStore {
  constructor(private readonly redis: RedisLike) {}

  async loadState(): Promise<ReceptionState> {
    const raw = await this.redis.get(stateKey);
    if (!raw) return this.reset('devvit');
    return sortState(JSON.parse(raw) as ReceptionState);
  }

  async saveState(state: ReceptionState): Promise<ReceptionState> {
    const sorted = sortState(state);
    await this.redis.set(stateKey, JSON.stringify(sorted));
    return sorted;
  }

  async upsertTicket(ticket: ReceptionTicket): Promise<ReceptionState> {
    const memory = new MemoryReceptionStore(await this.loadState());
    const state = await memory.upsertTicket(ticket);
    return this.saveState(state);
  }

  async updateTicket(ticketId: string, update: (ticket: ReceptionTicket) => ReceptionTicket): Promise<ReceptionState> {
    const memory = new MemoryReceptionStore(await this.loadState());
    const state = await memory.updateTicket(ticketId, update);
    return this.saveState(state);
  }

  async reset(source: SourceMode = 'devvit'): Promise<ReceptionState> {
    const fixtureState = createFixtureState();
    const state =
      source === 'devvit'
        ? { ...fixtureState, source, openTickets: [], resolvedTickets: [], activeTicketId: undefined }
        : { ...fixtureState, source };
    return this.saveState(state);
  }
}
