export type TicketStatus = 'open' | 'drafting' | 'resolved' | 'needs-info';

export type SourceMode = 'fixture' | 'devvit';

export type ReceptionLabel = {
  id: string;
  name: string;
  description: string;
  matchTerms: string[];
  priority: number;
  templateIds: string[];
};

export type ResponseTemplate = {
  id: string;
  labelId: string;
  title: string;
  body: string;
  tone: 'neutral' | 'firm' | 'empathetic';
  requiresEdit: boolean;
};

export type ConversationPacket = {
  id: string;
  subreddit: string;
  subject: string;
  participant: string;
  state: string;
  lastUpdated: string;
  messageCount: number;
  latestMessage: string;
  source: SourceMode;
};

export type TriageSuggestion = {
  labelId: string;
  confidence: number;
  reasons: string[];
  matchedTerms: string[];
  missingInfo: string[];
};

export type PriorContext = {
  priorActions: string[];
  priorAppeals: string[];
  recentPosts: string[];
  recentComments: string[];
  riskNotes: string[];
};

export type AuditEntry = {
  id: string;
  ticketId: string;
  action: string;
  actor: string;
  createdAt: string;
  note: string;
  externalResult?: string;
};

export type ReceptionTicket = {
  id: string;
  conversationId: string;
  packet: ConversationPacket;
  suggestion: TriageSuggestion;
  priorContext: PriorContext;
  status: TicketStatus;
  slaDueAt: string;
  assignedTo?: string;
  responseDraft: string;
  resolvedAt?: string;
  audit: AuditEntry[];
};

export type ReceptionState = {
  source: SourceMode;
  labels: ReceptionLabel[];
  templates: ResponseTemplate[];
  openTickets: ReceptionTicket[];
  resolvedTickets: ReceptionTicket[];
  activeTicketId?: string;
};

export type ResolveRequest = {
  responseBody: string;
  actor: string;
  sendMode: 'send' | 'prepare';
};

export type ResolutionResult = {
  ticket: ReceptionTicket;
  externalResult: string;
};
