import type { Module } from '../db/schema';
import { Dialogue } from '../ui/Dialogue';

/** Full course script, read straight through: Intro first, then one scene per pivot. */
export function Script({ mod, onClose }: { mod: Module; onClose: () => void }) {
  const scenes = mod.script ?? [];
  return (
    <div class="fixed inset-0 z-40 overflow-y-auto bg-void" onClick={(e) => e.stopPropagation()}>
      <div class="mx-auto max-w-md px-7 pb-24 pt-6">
        <header class="mb-12 text-xs uppercase tracking-[.2em] text-dim">
          <button class="hover:text-ink" onClick={onClose}>← {mod.title}</button>
        </header>
        <h1 class="rise font-serif text-4xl leading-tight">{mod.title}</h1>
        {mod.why && <p class="rise mt-4 font-serif text-lg italic leading-snug text-dim" style={{ animationDelay: '120ms' }}>{mod.why}</p>}
        <div class="mt-14 space-y-16">
          {scenes.map((s) => (
            <section key={s.pivot}>
              <h2 class="mb-6 text-[11px] uppercase tracking-[.3em] text-dim">{s.pivot}</h2>
              <Dialogue turns={s.turns} animate={false} />
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
