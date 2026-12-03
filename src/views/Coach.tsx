import { useEffect, useRef, useState } from 'preact/hooks';
import { db, type Module } from '../db/schema';
import { review } from '../review';
import { coachStatus, type CoachStatus } from '../coach/api';
import { grade, type Verdict } from '../coach/grade';
import { buildQueue, type Question } from '../coach/questions';
import { loadPrefs, savePrefs, OPENAI_VOICES, QUESTION_SECONDS, type Prefs } from '../coach/config';
import { speak, startListening, stopSpeaking, type Listener } from '../coach/speech';
import { t } from '../i18n';

type Phase = 'ask' | 'listen' | 'grading' | 'result' | 'done';
type Kind = Verdict['verdict'];

const COLORS: Record<Kind, string> = { right: 'var(--color-cold)', partial: '#f2c46d', wrong: 'var(--color-warm)' };
const WORDS: Record<Kind, string> = { right: 'Right', partial: 'Partly', wrong: 'Not quite' };

/** Voice partner: asks about a pivot, listens for ~20 s, grades against YOUR notes, speaks the verdict. */
export function Coach({ onClose }: { onClose: () => void }) {
  const [status, setStatus] = useState<CoachStatus | null | undefined>(undefined);
  const [modules, setModules] = useState<Module[]>([]);
  const [moduleId, setModuleId] = useState('');
  const [queue, setQueue] = useState<Question[]>([]);
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState<Phase>('ask');
  const [live, setLive] = useState('');
  const [typed, setTyped] = useState('');
  const [secs, setSecs] = useState(QUESTION_SECONDS);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [results, setResults] = useState<{ label: string; verdict: Kind }[]>([]);
  const [error, setError] = useState('');
  const [speaking, setSpeaking] = useState(false);
  const [prefs, setPrefs] = useState<Prefs>(loadPrefs);

  const rec = useRef<Listener | null>(null);
  const timer = useRef(0);
  const liveRef = useRef('');
  const finishing = useRef(false);
  const spk = useRef(0);
  const askedFor = useRef('');
  const q = queue[idx];

  const talk = async (text: string, p: Prefs = prefs) => {
    const id = ++spk.current;
    setSpeaking(true);
    const warn = await speak(text, p.mode, p.voice);
    if (id === spk.current) setSpeaking(false);
    if (warn) setError(warn);
  };
  const silence = () => { spk.current++; stopSpeaking(); setSpeaking(false); };

  useEffect(() => {
    coachStatus().then(setStatus);
    db.modules.filter((m) => !m.deleted).toArray().then(setModules);
    return () => { stopSpeaking(); rec.current?.abort(); clearInterval(timer.current); };
  }, []);

  useEffect(() => {
    if (!status?.chat) return;
    buildQueue(moduleId || undefined).then((qs) => {
      askedFor.current = '';
      setQueue(qs); setIdx(0); setResults([]); setVerdict(null); setError('');
      setPhase(qs.length ? 'ask' : 'done');
    });
  }, [status, moduleId]);

  // Say each new question out loud once.
  useEffect(() => {
    if (phase !== 'ask' || !q) return;
    const key = `${q.node.id}:${idx}`;
    if (askedFor.current === key) return;
    askedFor.current = key;
    talk(q.prompt);
  }, [phase, idx, queue]);

  const submit = async (answer: string) => {
    const cur = queue[idx];
    if (!cur) return;
    if (!answer.trim()) { setError("I didn't catch anything. Tap the orb and try again, or type it."); setPhase('ask'); return; }
    setPhase('grading'); setError(''); setTyped('');
    try {
      const v = await grade({ question: cur.prompt, truth: cur.truth, answer });
      setVerdict(v);
      await review(cur.node, v.verdict !== 'right');
      await db.attempts.add({
        id: crypto.randomUUID(), nodeId: cur.node.id, scenario: cur.prompt,
        transcript: answer, verdict: JSON.stringify(v), createdAt: Date.now(),
      });
      setResults((r) => [...r, { label: cur.node.label ?? '', verdict: v.verdict }]);
      setPhase('result');
      talk(v.spoken);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.');
      setPhase('ask');
    }
  };

  const finish = async () => {
    if (finishing.current) return;
    finishing.current = true;
    clearInterval(timer.current);
    const text = (await rec.current?.stop()) || liveRef.current;
    rec.current = null;
    submit(text);
  };

  const begin = () => {
    silence();
    setError(''); setLive(''); liveRef.current = ''; finishing.current = false;
    const l = startListening((txt) => { liveRef.current = txt; setLive(txt); }, setError);
    if (!l) { setError('This browser has no speech recognition. Type your answer below (Edge or Chrome work best).'); return; }
    rec.current = l;
    setPhase('listen');
    setSecs(QUESTION_SECONDS);
    const t0 = Date.now();
    timer.current = window.setInterval(() => {
      const left = QUESTION_SECONDS - Math.floor((Date.now() - t0) / 1000);
      setSecs(Math.max(0, left));
      if (left <= 0) finish();
    }, 250);
  };

  const next = () => {
    silence(); setVerdict(null); setLive(''); setError('');
    if (idx + 1 >= queue.length) { setPhase('done'); return; }
    setIdx(idx + 1); setPhase('ask');
  };

  const update = (p: Prefs) => { setPrefs(p); savePrefs(p); talk('Good evening. Shall we begin?', p); };
  const cycleMode = () => {
    if (!status?.tts) return setError('OpenAI voice needs OPENAI_API_KEY in .env.local.');
    update({ ...prefs, mode: prefs.mode === 'browser' ? 'openai' : 'browser' });
  };
  const cycleVoice = () => {
    const i = OPENAI_VOICES.indexOf(prefs.voice as (typeof OPENAI_VOICES)[number]);
    update({ ...prefs, voice: OPENAI_VOICES[(i + 1) % OPENAI_VOICES.length] });
  };

  const total = queue.length;
  const right = results.filter((r) => r.verdict === 'right').length;
  const hint = phase === 'ask' ? t.coachTap : phase === 'listen' ? `0:${String(secs).padStart(2, '0')} · ${t.coachDone}` : phase === 'grading' ? t.coachThinking : '';

  return (
    <div class="fixed inset-0 flex flex-col bg-void">
      <header class="flex items-center justify-between gap-4 px-6 pt-6 text-xs uppercase tracking-[.2em] text-dim">
        <button class="hover:text-ink" onClick={onClose}>← {t.universe}</button>
        <div class="flex items-center gap-5">
          <select
            class="max-w-[9rem] truncate bg-transparent uppercase tracking-[.2em] outline-none hover:text-ink"
            value={moduleId}
            onChange={(e) => setModuleId(e.currentTarget.value)}
          >
            <option class="bg-black" value="">{t.allModules}</option>
            {modules.map((m) => <option class="bg-black" value={m.id}>{m.title}</option>)}
          </select>
          <button class="hover:text-ink" onClick={cycleMode}>{prefs.mode === 'openai' ? 'openai' : 'browser'}</button>
          {prefs.mode === 'openai' && <button class="hover:text-ink" onClick={cycleVoice}>{prefs.voice}</button>}
        </div>
      </header>

      <main class="flex flex-1 flex-col items-center justify-center overflow-y-auto px-7 py-8 text-center">
        {status === undefined && <p class="font-serif italic text-dim">…</p>}
        {status === null && <p class="max-w-sm font-serif text-lg italic text-dim">{t.coachDev}</p>}
        {status && !status.chat && <p class="max-w-sm font-serif text-lg italic text-dim">{t.coachKey}</p>}

        {status?.chat && phase !== 'done' && q && (
          <>
            <p class="text-[11px] uppercase tracking-[.25em] text-dim">{idx + 1} / {total}</p>
            <h2 key={`${q.node.id}:${idx}`} class="rise mt-6 max-w-md font-serif text-3xl leading-snug">{q.prompt}</h2>
            <button
              aria-label="Answer"
              class="mt-10 outline-none"
              disabled={phase === 'grading' || phase === 'result'}
              onClick={phase === 'ask' ? begin : phase === 'listen' ? finish : undefined}
            >
              <span
                class={`orb block h-28 w-28 ${phase === 'listen' || speaking ? 'pulse' : ''}`}
                style={{ '--c': verdict ? COLORS[verdict.verdict] : '#c8b48a' }}
              />
            </button>
            <p class="mt-6 h-5 text-xs uppercase tracking-[.2em] text-dim">{hint}</p>

            {(phase === 'listen' || phase === 'grading') && (
              <p class="mt-4 min-h-[3rem] max-w-md font-serif text-lg italic text-ink/60">{live}</p>
            )}

            {phase === 'ask' && (
              <form
                class="mt-8 w-full max-w-sm"
                onSubmit={(e) => { e.preventDefault(); if (typed.trim()) submit(typed); }}
              >
                <input
                  value={typed}
                  onInput={(e) => setTyped(e.currentTarget.value)}
                  placeholder={t.coachType}
                  class="w-full border-b border-white/10 bg-transparent pb-2 text-center text-sm text-ink outline-none placeholder:text-dim/50 focus:border-white/30"
                />
              </form>
            )}

            {phase === 'result' && verdict && (
              <div class="rise mt-2 max-w-md">
                <p class="font-serif text-3xl" style={{ color: COLORS[verdict.verdict] }}>{WORDS[verdict.verdict]}</p>
                <p class="mt-3 font-serif text-lg italic text-ink/80">{verdict.spoken}</p>
                {verdict.verdict !== 'right' && verdict.correction && (
                  <p class="mt-4 text-sm leading-relaxed text-dim">{verdict.correction}</p>
                )}
                <div class="mt-8 flex justify-center gap-8 text-xs uppercase tracking-[.2em]">
                  <button class="text-dim hover:text-ink" onClick={() => talk(verdict.spoken)}>{t.coachReplay}</button>
                  <button class="text-ink" onClick={next}>{idx + 1 >= total ? t.coachFinish : t.coachNext}</button>
                </div>
              </div>
            )}
          </>
        )}

        {status?.chat && phase === 'done' && (
          <div class="rise max-w-md">
            <h2 class="font-serif text-4xl">{results.length ? `${right} / ${results.length}` : t.coachEmpty}</h2>
            <ul class="mt-8 space-y-2 text-sm text-ink/80">
              {results.map((r) => (
                <li class="flex items-center justify-center gap-2">
                  <span class="h-1.5 w-1.5 rounded-full" style={{ background: COLORS[r.verdict] }} /> {r.label}
                </li>
              ))}
            </ul>
            <button
              class="mt-10 text-xs uppercase tracking-[.2em] text-ink"
              onClick={() => setStatus((s) => (s ? { ...s } : s))}
            >
              {t.coachAgain}
            </button>
          </div>
        )}

        {error && <p class="mt-6 max-w-sm text-sm text-warm">{error}</p>}
      </main>
    </div>
  );
}
