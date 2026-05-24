import type { ConversationPacket, PriorContext, ReceptionLabel, ResponseTemplate } from './types';

export const defaultLabels: ReceptionLabel[] = [
  {
    id: 'appeal-temp-ban',
    name: 'Appeal after temp ban',
    description: 'A user is asking why a temporary ban or removal happened and wants the team to review it.',
    matchTerms: ['ban', 'temp ban', 'appeal', 'why was i banned', 'review'],
    priority: 1,
    templateIds: ['appeal-review'],
  },
  {
    id: 'clarification-request',
    name: 'Rule clarification',
    description: 'A user is trying to understand a rule before posting again.',
    matchTerms: ['rule', 'clarify', 'allowed', 'can i post', 'guideline'],
    priority: 2,
    templateIds: ['clarify-rule'],
  },
  {
    id: 'report-followup',
    name: 'Report follow-up',
    description: 'A reporter wants to know whether the team acted on a previous report.',
    matchTerms: ['report', 'harassment', 'spam', 'follow up', 'ignored'],
    priority: 3,
    templateIds: ['report-followup'],
  },
];

export const defaultTemplates: ResponseTemplate[] = [
  {
    id: 'appeal-review',
    labelId: 'appeal-temp-ban',
    title: 'Appeal review acknowledgment',
    tone: 'empathetic',
    requiresEdit: true,
    body:
      'Thanks for writing in. We reviewed the action and the context around it. The temporary ban was tied to Rule 2: keep claims sourced and avoid personal attacks. If you can confirm you understand that rule, we can shorten the remaining ban window.',
  },
  {
    id: 'clarify-rule',
    labelId: 'clarification-request',
    title: 'Rule clarification',
    tone: 'neutral',
    requiresEdit: false,
    body:
      'Thanks for checking first. The short version: this is allowed when it includes a reliable source and avoids editorialized claims. If you want, repost with that context and we can review it normally.',
  },
  {
    id: 'report-followup',
    labelId: 'report-followup',
    title: 'Report follow-up',
    tone: 'firm',
    requiresEdit: true,
    body:
      'Thanks for the report. We cannot share every enforcement detail, but the team reviewed the thread and took the action available under the subreddit rules. Please continue reporting new issues instead of escalating in-thread.',
  },
];

export const fixtureConversation: ConversationPacket = {
  id: 'modmail-fixture-appeal-001',
  subreddit: 'science',
  subject: 'Appeal: why was I temp banned?',
  participant: 'u/coldplasma42',
  state: 'new',
  lastUpdated: '2026-05-21T00:58:00.000Z',
  messageCount: 3,
  latestMessage:
    'I was temp banned after replying in the climate thread. I thought my source was allowed. Can someone review this and tell me what I need to change?',
  source: 'fixture',
};

export const fixturePriorContext: PriorContext = {
  priorActions: [
    '2026-05-17: comment removed for unsourced medical claim',
    '2026-05-18: warning sent for personal attack in megathread',
    '2026-05-20: temporary ban issued for repeated Rule 2 issue',
  ],
  priorAppeals: ['2026-05-18: prior clarification request resolved with sourcing template'],
  recentPosts: ['No recent posts in subreddit'],
  recentComments: [
    'Climate thread reply disputed source quality',
    'Follow-up comment acknowledged one source was a blog repost',
  ],
  riskNotes: ['User appears responsive to specific repair instructions; avoid escalating tone.'],
};
