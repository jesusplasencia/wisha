import { strToU8, zipSync } from 'fflate';
import { db } from '../db/schema';

/** Export modules, nodes and bridges as an Obsidian vault (zip). */
export async function exportObsidian(): Promise<Blob> {
  const [modules, nodes, bridges] = await Promise.all([db.modules.toArray(), db.nodes.toArray(), db.bridges.toArray()]);
  const name = (id: string) => nodes.find((n) => n.id === id)?.text.slice(0, 60).replace(/[\/:*?"<>|#^[\]]/g, '') ?? id;
  const out: Record<string, Uint8Array> = {};
  for (const m of modules) {
    const own = nodes.filter((n) => n.moduleId === m.id).sort((a, b) => a.order - b.order);
    const md = [
      `---\ncert: ${m.cert}\ntype: module\n---`, `# ${m.title}`,
      ...own.filter((n) => n.tag !== 'margin').map((n) => `- [${n.tag}] [[${name(n.id)}]]${n.confused ? ' #confuso' : ''}`),
      own.some((n) => n.tag === 'margin') ? `\n## Margen\n${own.filter((n) => n.tag === 'margin').map((n) => `- ${n.text}`).join('\n')}` : '',
      m.coldRecall ? `\n## Evocación\n${m.coldRecall}` : '',
    ].join('\n');
    out[`wisha/${m.cert}/${m.title}.md`] = strToU8(md);
    for (const n of own.filter((n) => n.tag !== 'margin')) {
      const links = bridges.filter((b) => b.fromNode === n.id || b.toNode === n.id)
        .map((b) => `- ~ [[${name(b.fromNode === n.id ? b.toNode : b.fromNode)}]]: ${b.analogy}`);
      out[`wisha/${m.cert}/${name(n.id)}.md`] = strToU8(
        `---\ntag: "${n.tag}"\nmodule: "[[${m.title}]]"\nconfused: ${n.confused}\n---\n${n.text}\n${links.length ? `\n## Puentes\n${links.join('\n')}\n` : ''}`,
      );
    }
  }
  return new Blob([zipSync(out)], { type: 'application/zip' });
}
