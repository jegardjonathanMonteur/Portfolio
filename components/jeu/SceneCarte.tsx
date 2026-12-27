"use client";

import { useTaille } from "@/lib/jeu/navigateur";
import type { Donnees, Lieu } from "@/lib/jeu/types";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";

type Camera = { x: number; y: number; k: number };
type Etat = "juste" | "faux" | "rate" | "cible" | "voisin" | "zone" | "cache" | "";

type Props = {
  donnees: Donnees;
  /** Couleur de chaque lieu ; un lieu absent est neutre */
  etats: Record<string, Etat>;
  /** Noms écrits sur la carte (lieux touchés, réponse) */
  noms?: Lieu[];
  /** Cadre à montrer [x0, y0, x1, y1] ; change = la caméra s'y rend */
  cadre: [number, number, number, number];
  /** Marge autour du cadre (1 = aucune) */
  marge?: number;
  /** Tout le cadre tient à l'écran, même étroit */
  toutVoir?: boolean;
  onToucher?: (l: Lieu) => void;
  description: string;
};

const ZOOM_MAX = 40;

/** Les formes ne se redessinent que si leur couleur change, pas à chaque mouvement de caméra. */
const Formes = memo(function Formes({ donnees, etats }: { donnees: Donnees; etats: Props["etats"] }) {
  return (
    <>
      {donnees.fond ? <path d={donnees.fond} className="vx-reste" /> : null}
      {donnees.lieux.map((l) => (l.d ? <path key={l.id} d={l.d} data-id={l.id} className={`vx-lieu ${etats[l.id] ?? ""}`} /> : null))}
      {/* Les formes colorées repassent au-dessus : leur contour n'est pas mangé par les voisins */}
      {donnees.lieux.map((l) =>
        l.d && ["juste", "faux", "rate", "cible"].includes(etats[l.id] ?? "") ? (
          <path key={`h${l.id}`} d={l.d} data-id={l.id} className={`vx-lieu ${etats[l.id]}`} />
        ) : null,
      )}
    </>
  );
});

const etendue = (l: Lieu) => Math.max(l.bb[2] - l.bb[0], l.bb[3] - l.bb[1]);

/**
 * Ronds pour toucher les tout petits lieux (Vatican, Rhode Island, Paris…).
 * Jamais deux ronds l'un sur l'autre : les plus petits d'abord, les autres viennent en zoomant.
 */
const Ronds = memo(function Ronds({ donnees, etats, px }: { donnees: Donnees; etats: Props["etats"]; px: number }) {
  const places: Lieu[] = [];
  for (const l of [...donnees.lieux].sort((a, b) => etendue(a) - etendue(b))) {
    if (etendue(l) / px > 10) break;
    if (places.every((p) => Math.hypot(p.c[0] - l.c[0], p.c[1] - l.c[1]) > 15 * px)) places.push(l);
  }
  return <>{places.map((l) => <circle key={l.id} cx={l.c[0]} cy={l.c[1]} r={6.5 * px} data-id={l.id} className={`vx-rond ${etats[l.id] ?? ""}`} />)}</>;
});

