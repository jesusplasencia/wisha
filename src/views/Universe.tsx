import { useEffect, useMemo, useState } from 'preact/hooks';
import { db, type Module, type Node } from '../db/schema';
import { MAX_KEY_IDEAS } from '../ingest/parser';
import { deleteModule } from '../ingest/local';
import { review } from '../review';
import { Orb } from '../ui/Orb';
import { NewPlanet } from '../ui/NewPlanet';
import { Dialogue } from '../ui/Dialogue';
import { Script } from './Script';
import { DeletePlanet } from '../ui/DeletePlanet';
import { draftColor, planetColor, type PlanetColor } from '../ui/palette';
import { t } from '../i18n';

type Level = { moduleId?: string; pivotId?: string };

function useViewport() {
  const [s, setS] = useState({ W: innerWidth, H: innerHeight });
  useEffect(() => {
    const on = () => setS({ W: innerWidth, H: innerHeight });
    addEventListener('resize', on);
    return () => removeEventListener('resize', on);
  }, []);
  return s;
}

/** One continuous scene: universe of ideas → focused module (pivot) → focused pivot with satellites. */
export function Universe({ onFeed, onCoach, onExport }: { onFeed: () => void; onCoach: () => void; onExport: () => void }) {
  const { W, H } = useViewport();
  const [modules, setModules] = useState<Module[]>([]);
  const [nodes, setNodes] = useState<Node[]>([]);
  const [lv, setLv] = useState<Level>(history.state?.wisha ?? {});
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [reading, setReading] = useState(false);

  useEffect(() => {
    load();
    if (!history.state?.wisha) history.replaceState({ wisha: {} }, '');
    const pop = (e: PopStateEvent) => setLv(e.state?.wisha ?? {});
    addEventListener('popstate', pop);
    return () => removeEventListener('popstate', pop);
  }, []);

  const load = () => { db.modules.filter((x) => !x.deleted).toArray().then(setModules); db.nodes.toArray().then(setNodes); };
  const colorOf = (mod: Module, i: number): PlanetColor => {
    if (mod.color) return mod.color;
    const c = planetColor(mod.colorIdx ?? i);
    return { c, c2: c };
  };
  const nextIdx = modules.reduce((mx, mod, i) => Math.max(mx, (mod.colorIdx ?? i) + 1), 0);
  // Drawn once per new planet: what you preview on hover is exactly what gets saved.
  const draft = useMemo(() => draftColor(nextIdx, modules.map((mod, i) => colorOf(mod, i).c)), [nextIdx, modules.length]);

  const go = (next: Level) => { history.pushState({ wisha: next }, ''); setLv(next); };
  const back = () => { if (lv.moduleId) history.back(); };

  const cx = W / 2, cy = H / 2, m = Math.min(W, H);
  const focused = modules.find((x) => x.id === lv.moduleId);

  const pivotsOf = (id: string) =>
    nodes.filter((n) => n.moduleId === id && n.tag === 'K').sort((a, b) => a.order - b.order).slice(0, MAX_KEY_IDEAS);
  const pivots = useMemo(() => (focused ? pivotsOf(focused.id) : []), [focused, nodes]);
  const pivot = pivots.find((p) => p.id === lv.pivotId);
  const satellites = pivot
    ? nodes.filter((n) => n.moduleId === pivot.moduleId && n.pivot === pivot.label && n.tag !== 'margin')
    : [];

  const scene = pivot ? focused?.script?.find((s) => s.pivot.toLowerCase() === pivot.label?.toLowerCase()) : undefined;
  const notesBlock = pivot && (
    <>
      <p class="rise mt-4 text-center text-[15px] leading-relaxed text-ink/75" style={{ animationDelay: '120ms' }}>{pivot.text}</p>
      {satellites.length > 0 && (
        <ul class="mt-8 space-y-3">
          {satellites.map((s, j) => (
            <li key={s.id} class="rise flex gap-3 text-sm leading-relaxed text-ink/65" style={{ animationDelay: `${240 + j * 70}ms` }}>
              <span class="mt-2 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: s.tag === '~' ? 'var(--color-cold)' : 'var(--color-warm)' }} />
              {s.text}
            </li>
          ))}
        </ul>
      )}
    </>
  );

  // Level 0 layout: golden-angle spiral around center.
  const homePos = (i: number, count: number) => {
    if (count === 1) return { x: cx, y: cy - m * 0.04 };
    const a = i * 2.39996 - Math.PI / 2, r = m * 0.17 * Math.sqrt(i + 0.6);
    return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r * 0.9 };
  };
  const R = Math.min(W * 0.36, H * 0.3);
  const orbitPos = (i: number, n: number) => {
    const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
    return { x: cx + Math.cos(a) * R, y: cy + Math.sin(a) * R };
  };
  const pivotTop = H * 0.27;

  const setNode = (n: Node) => setNodes((all) => all.map((x) => (x.id === n.id ? n : x)));

  return (
    <div class="fixed inset-0 select-none overflow-hidden bg-void" onClick={back}>
      {/* faint star dust */}
      <div class="pointer-events-none absolute inset-0 opacity-40" style={{ background: 'radial-gradient(ellipse at 50% 45%, rgba(242,237,230,.05), transparent 60%)' }} />

      {/* Header for focused levels */}
      {focused && (
        <button
          key={focused.id}
          class="rise absolute inset-x-0 top-6 z-10 mx-auto w-fit px-4 font-serif text-lg italic text-dim transition-colors hover:text-ink"
          onClick={(e) => { e.stopPropagation(); lv.pivotId ? history.back() : back(); }}
        >
          {focused.title}
        </button>
      )}

      {/* Why I'm studying this course */}
      {focused && !pivot && focused.why && (
        <p
          key={`why-${focused.id}`}
          class="rise pointer-events-none absolute inset-x-0 top-[4.25rem] mx-auto max-w-sm px-7 text-center font-serif text-[15px] italic leading-snug text-dim"
          style={{ animationDelay: '400ms' }}
        >
          {focused.why}
        </p>
      )}

      {/* Light threads from the pivot point to its pivots */}
      {focused && !pivot && (
        <svg key={focused.id} class="pointer-events-none absolute inset-0 h-full w-full">
          {pivots.map((_, i) => {
            const p = orbitPos(i, pivots.length);
            const d = Math.hypot(p.x - cx, p.y - cy), ux = (p.x - cx) / d, uy = (p.y - cy) / d;
            return (
              <line
                x1={cx + ux * 76} y1={cy + uy * 76} x2={p.x - ux * 22} y2={p.y - uy * 22}
                stroke="rgba(242,237,230,.13)" stroke-width="1" class="line" style={{ animationDelay: `${300 + i * 90}ms` }}
              />
            );
          })}
        </svg>
      )}

      {/* Modules: ideas floating in the void */}
      {modules.map((mod, i) => {
        const home = homePos(i, modules.length);
        const isFocus = mod.id === lv.moduleId;
        const k = Math.min(pivotsOf(mod.id).length, MAX_KEY_IDEAS);
        const pos = !focused ? home : isFocus ? (pivot ? { x: cx, y: 84 } : { x: cx, y: cy }) : home;
        const size = !focused ? 64 + k * 6 : isFocus ? (pivot ? 14 : 128) : 40;
        return (
          <Orb
            key={mod.id} id={mod.id} x={pos.x} y={pos.y} size={size} color={colorOf(mod, i).c} color2={colorOf(mod, i).c2}
            opacity={!focused ? 1 : isFocus ? (pivot ? 0.6 : 1) : 0}
            drift={isFocus ? 4 : 12}
            label={!focused ? mod.title : undefined}
            labelClass="text-base"
            onClick={() => (isFocus ? (pivot ? history.back() : back()) : go({ moduleId: mod.id }))}
          />
        );
      })}

      {/* Ghost orb: room for a new course */}
      {!focused && (
        <Orb
          id="new" x={modules.length ? cx + m * 0.3 : cx} y={modules.length ? cy + m * 0.32 : cy} size={34}
          tone="ghost" color={draft.c} color2={draft.c2} drift={8} label="+" labelClass="text-dim text-sm"
          onClick={() => setCreating(true)}
        />
      )}

      {/* Pivots orbiting the focused idea */}
      {pivots.map((p, i) => {
        const o = orbitPos(i, pivots.length);
        const isFocus = p.id === lv.pivotId;
        const pos = isFocus ? { x: cx, y: pivotTop } : o;
        return (
          <Orb
            key={p.id} id={p.id} x={pos.x} y={pos.y}
            size={isFocus ? 72 : 30}
            opacity={pivot ? (isFocus ? 1 : 0) : 1}
            tone={p.confused ? 'warm' : 'light'}
            color={focused ? colorOf(focused, modules.indexOf(focused)).c : undefined}
            color2={focused ? colorOf(focused, modules.indexOf(focused)).c2 : undefined}
            drift={isFocus ? 3 : 7}
            delay={pivot ? 0 : 250 + i * 90}
            label={isFocus ? undefined : p.label}
            labelClass="text-[15px] tracking-wide"
            onClick={() => (isFocus ? history.back() : go({ moduleId: p.moduleId, pivotId: p.id }))}
          >
            {/* satellites circling the focused pivot */}
            {isFocus && satellites.length > 0 && (
              <span class="orbit pointer-events-none absolute left-1/2 top-1/2 h-0 w-0" style={{ '--orbit-dur': '48s' } as Record<string, string>}>
                {satellites.map((s, j) => {
                  const a = (j / satellites.length) * Math.PI * 2;
                  return (
                    <span
                      key={s.id}
                      class="absolute h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
                      style={{ left: Math.cos(a) * 64, top: Math.sin(a) * 64, background: s.tag === '~' ? 'var(--color-cold)' : 'var(--color-warm)', boxShadow: '0 0 8px currentColor' }}
                    />
                  );
                })}
              </span>
            )}
          </Orb>
        );
      })}

      {/* Focused pivot: its words, its satellites, one-tap review */}
      {pivot && (
        <div
          key={pivot.id}
          class="absolute inset-x-0 bottom-0 mx-auto max-w-md overflow-y-auto px-7 pb-10"
          style={{ top: pivotTop + 92 }}
          onClick={(e) => e.stopPropagation()}
        >
          <h2 class="rise text-center font-serif text-4xl">{pivot.label}</h2>
          {scene ? (
            <>
              <div class="mt-8"><Dialogue turns={scene.turns} delay={120} /></div>
              <details class="mt-10">
                <summary class="cursor-pointer text-center text-xs uppercase tracking-[.2em] text-dim hover:text-ink">{t.notes}</summary>
                {notesBlock}
              </details>
            </>
          ) : notesBlock}
          <div class="rise mt-10 flex justify-center gap-8 text-xs uppercase tracking-[.2em]" style={{ animationDelay: '400ms' }}>
            <button class={pivot.confused ? 'text-warm' : 'text-dim hover:text-warm'} onClick={async () => setNode(await review(pivot, true))}>{t.confused}</button>
            <button class="text-dim hover:text-ink" onClick={async () => setNode(await review(pivot, false))}>{t.reviewed}</button>
          </div>
        </div>
      )}

      {/* Script + trash: only inside an idea, not on a pivot */}
      {focused && !pivot && (
        <div
          key={`bar-${focused.id}`}
          class="rise absolute bottom-8 left-1/2 flex -translate-x-1/2 items-center gap-6 text-xs uppercase tracking-[.2em] text-dim"
          style={{ animationDelay: '700ms' }}
          onClick={(e) => e.stopPropagation()}
        >
          {focused.script?.length ? (
            <button class="p-3 hover:text-ink" onClick={() => setReading(true)}>{t.script}</button>
          ) : null}
          <button aria-label={t.trash} class="p-3 transition-colors hover:text-warm" onClick={() => setDeleting(true)}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">
              <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />
            </svg>
          </button>
        </div>
      )}

      {reading && focused && <Script mod={focused} onClose={() => setReading(false)} />}

      {deleting && focused && (
        <DeletePlanet
          title={focused.title}
          color={colorOf(focused, modules.indexOf(focused))}
          onClose={() => setDeleting(false)}
          onConfirm={async () => {
            await deleteModule(focused.id);
            setDeleting(false);
            history.back();
            load();
          }}
        />
      )}

      {creating && (
        <NewPlanet color={draft} onClose={() => setCreating(false)} onCreated={() => { setCreating(false); load(); }} />
      )}

      {/* Quiet corners */}
      {!focused && (
        <>
          <div class="rise absolute right-6 top-6 flex gap-5 text-xs uppercase tracking-[.2em] text-dim" onClick={(e) => e.stopPropagation()}>
            <button class="hover:text-ink" onClick={onCoach}>{t.coach}</button>
            <button class="hover:text-ink" onClick={onFeed}>{t.feed}</button>
            <button class="hover:text-ink" onClick={onExport}>{t.export}</button>
          </div>
          <p class="rise pointer-events-none absolute inset-x-0 bottom-8 text-center font-serif text-sm italic text-dim" style={{ animationDelay: '600ms' }}>
            {modules.length ? t.touch : t.empty}
          </p>
        </>
      )}
    </div>
  );
}
