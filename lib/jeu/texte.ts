import type { Lieu, MondeId } from "./types";

/** « Côte d'Ivoire » → « cote d ivoire » : la saisie ignore accents, tirets et apostrophes. */
export function simple(s: string): string {
  return s
    .replace(/œ/gi, "oe")
    .replace(/æ/gi, "ae")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

const cache = new WeakMap<Lieu, string[]>();
function formes(l: Lieu): string[] {
  let f = cache.get(l);
  if (!f) {
    f = Array.from(new Set(l.ok.map(simple)));
    cache.set(l, f);
  }
  return f;
}

/** Propositions sous le champ : début du nom d'abord, puis début d'un autre mot. */
export function suggestions(saisie: string, lieux: Lieu[], exclus: Set<string>, max: number, monde: MondeId): Lieu[] {
  const s = simple(saisie);
  if (!s) return [];
  const notes: [number, Lieu][] = [];
  for (const l of lieux) {
    if (exclus.has(l.id)) continue;
    let note = 9;
    for (const f of formes(l)) {
      if (f === s) note = Math.min(note, 0);
      else if (f.startsWith(s)) note = Math.min(note, 1);
      else if (` ${f}`.includes(` ${s}`)) note = Math.min(note, 2);
    }
    // Le numéro du département, ou le sigle de l'État, marche aussi
    if (monde !== "monde" && l.id.toLowerCase().startsWith(s)) note = Math.min(note, l.id.toLowerCase() === s ? 0 : 3);
    if (note < 9) notes.push([note, l]);
  }
  return notes
    .sort((a, b) => a[0] - b[0] || a[1].nom.localeCompare(b[1].nom, "fr"))
    .slice(0, max)
    .map((n) => n[1]);
}

/**
 * « Les 197 » : le lieu que ce texte nomme en entier. `net` est faux si un autre nom commence pareil
 * (Niger, Nigeria) : on attend alors la touche Entrée au lieu de valider tout seul.
 */
export function nomme(saisie: string, lieux: Lieu[], exclus: Set<string>): { lieu: Lieu | null; net: boolean; deja: Lieu | null } {
  const s = simple(saisie);
  if (!s) return { lieu: null, net: false, deja: null };
  const libres = lieux.filter((l) => !exclus.has(l.id));
  const lieu = libres.find((l) => formes(l).includes(s)) ?? null;
  const net = !!lieu && !libres.some((l) => l.id !== lieu.id && formes(l).some((f) => f.startsWith(s)));
  return { lieu, net, deja: lieu ? null : lieux.find((l) => exclus.has(l.id) && formes(l).includes(s)) ?? null };
}

export const duree = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
export const nombre = (n: number) => n.toLocaleString("fr-FR").replace(/\u202f/g, "\u00a0");
