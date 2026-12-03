import type { Turn } from '../db/schema';
import { t } from '../i18n';

/** A two-voice conversation: ME explains in my own words, WISHA answers and asks why. */
export function Dialogue({ turns, delay = 0, animate = true }: { turns: Turn[]; delay?: number; animate?: boolean }) {
  return (
    <ol class="space-y-5">
      {turns.map((turn, i) => {
        const me = turn.who === 'me';
        return (
          <li key={i} class={animate ? 'rise' : ''} style={animate ? { animationDelay: `${delay + i * 140}ms` } : undefined}>
            <span class="text-[10px] uppercase tracking-[.3em]" style={{ color: me ? 'var(--color-warm)' : 'var(--color-cold)' }}>
              {me ? t.me : t.wisha}
            </span>
            <p class={me ? 'mt-1 text-[15px] leading-relaxed text-ink/90' : 'mt-1 font-serif text-lg italic leading-snug text-ink/70'}>
              {turn.text}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
