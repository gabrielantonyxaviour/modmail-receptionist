import { AlertTriangle, CheckCircle2, Clock3, Mail, Tag } from 'lucide-react';
import type { ReceptionTicket, SourceMode } from '../shared/types';

type Props = {
  tickets: ReceptionTicket[];
  activeId?: string;
  source?: SourceMode;
  onSelect(ticketId: string): void;
};

function dueLabel(iso: string) {
  const ms = new Date(iso).getTime() - Date.now();
  const hours = Math.max(0, Math.ceil(ms / 36e5));
  return `${hours}h SLA`;
}

export default function TicketList({ tickets, activeId, source = 'fixture', onSelect }: Props) {
  return (
    <section className="ticket-rail" aria-label="Open modmail tickets">
      <div className="rail-head">
        <div>
          <span className="eyebrow">{source === 'devvit' ? 'Devvit queue' : 'Fixture queue'}</span>
          <h2>Incoming modmail</h2>
        </div>
        <span className="count-pill">{tickets.length}</span>
      </div>

      <div className="ticket-stack">
        {tickets.map((ticket) => (
          <button
            className={`ticket-row ${ticket.id === activeId ? 'selected' : ''}`}
            key={ticket.id}
            onClick={() => onSelect(ticket.id)}
            type="button"
          >
            <span className="ticket-icon">
              {ticket.status === 'resolved' ? <CheckCircle2 size={18} /> : <Mail size={18} />}
            </span>
            <span className="ticket-copy">
              <strong>{ticket.packet.subject}</strong>
              <small>{ticket.packet.participant}</small>
            </span>
            <span className="ticket-meta">
              <span>
                <Tag size={13} />
                {ticket.suggestion.labelId.replaceAll('-', ' ')}
              </span>
              <span className="sla">
                {ticket.suggestion.missingInfo.length ? <AlertTriangle size={13} /> : <Clock3 size={13} />}
                {dueLabel(ticket.slaDueAt)}
              </span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
