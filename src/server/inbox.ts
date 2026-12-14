import { connectToDatabase } from './db';
import type { BadgeTone } from '@/components/ui/Badge';
import { Message, NOTIFICATION_KINDS, Notification } from './models';

/** '2h ago' / 'Yesterday' / '09 Dec', as the screens write it. */
export function ago(value: Date | string): string {
  const then = new Date(value);
  const mins = Math.round((Date.now() - then.getTime()) / 60000);
  if (mins < 2) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  // Floor, not round: 23h 40m is still 'yesterday', never '24h ago'.
  if (mins < 60 * 24) return `${Math.floor(mins / 60)}h ago`;
  if (mins < 60 * 48) return 'Yesterday';
  return `${String(then.getDate()).padStart(2, '0')} ${then.toLocaleString('en-GB', { month: 'short' })}`;
}

/** '07 Dec · 14:20', as a thread stamps each message. */
function stamp(value: Date | string): string {
  const d = new Date(value);
  return (
    `${String(d.getDate()).padStart(2, '0')} ${d.toLocaleString('en-GB', { month: 'short' })}` +
    ` · ${d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`
  );
}

export type InboxThread = {
  id: string;
  who: string;
  role: string;
  colour: string;
  when: string;
  unread: number;
  preview: string;
  messages: { mine: boolean; when: string; text: string }[];
};

/** Administrators are royal, everyone else gold — the palette the UI uses. */
const COLOUR: Record<string, string> = {
  Administrator: '#2E1065',
  'Verified investor': '#C9961B',
  'Service provider': '#C9961B',
};

/**
 * Groups a user's messages into the conversations the screen lists.
 *
 * A thread key is stored on each message rather than derived from the sender,
 * so a reply stays with what it answers even when the same person writes about
 * two different campaigns.
 */
export async function listThreads(userId: string): Promise<InboxThread[]> {
  await connectToDatabase();

  // Both sides of the conversation, so a reply appears in the thread.
  const messages = await Message.find({ $or: [{ to: userId }, { from: userId }] })
    .sort({ createdAt: 1 })
    .lean();

  const byThread = new Map<string, typeof messages>();
  for (const m of messages) {
    const key = m.thread || String(m._id);
    const list = byThread.get(key) ?? [];
    list.push(m);
    byThread.set(key, list);
  }

  const threads = [...byThread.entries()].map(([id, list]) => {
    const theirs = list.filter((m) => String(m.to) === userId);
    const last = list[list.length - 1];
    const counterpart = theirs[theirs.length - 1] ?? last;
    const role = counterpart.subject || 'Administrator';

    return {
      id,
      who: counterpart.fromLabel,
      role,
      colour: COLOUR[role] ?? '#C9961B',
      when: ago(last.createdAt),
      unread: theirs.filter((m) => !m.read).length,
      preview: last.text.slice(0, 120),
      messages: list.map((m) => ({
        mine: String(m.to) !== userId,
        when: stamp(m.createdAt),
        text: m.text,
      })),
      at: new Date(last.createdAt).getTime(),
    };
  });

  threads.sort((a, b) => b.at - a.at);
  return threads.map(({ at: _at, ...t }) => t);
}

export type Note = {
  id?: string;
  when: string;
  title: string;
  body: string;
  kind: (typeof NOTIFICATION_KINDS)[number];
  tone: BadgeTone;
  unread: boolean;
  href?: string;
};

export async function listNotes(userId: string): Promise<Note[]> {
  await connectToDatabase();
  const items = await Notification.find({ user: userId }).sort({ createdAt: -1 }).limit(100).lean();
  return items.map((n) => ({
    id: String(n._id),
    when: ago(n.createdAt),
    title: n.title,
    body: n.body ?? '',
    kind: n.kind as Note['kind'],
    tone: n.tone as BadgeTone,
    unread: !n.read,
    href: n.href ?? '',
  }));
}