export function SceneCarte({ donnees, etats, noms = [], cadre, marge = 1.06, toutVoir = false, onToucher, description }: Props) {
  const [ref, { l, h }] = useTaille<HTMLDivElement>();
  const [cam, setCam] = useState<Camera | null>(null);
  const [anime, setAnime] = useState(false);
  const doigts = useRef(new Map<number, [number, number]>());
  const depart = useRef<{ x: number; y: number; bouge: boolean } | null>(null);
  /** Là où le doigt s'est posé, si l'appui était net */
  const appuiNet = useRef<{ x: number; y: number } | null>(null);
  const boite = useRef<HTMLDivElement | null>(null);
  const parId = useMemo(() => new Map(donnees.lieux.map((x) => [x.id, x])), [donnees]);
  const [X0, Y0, L, H] = donnees.cadre;

  /** Caméra : k pixels par unité, (x, y) = point de la carte au centre de l'écran */
  const kMin = l ? Math.min(l / L, h / H) * 0.9 : 1;
  const viser = useCallback(
    (c: Props["cadre"], m: number): Camera => {
      const kl = l / ((c[2] - c[0]) * m), kh = h / ((c[3] - c[1]) * m);
      // Carte du monde sur un écran étroit : on part plus près, on se déplace au doigt
      const k = !toutVoir && kh > kl * 1.5 && c[2] - c[0] >= L ? Math.min(kh, kl * 2) : Math.min(kl, kh);
      return { x: (c[0] + c[2]) / 2, y: (c[1] + c[3]) / 2, k };
    },
    [l, h, L, toutVoir],
  );
  const cle = cadre.join();
  const vise = useRef("");
  const aLaMain = useRef(false);
  useEffect(() => {
    if (!l || !h) return;
    const nouveau = vise.current !== cle;
    // La colonne change de hauteur après un essai : on ne touche pas au zoom choisi par le joueur
    if (!nouveau && aLaMain.current) return;
    setAnime(nouveau && vise.current !== "");
    vise.current = cle;
    aLaMain.current = false;
    setCam(viser(cadre, marge));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cle, marge, viser]);

  const borner = useCallback(
    (c: Camera): Camera => ({
      k: Math.min(Math.max(c.k, kMin), kMin * ZOOM_MAX),
      x: Math.min(Math.max(c.x, X0), X0 + L),
      y: Math.min(Math.max(c.y, Y0), Y0 + H),
    }),
    [kMin, X0, Y0, L, H],
  );
  const zoomer = useCallback(
    (facteur: number, px: number, py: number) => {
      aLaMain.current = true;
      setCam((c) => {
        if (!c) return c;
        const k = Math.min(Math.max(c.k * facteur, kMin), kMin * ZOOM_MAX);
        const dx = px - l / 2, dy = py - h / 2;
        return borner({ k, x: c.x + dx / c.k - dx / k, y: c.y + dy / c.k - dy / k });
      });
    },
    [borner, kMin, l, h],
  );

  // La molette zoome la carte sans faire défiler la page (écouteur non passif)
  useEffect(() => {
    const el = boite.current;
    if (!el || !onToucher) return;
    const molette = (ev: WheelEvent) => {
      ev.preventDefault();
      const r = el.getBoundingClientRect();
      setAnime(false);
      zoomer(Math.exp(-ev.deltaY * (ev.deltaMode ? 0.05 : 0.0016)), ev.clientX - r.left, ev.clientY - r.top);
    };
    el.addEventListener("wheel", molette, { passive: false });
    return () => el.removeEventListener("wheel", molette);
  }, [zoomer, onToucher]);

  function appui(ev: React.PointerEvent) {
    if (!onToucher || (ev.target as Element).closest("button")) return;
    boite.current?.setPointerCapture(ev.pointerId);
    doigts.current.set(ev.pointerId, [ev.clientX, ev.clientY]);
    if (doigts.current.size === 1) depart.current = { x: ev.clientX, y: ev.clientY, bouge: false };
    else if (depart.current) depart.current.bouge = true;
  }
  function mouvement(ev: React.PointerEvent) {
    const avant = doigts.current.get(ev.pointerId);
    if (!avant || !cam) return;
    const d = depart.current;
    if (d && !d.bouge && Math.hypot(ev.clientX - d.x, ev.clientY - d.y) < (ev.pointerType === "mouse" ? 4 : 9)) return;
    if (d) d.bouge = true;
    setAnime(false);
    const autres = Array.from(doigts.current.entries()).filter(([id]) => id !== ev.pointerId);
    doigts.current.set(ev.pointerId, [ev.clientX, ev.clientY]);
    if (autres.length) {
      const o = autres[0][1], r = boite.current!.getBoundingClientRect();
      const avantD = Math.hypot(avant[0] - o[0], avant[1] - o[1]), apres = Math.hypot(ev.clientX - o[0], ev.clientY - o[1]);
      if (avantD > 0) zoomer(apres / avantD, (ev.clientX + o[0]) / 2 - r.left, (ev.clientY + o[1]) / 2 - r.top);
    } else {
      const dx = ev.clientX - avant[0], dy = ev.clientY - avant[1];
      aLaMain.current = true;
      setCam((c) => (c ? borner({ ...c, x: c.x - dx / c.k, y: c.y - dy / c.k }) : c));
    }
  }
  /** Le doigt tombe dans l'eau, juste à côté d'une petite île : on prend l'île. */
  function prochePetit(cx: number, cy: number, c: Camera): Lieu | undefined {
    const r = boite.current!.getBoundingClientRect();
    const x = c.x + (cx - r.left - l / 2) / c.k, y = c.y + (cy - r.top - h / 2) / c.k;
    const dist = (p: Lieu) => Math.hypot(p.c[0] - x, p.c[1] - y) * c.k;
    return donnees.lieux.filter((p) => etendue(p) * c.k < 24 && dist(p) < 18).sort((a, b) => dist(a) - dist(b))[0];
  }
  function relache(ev: React.PointerEvent) {
    const d = depart.current;
    const seul = doigts.current.size === 1;
    doigts.current.delete(ev.pointerId);
    if (!seul) return;
    depart.current = null;
    appuiNet.current = d && !d.bouge && ev.type !== "pointercancel" ? { x: d.x, y: d.y } : null;
  }
  /**
   * Le choix se fait au « click », pas au lever du doigt : sinon le même appui
   * enclenche le bouton « Suivant » qui vient d'apparaître dessous.
   */
  function choisir(ev: React.MouseEvent) {
    const p = appuiNet.current;
    if (!p || !onToucher || (ev.target as Element).closest("button")) return;
    appuiNet.current = null;
    // Chrome sur téléphone décale le « click » vers un voisin : le Liberia devenait la Sierra Leone une fois sur quatre
    const id = document.elementFromPoint(p.x, p.y)?.getAttribute("data-id");
    const lieu = id ? parId.get(id) : cam ? prochePetit(p.x, p.y, cam) : undefined;
    if (lieu) onToucher(lieu);
  }

  const px = cam ? 1 / cam.k : 1;
  // Les ronds suivent le zoom par paliers : inutile de tout recalculer à chaque cran de molette
  const pxPalier = Math.pow(1.15, Math.round(Math.log(px) / Math.log(1.15)));

  return (
    <div
      ref={(el) => {
        ref(el);
        boite.current = el;
      }}
      className={`vx-carte ${onToucher ? "jouable" : ""}`}
      onPointerDown={appui}
      onPointerMove={mouvement}
      onPointerUp={relache}
      onPointerCancel={relache}
      onClick={choisir}
    >
      {cam && l ? (
        <svg width={l} height={h} role="img" aria-label={description}>
          <g
            className={anime ? "vx-camera anime" : "vx-camera"}
            style={{ transform: `translate(${l / 2 - cam.x * cam.k}px, ${h / 2 - cam.y * cam.k}px) scale(${cam.k})` }}
          >
            <Formes donnees={donnees} etats={etats} />
            {onToucher ? <Ronds donnees={donnees} etats={etats} px={pxPalier} /> : null}
            {noms.map((n) => (
              <text key={n.id} x={n.c[0]} y={n.c[1]} fontSize={15 * px} strokeWidth={4 * px} className="vx-etiquette">
                {n.nom}
              </text>
            ))}
          </g>
        </svg>
      ) : null}
      {onToucher ? (
        <div className="vx-zooms">
          <button type="button" aria-label="Zoomer" onClick={() => { setAnime(true); zoomer(1.8, l / 2, h / 2); }}>+</button>
          <button type="button" aria-label="Dézoomer" onClick={() => { setAnime(true); zoomer(1 / 1.8, l / 2, h / 2); }}>−</button>
        </div>
      ) : null}
    </div>
  );
}

