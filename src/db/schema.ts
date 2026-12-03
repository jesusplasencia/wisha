import Dexie, { type EntityTable } from 'dexie';

export type Tag = 'K' | '!' | '~' | '?' | 'margin';

/** One line of a rehearsal script: ME explains, WISHA answers. */
export interface Turn { who: 'me' | 'wisha'; text: string }
/** A short dialogue about one pivot (or the course "Intro"). */
export interface Scene { pivot: string; turns: Turn[] }

export interface Module {
  id: string; cert: string; title: string; coldRecall: string; source: string;
  why?: string; script?: Scene[];
  colorIdx?: number; color?: { c: string; c2: string }; deleted?: boolean; updatedAt: number;
}
export interface Node {
  id: string; moduleId: string; tag: Tag; text: string; order: number;
  label?: string; pivot?: string;
  x?: number; y?: number;
  confused: boolean; lastReviewed: number | null; ease: number; due: number;
}
export interface Bridge { id: string; fromNode: string; toNode: string; analogy: string; emotion?: string }
export interface Note { id: string; nodeId: string; kind: 'margin' | 'voice' | 'photo'; text: string; transcript?: string; summary?: string; blobId?: string; createdAt: number }
export interface BlobRow { id: string; type: string; data: Blob }
export interface Attempt { id: string; nodeId: string; scenario: string; transcript: string; verdict: string; createdAt: number }

export const db = new Dexie('wisha') as Dexie & {
  modules: EntityTable<Module, 'id'>;
  nodes: EntityTable<Node, 'id'>;
  bridges: EntityTable<Bridge, 'id'>;
  notes: EntityTable<Note, 'id'>;
  blobs: EntityTable<BlobRow, 'id'>;
  attempts: EntityTable<Attempt, 'id'>;
};

db.version(1).stores({
  modules: 'id, cert',
  nodes: 'id, moduleId, tag, confused, due',
  bridges: 'id, fromNode, toNode',
  notes: 'id, nodeId, kind',
  blobs: 'id',
  attempts: 'id, nodeId, createdAt',
});

db.version(2).stores({ nodes: 'id, moduleId, tag, confused, due, pivot' });
