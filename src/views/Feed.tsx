import { useEffect, useState } from 'preact/hooks';
import { db, type Node } from '../db/schema';
import { review } from '../review';
import { t } from '../i18n';

/** Daily review: confused ideas first, then due ones. Text on black, nothing else. */
export function Feed({ onClose }: { onClose: () => void }) {
  const [cards, setCards] = useState<Node[]>([]);

  const load = async () => {
    const all = await db.nodes.filter((n) => n.tag !== 'margin' && (n.confused || n.due <= Date.now())).toArray();
    setCards(all.sort((a, b) => Number(b.confused) - Number(a.confused) || a.due - b.due));
  };
  useEffect(() => { load(); }, []);

  const mark = async (n: Node, confused: boolean) => { await review(n, confused); load(); };
  const dot = (n: Node) => (n.tag === '~' ? 'var(--color-cold)' : n.tag === 'K' ? 'var(--color-ink)' : 'var(--color-warm)');

  return (
    <div class="fixed inset-0 overflow-y-auto bg-void">
      <div class="mx-auto max-w-md px-7 pb-24 pt-6">
        <header class="mb-14 flex items-center justify-between text-xs uppercase tracking-[.2em] text-dim">
          <button class="hover:text-ink" onClick={onClose}>← {t.universe}</button>
          <span>{cards.length}</span>
        </header>
        {!cards.length && <p class="pt-24 text-center font-serif text-lg italic text-dim">{t.nothing}</p>}
        <ul class="space-y-14">
          {cards.map((n, i) => (
            <li key={n.id} class="rise" style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }}>
              <div class="mb-3 flex items-center gap-2 text-[11px] uppercase tracking-[.2em] text-dim">
                <span class="h-1.5 w-1.5 rounded-full" style={{ background: dot(n) }} />
                {n.label ?? n.pivot ?? t.tags[n.tag]}
              </div>
              <p class="font-serif text-2xl leading-snug">{n.text}</p>
              <div class="mt-4 flex gap-6 text-xs uppercase tracking-[.2em]">
                <button class={n.confused ? 'text-warm' : 'text-dim hover:text-warm'} onClick={() => mark(n, true)}>{t.confused}</button>
                <button class="text-dim hover:text-ink" onClick={() => mark(n, false)}>{t.reviewed}</button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
