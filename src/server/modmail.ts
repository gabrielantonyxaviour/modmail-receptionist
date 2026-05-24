import { fixtureConversation, fixturePriorContext } from '../shared/fixtures';
import type { ConversationPacket, PriorContext } from '../shared/types';

export type ConversationRead = {
  packet: ConversationPacket;
  priorContext: PriorContext;
};

export interface ModmailClient {
  readConversation(conversationId: string, payload?: unknown): Promise<ConversationRead>;
  reply(conversationId: string, body: string): Promise<string>;
}

export class FixtureModmailClient implements ModmailClient {
  async readConversation(conversationId: string): Promise<ConversationRead> {
    return {
      packet: {
        ...fixtureConversation,
        id: conversationId || fixtureConversation.id,
        source: 'fixture',
      },
      priorContext: fixturePriorContext,
    };
  }

  async reply(conversationId: string): Promise<string> {
    return `fixture:prepared:${conversationId}`;
  }
}

const asRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === 'object' ? (value as Record<string, unknown>) : {};

const asString = (value: unknown, fallback = ''): string => (typeof value === 'string' ? value : fallback);

const collectLatestMessage = (messages: unknown): string => {
  const values = Object.values(asRecord(messages));
  const latest = values
    .map((item) => asRecord(item))
    .sort((a, b) => asString(b.date, '').localeCompare(asString(a.date, '')))[0];
  return asString(latest?.bodyMarkdown, asString(latest?.body, 'No message body available.'));
};

export function packetFromModmailResponse(conversationId: string, response: unknown): ConversationPacket {
  const root = asRecord(response);
  const conversation = asRecord(root.conversation);
  const user = asRecord(root.user);
  const participant = asRecord(conversation.participant);
  const subreddit = asRecord(conversation.subreddit);
  const latestMessage = collectLatestMessage(conversation.messages);

  return {
    id: asString(conversation.id, conversationId),
    subreddit: asString(subreddit.displayName, 'unknown-subreddit'),
    subject: asString(conversation.subject, 'Untitled modmail conversation'),
    participant:
      asString(participant.name) ||
      asString(user.name) ||
      asString(participant.displayName) ||
      'unknown-user',
    state: asString(conversation.state, 'unknown'),
    lastUpdated: asString(conversation.lastUpdated, new Date().toISOString()),
    messageCount: Number(conversation.numMessages ?? Object.keys(asRecord(conversation.messages)).length ?? 0),
    latestMessage,
    source: 'devvit',
  };
}

export function priorContextFromModmailResponse(response: unknown): PriorContext {
  const root = asRecord(response);
  const recentComments = Object.values(asRecord(root.recentComments ?? root.comments)).map((item) =>
    asString(asRecord(item).body, 'Recent comment available in ModMail API response.'),
  );
  const recentPosts = Object.values(asRecord(root.recentPosts ?? root.posts)).map((item) =>
    asString(asRecord(item).title, 'Recent post available in ModMail API response.'),
  );

  return {
    priorActions: ['ModMail API response attached to ticket for moderator review.'],
    priorAppeals: ['Prior modmail conversations are available through reddit.modMail.getUserConversations when returned.'],
    recentPosts: recentPosts.length ? recentPosts.slice(0, 3) : ['No recent posts returned by ModMail API.'],
    recentComments: recentComments.length ? recentComments.slice(0, 3) : ['No recent comments returned by ModMail API.'],
    riskNotes: ['Live Devvit context; moderator must approve any response before sending.'],
  };
}
