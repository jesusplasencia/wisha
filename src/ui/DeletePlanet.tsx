import { useEffect, useRef, useState } from 'preact/hooks';
import { t } from '../i18n';
import type { PlanetColor } from './palette';

/** Type-the-name confirmation before permanently deleting a planet. */
export function DeletePlanet({ title, color, onClose, onConfirm }: {
  title: string; color: PlanetColor; onClose: () => void; onConfirm: () => Promise<void>;
}) {
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const match = typed.trim() === title;

  useEffect(() => {
    input.current?.focus();
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    addEventListener('keydown', esc);
    return () => removeEventListener('keydown', esc);
  }, []);

  const submit = async (e: Event) => {
    e.preventDefault();
    if (!match || busy) return;
    setBusy(true);
    await onConfirm();
  };

  return (
    <div class="veil fixed inset-0 z-50 grid place-items-center bg-black/70 px-5 backdrop-blur-md" onClick={(e) => { e.stopPropagation(); onClose(); }}>
      <form
        class="rise w-full max-w-sm rounded-3xl border border-white/10 bg-[#0b0b0b]/90 p-7 text-center"
        onClick={(e) => e.stopPropagation()}
        onSubmit={submit}
      >
        <span
          class="orb mx-auto mb-6 block h-10 w-10 transition-all duration-700"
          style={{ '--c': color.c, '--c2': color.c2, opacity: match ? 0.25 : 0.6, filter: match ? 'grayscale(1) blur(1px)' : 'none' }}
        />
        <h2 class="font-serif text-2xl leading-snug">
          {t.deleteTitle} <em class="text-ink">{title}</em>
        </h2>
        <p class="mt-3 text-sm leading-relaxed text-dim">{t.deleteWarn}</p>
        <input
          ref={input}
          value={typed}
          onInput={(e) => setTyped(e.currentTarget.value)}
          placeholder={title}
          spellcheck={false}
          autocomplete="off"
          class={`mt-6 w-full border-b bg-transparent pb-2 text-center font-serif text-lg outline-none placeholder:text-dim/35 ${match ? 'border-warm/60 text-warm' : 'border-white/15 text-ink focus:border-white/40'}`}
        />
        <div class="mt-8 flex items-center justify-between text-xs uppercase tracking-[.2em]">
          <button type="button" class="text-dim hover:text-ink" onClick={onClose}>{t.close}</button>
          <button type="submit" disabled={!match || busy} class="text-warm transition-opacity disabled:opacity-30">
            {t.deleteForever}
          </button>
        </div>
      </form>
    </div>
  );
}
