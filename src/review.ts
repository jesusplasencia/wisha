import { db, type Node } from './db/schema';

const DAY = 86_400_000;

/** Simplified SM-2: confused => due again today; recalled => interval grows with ease. */
export async function review(n: Node, confused: boolean) {
  const ease = Math.max(1.3, n.ease + (confused ? -0.3 : 0.1));
  const prevDays = n.lastReviewed ? Math.max(1, (n.due - n.lastReviewed) / DAY) : 1;
  const interval = confused ? 0 : Math.round(prevDays * ease);
  const patch = { confused, ease, lastReviewed: Date.now(), due: Date.now() + interval * DAY };
  await db.nodes.update(n.id, patch);
  return { ...n, ...patch };
}
