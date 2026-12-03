import type { Scene, Tag, Turn } from '../db/schema';

/** label: name of a [K] pivot. pivot: the pivot label a [!]/[~]/[?] satellite hangs from. */
export interface ParsedLine { tag: Tag; text: string; label?: string; pivot?: string }
export interface ParsedModule {
  title: string; date?: string; why?: string; color?: { c: string; c2: string };
  lines: ParsedLine[]; script: Scene[]; coldRecall: string; warnings: string[];
}

// [K] text  |  [K:4Ds] text  |  [!:Next Token] text
const TAG_RE = /^\s*[-*]?\s*\[(K|!|~|\?)(?::([^\]]+))?\]\s*(.+)$/i;
export const MAX_KEY_IDEAS = 7;
const HEX = /^#[0-9a-f]{3}(?:[0-9a-f]{3})?$/i;

/** `## Script` body: `### Pivot` starts a scene; `ME:` / `WISHA:` start turns; other lines continue the last turn. */
function parseScript(src: string): Scene[] {
  const scenes: Scene[] = [];
  let scene: Scene | null = null;
  let turn: Turn | null = null;
  for (const raw of src.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    const head = line.match(/^###\s+(.+)$/);
    if (head) { scene = { pivot: head[1].trim(), turns: [] }; scenes.push(scene); turn = null; continue; }
    if (!scene) continue;
    const m = line.match(/^(ME|WISHA)\s*:\s*(.*)$/i);
    if (m) { turn = { who: m[1].toLowerCase() as Turn['who'], text: m[2].trim() }; scene.turns.push(turn); }
    else if (turn) turn.text += ` ${line}`;
  }
  return scenes.filter((s) => s.turns.length);
}

/** Parse a raw module note: [K] [!] [~] [?] lines, `why:`, `## Script` and `## Cold recall`. */
export function parseModule(raw: string, fallbackTitle: string): ParsedModule {
  let body = raw.replace(/\r\n/g, '\n');
  const meta: Record<string, string> = {};
  const fm = body.match(/^---\n([\s\S]*?)\n---\n?/);
  if (fm) {
    for (const l of fm[1].split('\n')) {
      const m = l.match(/^(\w+):\s*(.*)$/);
      if (m) meta[m[1].toLowerCase()] = m[2].trim();
    }
    body = body.slice(fm[0].length);
  }

  // Split on "## Heading" (not "### ") and route the known sections.
  let notesPart = '', scriptPart = '', recall = '';
  for (const chunk of body.split(/^(?=##\s)/m)) {
    const head = chunk.match(/^##\s+(.+)/)?.[1].trim().toLowerCase();
    const content = chunk.replace(/^##[^\n]*\n?/, '');
    if (!head) notesPart += chunk;
    else if (/^script\b/.test(head)) scriptPart += content;
    else if (/^(evocaci[oó]n|cold recall|recall)/.test(head)) recall += content;
    else notesPart += chunk;
  }

  const lines: ParsedLine[] = [];
  for (const l of notesPart.split('\n')) {
    if (!l.trim() || /^#/.test(l.trim())) continue;
    const m = l.match(TAG_RE);
    if (!m) { lines.push({ tag: 'margin', text: l.trim() }); continue; }
    const tag = m[1].toUpperCase() as Tag;
    const label = m[2]?.trim();
    const text = m[3].trim();
    lines.push(tag === 'K'
      ? { tag, text, label: label || text.split(/\s+/).slice(0, 3).join(' ') }
      : { tag, text, pivot: label });
  }

  const script = parseScript(scriptPart);

  const warnings: string[] = [];
  const keys = lines.filter((l) => l.tag === 'K');
  if (keys.length > MAX_KEY_IDEAS) warnings.push(`${keys.length} ideas [K]: el máximo Pareto es ${MAX_KEY_IDEAS}. Destila.`);
  if (keys.length === 0) warnings.push('Sin ideas [K].');
  const labels = new Set(keys.map((k) => k.label?.toLowerCase()));
  for (const s of script) {
    if (s.pivot.toLowerCase() !== 'intro' && !labels.has(s.pivot.toLowerCase())) {
      warnings.push(`Script: la escena "${s.pivot}" no coincide con ningún pivote [K].`);
    }
  }

  return {
    title: meta.module || meta.modulo || fallbackTitle,
    date: meta.date || meta.fecha,
    why: meta.why || undefined,
    color: HEX.test(meta.color ?? '') ? { c: meta.color, c2: HEX.test(meta.color2 ?? '') ? meta.color2 : meta.color } : undefined,
    lines, script, coldRecall: recall.trim(), warnings,
  };
}
