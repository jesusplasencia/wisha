import { db, type Node } from '../db/schema';
import { SESSION_QUESTIONS } from './config';

export interface Question { node: Node; prompt: string; truth: string }

const shuffle = <T,>(a: T[]) => {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
};

/** Pivots to quiz: confused first, then never-reviewed/due, then the ones already solid. */
export async function buildQueue(moduleId?: string, limit = SESSION_QUESTIONS): Promise<Question[]> {
  const modules = (await db.modules.filter((m) => !m.deleted).toArray());
  const title = new Map(modules.map((m) => [m.id, m.title]));
  const pool = (await db.nodes.toArray()).filter((n) => title.has(n.moduleId) && (!moduleId || n.moduleId === moduleId));
  const now = Date.now();
  const group = (n: Node) => (n.confused ? 0 : n.due <= now ? 1 : 2);
  const pivots = pool.filter((n) => n.tag === 'K' && n.label);

  return [0, 1, 2]
    .flatMap((g) => shuffle(pivots.filter((p) => group(p) === g)))
    .slice(0, limit)
    .map((node) => {
      const sats = pool.filter((n) => n.moduleId === node.moduleId && n.pivot === node.label && (n.tag === '!' || n.tag === '~'));
      return {
        node,
        prompt: `${title.get(node.moduleId)}: explain "${node.label}" in twenty seconds.`,
        truth: [node.text, ...sats.map((s) => `- ${s.text}`)].join('\n'),
      };
    });
}
