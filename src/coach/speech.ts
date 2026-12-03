import { ttsAudio } from './api';
import type { VoiceMode } from './config';

// ---------- Listening (Web Speech API: Chrome / Edge) ----------
export interface Listener { stop(): Promise<string>; abort(): void }

export function startListening(onText: (t: string) => void, onError: (m: string) => void): Listener | null {
  const Ctor = (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition;
  if (!Ctor) return null;
  const r = new Ctor();
  r.lang = 'en-US';
  r.continuous = true;
  r.interimResults = true;

  let finals = '';
  let interim = '';
  let ended = false;
  let onEnd: (() => void) | null = null;
  const text = () => (finals + interim).trim();

  r.onresult = (e: any) => {
    interim = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const res = e.results[i];
      if (res.isFinal) finals += res[0].transcript + ' ';
      else interim += res[0].transcript;
    }
    onText(text());
  };
  r.onerror = (e: any) => {
    if (e.error === 'not-allowed') onError('Microphone blocked. Allow it from the address bar and try again.');
    else if (e.error !== 'no-speech' && e.error !== 'aborted') onError(`Speech recognition error: ${e.error}`);
  };
  r.onend = () => { ended = true; onEnd?.(); };
  r.start();

  return {
    stop: () => new Promise<string>((resolve) => {
      if (ended) return resolve(text());
      onEnd = () => resolve(text());
      setTimeout(() => resolve(text()), 1500); // never hang if onend doesn't fire
      try { r.stop(); } catch { resolve(text()); }
    }),
    abort: () => { try { r.abort(); } catch { /* already stopped */ } },
  };
}

// ---------- Speaking ----------
let audio: HTMLAudioElement | null = null;

export function stopSpeaking() {
  try { speechSynthesis.cancel(); } catch { /* unsupported */ }
  audio?.pause();
  audio = null;
}

function voicesReady(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    const have = speechSynthesis.getVoices();
    if (have.length) return resolve(have);
    const done = () => resolve(speechSynthesis.getVoices());
    speechSynthesis.addEventListener('voiceschanged', done, { once: true });
    setTimeout(done, 600);
  });
}

/** Prefers a British male voice (Edge ships e.g. "Microsoft Ryan Online (Natural) – English (United Kingdom)"). */
async function pickVoice(): Promise<SpeechSynthesisVoice | undefined> {
  const en = (await voicesReady()).filter((v) => v.lang.toLowerCase().startsWith('en'));
  const gb = en.filter((v) => v.lang === 'en-GB' || /UK|British|United Kingdom/i.test(v.name));
  return gb.find((v) => /Ryan|George|Daniel|Thomas|Male/i.test(v.name)) ?? gb[0] ?? en[0];
}

async function speakBrowser(text: string) {
  const voice = await pickVoice();
  await new Promise<void>((resolve) => {
    const u = new SpeechSynthesisUtterance(text);
    if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = 'en-GB';
    u.rate = 0.98;
    u.pitch = 0.9;
    u.onend = () => resolve();
    u.onerror = () => resolve();
    speechSynthesis.speak(u);
  });
}

async function speakOpenAI(text: string, voice: string) {
  const url = URL.createObjectURL(await ttsAudio(text, voice));
  await new Promise<void>((resolve, reject) => {
    audio = new Audio(url);
    audio.onended = () => { URL.revokeObjectURL(url); resolve(); };
    audio.onerror = () => reject(new Error('Audio playback failed'));
    audio.play().catch(reject);
  });
}

/** Speaks with the chosen engine; falls back to the free browser voice if OpenAI fails. */
export async function speak(text: string, mode: VoiceMode, voice: string): Promise<string | null> {
  stopSpeaking();
  if (mode === 'openai') {
    try { await speakOpenAI(text, voice); return null; }
    catch (e) {
      await speakBrowser(text);
      return `OpenAI voice failed (${e instanceof Error ? e.message : 'error'}); used the browser voice.`;
    }
  }
  await speakBrowser(text);
  return null;
}
