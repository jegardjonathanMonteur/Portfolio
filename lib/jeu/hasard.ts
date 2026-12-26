/**
 * Hasard « à graine » : la même graine donne toujours la même partie.
 * C'est ce qui permet le Défi du jour (graine = la date), le duel par lien et les salons.
 */
export type Hasard = () => number;

export function hasard(graine: string): Hasard {
  let h = 1779033703 ^ graine.length;
  for (let i = 0; i < graine.length; i++) {
    h = Math.imul(h ^ graine.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function melanger<T>(liste: readonly T[], r: Hasard): T[] {
  const s = [...liste];
  for (let i = s.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [s[i], s[j]] = [s[j], s[i]];
  }
  return s;
}

/** Lettres et chiffres sans ambiguïté (ni 0/O, ni 1/I) */
const SIGNES = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export function nouvelleGraine(taille = 6): string {
  const n = crypto.getRandomValues(new Uint32Array(taille));
  return Array.from(n, (v) => SIGNES[v % SIGNES.length]).join("");
}

export function jourLocal(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
