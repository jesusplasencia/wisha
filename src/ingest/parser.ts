import type { Tag } from '../db/schema';

/** label: name of a [K] pivot. pivot: the pivot label a [!]/[~]/[?] satellite hangs from. */
export interface ParsedLine { tag: Tag; text: string; label?: string; pivot?: string }
export interface ParsedModule { title: string; date?: string; lines: ParsedLine[]; coldRecall: string; warnings: string[] }

// [K] text  |  [K:4Ds] text  |  [!:Next Token] text
const TAG_RE = /^\s*[-*]?\s*\[(K|!|~|\?)(?::([^\]]+))?\]\s*(.+)$/i;
export const MAX_KEY_IDEAS = 7;

/** Parse a raw module note using the [K] [!] [~] [?] protocol + "## Evocación". */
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

  const [notesPart, ...recallParts] = body.split(/^##\s*evocaci[oó]n.*$/im);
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

  const warnings: string[] = [];
  const keys = lines.filter((l) => l.tag === 'K').length;
  if (keys > MAX_KEY_IDEAS) warnings.push(`${keys} ideas [K]: el máximo Pareto es ${MAX_KEY_IDEAS}. Destila.`);
  if (keys === 0) warnings.push('Sin ideas [K].');

  return { title: meta.modulo || fallbackTitle, date: meta.fecha, lines, coldRecall: recallParts.join('').trim(), warnings };
}
