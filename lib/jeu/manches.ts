import { hasard, melanger, type Hasard } from "./hasard";
import type { Donnees, Lieu, Manche, ModeId, MondeId, Question } from "./types";

/** Points selon le nombre de dézooms ou d'essais ratés */
export const POINTS = { zoom: [100, 80, 60, 40, 20], carte: [100, 60, 30], choix: [100], miroir: [100], culture: [100] } as const;

/** Drapeaux que personne ne peut distinguer en gros plan : les deux réponses comptent. */
const JUMEAUX: Record<string, string> = { TD: "RO", RO: "TD", ID: "MC", MC: "ID" };
/** Même entiers, ces drapeaux se confondent : jamais proposés l'un contre l'autre */
const CONFONDUS: Record<string, string> = { ...JUMEAUX, LU: "NL", NL: "LU", CO: "WY", WY: "CO" }; // Colorado et Wyoming : deux rectangles
export const estBon = (cible: Lieu, propose: Lieu, monde: MondeId) =>
  cible.id === propose.id || (monde === "monde" && JUMEAUX[cible.id] === propose.id);

/** La difficulté monte au fil de la partie (niveau de chaque manche) */
const RAMPE: Record<MondeId, number[]> = {
  monde: [0, 0, 0, 1, 1, 1, 2, 2, 2, 3],
  france: [0, 0, 0, 0, 1, 1, 1, 1, 1, 1],
  usa: [0, 0, 0, 0, 1, 1, 1, 1, 1, 1],
};

type Sac = { prendre: (niv: number, bon?: (l: Lieu) => boolean) => Lieu };
function sac(lieux: Lieu[], cle: "niv" | "capNiv", r: Hasard, pris: Set<string>): Sac {
  const melange = melanger(lieux, r);
  return {
    prendre(niv, bon = () => true) {
      const libre = (l: Lieu) => !pris.has(l.id) && bon(l);
      const l =
        melange.find((x) => libre(x) && x[cle] === niv) ??
        melange.filter(libre).sort((a, b) => Math.abs(a[cle] - niv) - Math.abs(b[cle] - niv))[0] ??
        melange[0];
      pris.add(l.id);
      return l;
    },
  };
}

function mancheCulture(q: Question, r: Hasard, bon: number): Manche {
  const choix = melanger(q.f, r);
  choix.splice(bon, 0, q.b);
  return { genre: "culture", question: q, choix, bon };
}
/** Quatre lieux : deux leurres du même coin (sinon le continent suffirait), un d'ailleurs, jamais plus obscurs que la réponse */
function quatre(lieu: Lieu, lieux: Lieu[], r: Hasard, bon: number, pris: Set<string>): Lieu[] {
  const permis = melanger(lieux, r).filter((l) => !pris.has(l.id) && l.niv <= lieu.niv + 1 && CONFONDUS[lieu.id] !== l.id);
  const coin = permis.filter((l) => l.grp === lieu.grp).slice(0, 2);
  const leurres = melanger([...coin, ...permis.filter((l) => l.grp !== lieu.grp).slice(0, 3 - coin.length)], r);
  leurres.forEach((l) => pris.add(l.id));
  leurres.splice(bon, 0, lieu);
  return leurres;
}
const mancheChoix = (lieu: Lieu, lieux: Lieu[], r: Hasard, bon: number, pris: Set<string>): Manche =>
  ({ genre: "choix", lieu, choix: quatre(lieu, lieux, r, bon, pris).map((l) => l.nom), bon });
function mancheZoom(lieu: Lieu, r: Hasard): Manche {
  const c = lieu.cad?.length ? lieu.cad[Math.floor(r() * lieu.cad.length)] : ([0.5, 0.5] as [number, number]);
  return { genre: "zoom", lieu, point: c };
}

export const NB_MANCHES = { partie: 10, defi: 10, chrono: 120 } as const;
/** Le programme du Défi : cinq épreuves, une première fois faciles, une seconde fois plus dures */
export const EPREUVES_DEFI = ["classique", "carte", "culture", "miroir", "chef", "classique", "carte", "culture", "miroir", "chef"] as const;
/** Contre-la-montre : le temps d'une partie, en secondes */
export const CHRONO = 60;

/** Toutes les 4 questions, la bonne réponse est passée une fois par chaque place : pas de longue série */
function placesEquitables(r: Hasard): () => number {
  let places: number[] = [];
  return () => {
    if (!places.length) places = melanger([0, 1, 2, 3], r);
    return places.pop()!;
  };
}

