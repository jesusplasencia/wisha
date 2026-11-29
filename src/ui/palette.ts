import { rand } from './Orb';

/** The 10 founding planets. Each orb is a gradient from white to its color. */
export const PLANETS = [
  { name: 'Caqui', c: '#c8b48a' },
  { name: 'Neptuno', c: '#7fc8f8' },
  { name: 'Marte', c: '#e0896a' },
  { name: 'Venus', c: '#f2c46d' },
  { name: 'Urano', c: '#8fe3d6' },
  { name: 'Lavanda', c: '#b9a3f0' },
  { name: 'Rosa', c: '#f29bbd' },
  { name: 'Jade', c: '#84d19a' },
  { name: 'Lima', c: '#c8e07a' },
  { name: 'Índigo', c: '#7f8cf0' },
];

export interface PlanetColor { c: string; c2: string }

/** Color for the next planet: its palette slot + a random existing planet's tone. */
export function draftColor(nextIdx: number, existing: string[]): PlanetColor {
  const c = planetColor(nextIdx);
  const others = existing.filter((x) => x !== c);
  return { c, c2: others.length ? others[Math.floor(Math.random() * others.length)] : c };
}

/**
 * Planet color for a slot. Slots 0–9 use the founding palette; from the 11th on,
 * a seeded blend of two random founders (e.g. caqui × neptuno).
 */
export function planetColor(idx: number, seed = String(idx)): string {
  if (idx < PLANETS.length) return PLANETS[idx].c;
  const a = Math.floor(rand(seed, 11) * PLANETS.length);
  let b = Math.floor(rand(seed, 12) * PLANETS.length);
  if (b === a) b = (b + 1 + Math.floor(rand(seed, 14) * (PLANETS.length - 1))) % PLANETS.length;
  const p = Math.round(25 + rand(seed, 13) * 50);
  return `color-mix(in oklab, ${PLANETS[a].c} ${p}%, ${PLANETS[b].c})`;
}
