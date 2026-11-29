import { useMemo, useState } from 'preact/hooks';
import { ingestLocalNotes } from './ingest/local';
import { exportObsidian } from './export/obsidian';
import { Splash } from './views/Splash';
import { Universe } from './views/Universe';
import { Feed } from './views/Feed';

export function App() {
  const [screen, setScreen] = useState<'splash' | 'universe' | 'feed'>('splash');
  const ready = useMemo(() => ingestLocalNotes().then((r) => r.warnings.forEach((w) => console.warn('[wisha]', w))), []);

  const download = async () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(await exportObsidian());
    a.download = 'wisha-vault.zip';
    a.click();
  };

  if (screen === 'splash') return <Splash ready={ready} onDone={() => setScreen('universe')} />;
  if (screen === 'feed') return <Feed onClose={() => setScreen('universe')} />;
  return <Universe onFeed={() => setScreen('feed')} onExport={download} />;
}