/** Fabrique une partie. Même monde + même mode + même graine = exactement les mêmes manches. */
export function creerPartie(
  monde: MondeId,
  mode: ModeId,
  graine: string,
  d: Donnees,
  questions: Question[],
  nb: number = mode === "defi" ? NB_MANCHES.defi : mode === "chrono" ? NB_MANCHES.chrono : NB_MANCHES.partie,
): Manche[] {
  const r = hasard(`${monde}/${mode}/${graine}`);
  const rampe = Array.from({ length: nb }, (_, i) => RAMPE[monde][Math.floor((i * 10) / nb)]);
  const pris = new Set<string>();
  const capOk = (l: Lieu) => !l.capAmbigue;
  const place = placesEquitables(r);

  if (mode === "culture") {
    const parTheme = new Map<string, Question[]>();
    for (const q of melanger(questions, r)) parTheme.set(q.t, [...(parTheme.get(q.t) ?? []), q]);
    const themes = melanger(Array.from(parTheme.keys()), r);
    return Array.from({ length: nb }, (_, i) => {
      const liste = parTheme.get(themes[i % themes.length])!;
      return mancheCulture(liste[Math.floor(i / themes.length) % liste.length], r, place());
    });
  }
  const parNiv = sac(d.lieux, "niv", r, pris);
  const parCap = sac(d.lieux, "capNiv", r, pris);
  if (mode === "defi") {
    // Les lieux du jour sont tirés avant les leurres, qui n'en reprennent aucun
    const lieux = EPREUVES_DEFI.map((e, i) => {
      const niv = i < 5 ? 0 : e === "miroir" ? 2 : 1;
      return e === "culture" ? null : e === "chef" ? parCap.prendre(niv, capOk) : parNiv.prendre(niv);
    });
    const melange = melanger(questions, r), q1 = melange[0], q2 = melange.find((q) => q.t !== q1.t) ?? melange[1];
    return EPREUVES_DEFI.map((e, i): Manche => {
      if (e === "culture") return mancheCulture(i < 5 ? q1 : q2, r, place());
      const lieu = lieux[i]!;
      if (e === "carte") return { genre: "carte", lieu, indice: "nom" };
      if (e === "chef") return { genre: "carte", lieu, indice: "cap" };
      const bon = place();
      return e === "classique" ? mancheChoix(lieu, d.lieux, r, bon, pris) : { genre: "miroir", lieu, choix: quatre(lieu, d.lieux, r, bon, pris), bon };
    });
  }
  if (mode === "chrono") {
    // Les plus connus d'abord, puis de plus en plus dur ; le tour fini, on recommence
    const suite: Lieu[] = [];
    while (suite.length < nb) suite.push(...melanger(d.lieux, r).sort((a, b) => a.niv - b.niv));
    return suite.slice(0, nb).map((l, i) => mancheChoix(l, d.lieux, r, place(), new Set([l.id, suite[i - 1]?.id ?? ""])));
  }
  if (mode === "classique" || mode === "miroir") {
    const lieux = rampe.map((n) => parNiv.prendre(n)), deja = new Set(pris);
    return lieux.map((lieu): Manche => {
      const bon = place(), choix = quatre(lieu, d.lieux, r, bon, deja);
      return mode === "miroir" ? { genre: "miroir", lieu, choix, bon } : { genre: "choix", lieu, choix: choix.map((l) => l.nom), bon };
    });
  }
  if (mode === "zoom") return rampe.map((n) => mancheZoom(parNiv.prendre(n), r));
  if (mode === "chef") return rampe.map((n) => ({ genre: "carte", lieu: parCap.prendre(n, capOk), indice: "cap" }));
  return rampe.map((n) => ({ genre: "carte", lieu: parNiv.prendre(n), indice: "nom" }));
}

export const nomManche = (m: Manche) => (m.genre === "culture" ? m.question.b : m.lieu.nom);

/** « 1 200 km plus au nord-est. » : du lieu touché vers le bon */
export function versLeBon(touche: Lieu, bon: Lieu, monde: MondeId): string {
  const encart = (l: Lieu) => l.id.length === 3 || l.id === "AK" || l.id === "HI";
  if (monde !== "monde" && (encart(touche) || encart(bon))) return "";
  const dx = bon.c[0] - touche.c[0], dy = bon.c[1] - touche.c[1];
  const angle = (Math.atan2(-dy, dx) * 180) / Math.PI;
  const sens = ["à l’est", "au nord-est", "au nord", "au nord-ouest", "à l’ouest", "au sud-ouest", "au sud", "au sud-est"][Math.round(((angle + 360) % 360) / 45) % 8];
  let km = 0;
  if (touche.pos && bon.pos) {
    const [a, b] = [touche.pos, bon.pos].map(([lo, la]) => [(lo * Math.PI) / 180, (la * Math.PI) / 180]);
    const h = Math.sin((b[1] - a[1]) / 2) ** 2 + Math.cos(a[1]) * Math.cos(b[1]) * Math.sin((b[0] - a[0]) / 2) ** 2;
    km = 2 * 6371 * Math.asin(Math.sqrt(h));
  } else if (monde === "france") km = Math.hypot(dx, dy); // la carte de France est au kilomètre
  const arrondi = km > 1000 ? Math.round(km / 100) * 100 : Math.round(km / 10) * 10;
  return arrondi ? `${arrondi.toLocaleString("fr-FR").replace(/\u202f/g, "\u00a0")}\u00a0km plus ${sens}.` : `C’est plus ${sens}.`;
}
