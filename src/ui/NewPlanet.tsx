import { useEffect, useRef, useState } from 'preact/hooks';
import { createCourse } from '../ingest/local';
import { t } from '../i18n';
import type { PlanetColor } from './palette';

/** Centered modal to birth a new planet (course). Notes are optional. */
export function NewPlanet({ color, onClose, onCreated }: { color: PlanetColor; onClose: () => void; onCreated: () => void }) {
  const [name, setName] = useState('');
  const [notes, setNotes] = useState('');
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    input.current?.focus();
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    addEventListener('keydown', esc);
    return () => removeEventListener('keydown', esc);
  }, []);

  const submit = async (e: Event) => {
    e.preventDefault();
    if (!name.trim()) return;
    await createCourse(name.trim(), notes, color);
    onCreated();
  };

  return (
    <div class="veil fixed inset-0 z-50 grid place-items-center bg-black/70 px-5 backdrop-blur-md" onClick={(e) => { e.stopPropagation(); onClose(); }}>
      <form
        class="rise w-full max-w-sm rounded-3xl border border-white/10 bg-[#0b0b0b]/90 p-7 shadow-2xl"
        style={{ boxShadow: `0 0 120px -20px color-mix(in srgb, ${color.c} 35%, transparent)` }}
        onClick={(e) => e.stopPropagation()}
        onSubmit={submit}
      >
        <span class="orb mx-auto mb-6 block h-14 w-14" style={{ '--c': color.c, '--c2': color.c2 }} />
        <input
          ref={input}
          value={name}
          onInput={(e) => setName(e.currentTarget.value)}
          placeholder={t.newName}
          class="w-full border-b border-white/15 bg-transparent pb-2 text-center font-serif text-2xl text-ink outline-none placeholder:text-dim/60 focus:border-white/40"
        />
        <textarea
          value={notes}
          onInput={(e) => setNotes(e.currentTarget.value)}
          placeholder={t.newNotes}
          rows={4}
          class="mt-6 w-full resize-none rounded-xl bg-white/[.03] p-3 text-sm leading-relaxed text-ink/85 outline-none placeholder:text-dim/50 focus:bg-white/[.05]"
        />
        <div class="mt-6 flex items-center justify-between text-xs uppercase tracking-[.2em]">
          <button type="button" class="text-dim hover:text-ink" onClick={onClose}>{t.cancel}</button>
          <button type="submit" disabled={!name.trim()} class="text-ink transition-opacity disabled:opacity-30">{t.create}</button>
        </div>
      </form>
    </div>
  );
}
