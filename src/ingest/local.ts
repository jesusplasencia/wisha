import { db, type Node } from '../db/schema';
import { parseModule, type ParsedModule } from './parser';
import { planetColor, type PlanetColor } from '../ui/palette';

// Módulos en notas/<cert>/NN-*.md (se ignoran _inbox y _plantilla). Se empaquetan en build.
const files = import.meta.glob('/notas/*/[0-9]*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

/** Upsert a parsed module, keeping review state of existing nodes and the planet's color slot. */
export async function saveModule(moduleId: string, cert: string, parsed: ParsedModule, source: string, color?: PlanetColor) {
  await db.transaction('rw', db.modules, db.nodes, async () => {
    const prevModule = await db.modules.get(moduleId);
    const count = await db.modules.count();
    const colorIdx = prevModule ? (prevModule.colorIdx ?? count - 1) : count;
    const c = planetColor(colorIdx);
    const planet = parsed.color ?? prevModule?.color ?? color ?? { c, c2: c };
    await db.modules.put({ id: moduleId, cert, title: parsed.title, coldRecall: parsed.coldRecall, source, why: parsed.why, script: parsed.script, colorIdx, color: planet, updatedAt: Date.now() });
    const existing = new Map((await db.nodes.where('moduleId').equals(moduleId).toArray()).map((n) => [n.id, n]));
    const seen = new Set<string>();
    const rows: Node[] = parsed.lines.map((l, order) => {
      const id = `${moduleId}#${l.tag}:${slug(l.text)}`;
      seen.add(id);
      const prev = existing.get(id);
      return prev
        ? { ...prev, text: l.text, order, label: l.label, pivot: l.pivot }
        : { id, moduleId, tag: l.tag, text: l.text, order, label: l.label, pivot: l.pivot, confused: l.tag === '?', lastReviewed: null, ease: 2.5, due: Date.now() };
    });
    await db.nodes.bulkPut(rows);
    await db.nodes.bulkDelete([...existing.keys()].filter((id) => !seen.has(id)));
  });
}

/** Sync local note files into IndexedDB. */
export async function ingestLocalNotes() {
  const warnings: string[] = [];
  for (const [path, raw] of Object.entries(files)) {
    const [, , cert, file] = path.split('/');
    const moduleId = `${cert}/${file.replace(/\.md$/, '')}`;
    const parsed = parseModule(raw, file.replace(/^\d+-|\.md$/g, ''));
    if ((await db.modules.get(moduleId))?.deleted) continue; // borrado por el usuario: no revivir
    parsed.warnings.forEach((w) => warnings.push(`${moduleId}: ${w}`));
    await saveModule(moduleId, cert, parsed, path);
  }
  return { count: Object.keys(files).length, warnings };
}

/**
 * Permanently delete a planet and everything hanging from it.
 * File-based modules keep a tombstone so re-ingest doesn't revive them (the .md file is untouched).
 */
export async function deleteModule(id: string) {
  await db.transaction('rw', [db.modules, db.nodes, db.bridges, db.attempts, db.notes, db.blobs], async () => {
    const mod = await db.modules.get(id);
    if (!mod) return;
    const nodeIds = await db.nodes.where('moduleId').equals(id).primaryKeys();
    const notes = await db.notes.where('nodeId').anyOf(nodeIds).toArray();
    await db.blobs.bulkDelete(notes.flatMap((n) => (n.blobId ? [n.blobId] : [])));
    await db.notes.bulkDelete(notes.map((n) => n.id));
    await db.attempts.where('nodeId').anyOf(nodeIds).delete();
    await db.bridges.where('fromNode').anyOf(nodeIds).delete();
    await db.bridges.where('toNode').anyOf(nodeIds).delete();
    await db.nodes.bulkDelete(nodeIds);
    if (mod.source === 'app') await db.modules.delete(id);
    else await db.modules.update(id, { deleted: true });
  });
}

/** Create a course from inside the app (name + optional raw tagged notes). */
export async function createCourse(name: string, raw: string, color: PlanetColor) {
  const cert = slug(name) || 'curso';
  const parsed = parseModule(raw, name);
  parsed.title = name;
  await saveModule(`app/${cert}-${Date.now().toString(36)}`, cert, parsed, 'app', color);
}

export const slug = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').slice(0, 48);
