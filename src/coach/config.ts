export const QUESTION_SECONDS = 20;
export const SESSION_QUESTIONS = 10;

export const OPENAI_VOICES = ['ash', 'onyx', 'fable', 'echo', 'sage'] as const;
export type VoiceMode = 'browser' | 'openai';

const KEY = 'wisha.coach.prefs';
export interface Prefs { mode: VoiceMode; voice: string }

export function loadPrefs(): Prefs {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    return { mode: p.mode === 'openai' ? 'openai' : 'browser', voice: OPENAI_VOICES.includes(p.voice) ? p.voice : 'ash' };
  } catch { return { mode: 'browser', voice: 'ash' }; }
}

export function savePrefs(p: Prefs) {
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* private mode: fine */ }
}