/** Zone autour d'un lieu, en multiples de sa taille */
export function autour(l: Lieu, f: number, mini: number): Props["cadre"] {
  const c = Math.max(l.bb[2] - l.bb[0], l.bb[3] - l.bb[1], mini) * f * 0.5;
  const x = (l.bb[0] + l.bb[2]) / 2, y = (l.bb[1] + l.bb[3]) / 2;
  return [x - c, y - c, x + c, y + c];
}

/** Silhouette à deviner (France, USA) : seule, puis ses voisins, puis tout autour. */
export function SceneSilhouette({ donnees, lieu, etape, revele }: { donnees: Donnees; lieu: Lieu; etape: number; revele: boolean }) {
  const etats = useMemo(() => {
    const e: Record<string, Etat> = {};
    for (const l of donnees.lieux) {
      if (l.id === lieu.id) e[l.id] = revele ? "juste" : "cible";
      else if (etape >= 2 || revele) e[l.id] = etape >= 3 && l.grp === lieu.grp ? "zone" : "";
      else e[l.id] = etape === 1 && lieu.v.includes(l.id) ? "voisin" : "cache";
    }
    return e;
  }, [donnees, lieu, etape, revele]);
  const [x, y, w, h] = donnees.cadre;
  const facteur = [1.5, 2.1, 3.6, 6.5][etape];
  const cadre: Props["cadre"] = facteur && !revele ? autour(lieu, facteur, 6) : revele && etape < 4 ? autour(lieu, 4, 40) : [x, y, x + w, y + h];
  return (
    <SceneCarte
      donnees={donnees} etats={etats} cadre={cadre} marge={1} noms={revele ? [lieu] : []}
      description={revele ? `Carte : ${lieu.nom}` : "Silhouette à deviner"}
    />
  );
}
