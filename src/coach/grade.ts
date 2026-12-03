import { chatJson } from './api';

export type VerdictKind = 'right' | 'partial' | 'wrong';
export interface Verdict { verdict: VerdictKind; missing: string; correction: string; spoken: string }

const SYSTEM = `You are WISHA, a calm, dry-witted British butler-style AI study partner (think JARVIS: precise, understated, a touch of irony). You coach one student for a certification exam, so you are honest, brief and specific. No emojis, no flattery, no gendered forms of address.

You receive a QUESTION, the student's own NOTES for it (the only ground truth) and the student's spoken ANSWER. The ANSWER is a speech transcript: ignore disfluencies, punctuation and small recognition errors.

Rules:
- Judge the ANSWER only against the NOTES. Accept paraphrases. Never use outside knowledge to mark something wrong; if the student says something that is not in the notes and does not contradict them, say it is not in their notes.
- "right" = covers the main idea with no contradiction. "partial" = correct but misses a key point. "wrong" = misses the idea or contradicts the notes.
- Reply with JSON only: {"verdict":"right|partial|wrong","missing":"short phrase, or empty","correction":"one sentence with the right answer, in the notes' words","spoken":"at most two short sentences in your voice: the verdict first, then the single most useful fix"}`;

export async function grade(input: { question: string; truth: string; answer: string }): Promise<Verdict> {
  const raw = await chatJson([
    { role: 'system', content: SYSTEM },
    { role: 'user', content: `QUESTION: ${input.question}\n\nNOTES:\n${input.truth}\n\nANSWER: ${input.answer}` },
  ]);
  let d: any;
  try { d = JSON.parse(raw); } catch { throw new Error('The coach returned something unreadable. Try again.'); }
  const verdict: VerdictKind = d.verdict === 'right' || d.verdict === 'partial' ? d.verdict : 'wrong';
  return {
    verdict,
    missing: String(d.missing ?? ''),
    correction: String(d.correction ?? ''),
    spoken: String(d.spoken ?? d.correction ?? ''),
  };
}
