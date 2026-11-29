import type { ComponentChildren } from 'preact';

/** Deterministic pseudo-random in [0,1) from a string seed. */
export function rand(seed: string, salt = 0) {
  let h = 2166136261 ^ salt;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return ((h >>> 0) % 10000) / 10000;
}

interface Props {
  id: string;
  x: number; y: number; size: number;
  opacity?: number;
  label?: string;
  labelClass?: string;
  tone?: 'light' | 'warm' | 'ghost';
  color?: string;          // planet color (CSS color)
  color2?: string;         // ghost only: second color of the hover fill
  drift?: number;          // px amplitude, 0 = still
  delay?: number;          // ms, entrance stagger
  onClick?: () => void;
  children?: ComponentChildren;
}

/** A floating idea: glowing sphere that drifts, positioned by center point. */
export function Orb({ id, x, y, size, opacity = 1, label, labelClass = '', tone = 'light', color, color2, drift = 10, delay = 0, onClick, children }: Props) {
  const r = (s: number) => `${((rand(id, s) - 0.5) * 2 * drift).toFixed(1)}px`;
  const driftVars = {
    '--dx1': r(1), '--dy1': r(2), '--dx2': r(3), '--dy2': r(4), '--dx3': r(5), '--dy3': r(6),
    '--drift-dur': `${12 + rand(id, 7) * 10}s`, '--drift-delay': `${-rand(id, 8) * 10}s`,
  } as Record<string, string>;

  return (
    <div
      class="node"
      style={{ transform: `translate3d(${x}px, ${y}px, 0)`, opacity, transitionDelay: `${delay}ms`, pointerEvents: opacity < 0.05 ? 'none' : 'auto' }}
    >
      <div class={drift ? 'drift' : ''} style={driftVars}>
        <button
          type="button"
          aria-label={label}
          onClick={(e) => { e.stopPropagation(); onClick?.(); }}
          class="relative flex -translate-x-1/2 -translate-y-1/2 flex-col items-center outline-none"
        >
          <span
            class={`orb block ${tone === 'light' ? '' : tone}`}
            style={{ width: size, height: size, ...(color && tone !== 'warm' && { '--c': color }), ...(color2 && tone !== 'warm' && { '--c2': color2 }) }}
          >
            {tone === 'ghost' && <span class="ghost-fill" />}
          </span>
          {children}
          {label && (
            <span class={`pointer-events-none absolute top-full mt-3 whitespace-nowrap font-serif text-ink/80 transition-all duration-700 ${labelClass}`}>
              {label}
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
