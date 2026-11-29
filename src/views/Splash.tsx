import { useEffect, useState } from 'preact/hooks';

/** Black screen, "Wisha" draws itself, fills, dissolves. Tap to skip. */
export function Splash({ ready, onDone }: { ready: Promise<unknown>; onDone: () => void }) {
  const [fontReady, setFontReady] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    document.fonts.load('120px "Instrument Serif"').finally(() => setFontReady(true));
  }, []);

  useEffect(() => {
    if (!fontReady) return;
    const t = setTimeout(() => ready.then(() => setLeaving(true)), 2300);
    return () => clearTimeout(t);
  }, [fontReady]);

  useEffect(() => {
    if (!leaving) return;
    const t = setTimeout(onDone, 700);
    return () => clearTimeout(t);
  }, [leaving]);

  return (
    <div
      class={`fixed inset-0 grid place-items-center bg-void ${leaving ? 'splash-out' : ''}`}
      onClick={() => ready.then(() => setLeaving(true))}
    >
      {fontReady && (
        <svg viewBox="0 0 300 120" class="w-[min(70vw,420px)]" aria-label="Wisha" role="img">
          <text x="150" y="82" text-anchor="middle" class="splash-word font-serif" style={{ fontSize: '96px' }}>
            Wisha
          </text>
        </svg>
      )}
    </div>
  );
}
