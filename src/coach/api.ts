// Talks to the dev-only proxy in vite.config.ts. The OpenAI key never exists in the browser.
const HEADERS = { 'content-type': 'application/json', 'x-wisha-coach': '1' };

export interface CoachStatus { chat: boolean; tts: boolean; chatModel?: string; ttsModel?: string }
export interface ChatMessage { role: 'system' | 'user' | 'assistant'; content: string }

async function fail(r: Response): Promise<never> {
  const data = await r.json().catch(() => null);
  throw new Error(data?.error?.message ?? `Request failed (${r.status})`);
}

/** null = no proxy here (production build or server not running with the coach). */
export async function coachStatus(): Promise<CoachStatus | null> {
  try {
    const r = await fetch('/api/coach/status', { headers: HEADERS });
    if (!r.ok || !(r.headers.get('content-type') ?? '').includes('json')) return null;
    return await r.json();
  } catch { return null; }
}

export async function chatJson(messages: ChatMessage[]): Promise<string> {
  const r = await fetch('/api/coach/chat', { method: 'POST', headers: HEADERS, body: JSON.stringify({ messages }) });
  if (!r.ok) return fail(r);
  const data = await r.json();
  return data?.choices?.[0]?.message?.content ?? '';
}

export async function ttsAudio(text: string, voice: string): Promise<Blob> {
  const r = await fetch('/api/coach/tts', { method: 'POST', headers: HEADERS, body: JSON.stringify({ text, voice }) });
  if (!r.ok) return fail(r);
  return r.blob();
}
