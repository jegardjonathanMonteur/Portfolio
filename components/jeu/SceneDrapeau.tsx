"use client";

import { useTaille } from "@/lib/jeu/navigateur";
import type { Lieu, MondeId } from "@/lib/jeu/types";
import { useState, type CSSProperties } from "react";

/** Part de la largeur du drapeau visible à chaque étape (la dernière : drapeau entier) */
const PARTS = [0.15, 0.24, 0.4, 0.66, 1];

/** Un drapeau de Wikimedia. Coupé en route, on le redemande. */
function Drapeau({ lieu, alt, className, style }: { lieu: Lieu; alt: string; className?: string; style?: CSSProperties }) {
  const [essai, setEssai] = useState(0);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/vexi/drapeaux/${lieu.id.toLowerCase()}.svg${essai ? `?essai=${essai}` : ""}`}
      onError={() => setTimeout(() => setEssai((n) => Math.min(n + 1, 4)), 300)}
      alt={alt} draggable={false} className={className} style={style}
    />
  );
}

/** Miroir : une des quatre images à cliquer */
export function Vignette({ lieu, monde, alt }: { lieu: Lieu; monde: MondeId; alt: string }) {
  if (monde === "monde") return <Drapeau lieu={lieu} alt={alt} className={lieu.id === "NP" ? "" : "entier"} />;
  const [a, b, c, d] = lieu.bb;
  return <svg viewBox={`${a} ${b} ${c - a} ${d - b}`} role="img" aria-label={alt}><path d={lieu.d} /></svg>;
}

type Props = { lieu: Lieu; point?: [number, number]; etape?: number; /** Tout le drapeau, tout de suite */ entier?: boolean; /** Une fois la réponse donnée */ nom: string };

/** Le drapeau remplit la scène, bord à bord, et s'ouvre à chaque dézoom. */
export function SceneDrapeau({ lieu, point = [0.5, 0.5], etape = 0, entier: tout = false, nom }: Props) {
  const [ref, { l, h }] = useTaille<HTMLDivElement>();
  const R = lieu.ratio ?? 1.5;
  const entier = tout || etape >= PARTS.length - 1;

  // e = largeur du drapeau à l'écran, en pixels
  const contenu = Math.min(l * 0.82, h * 0.78 * R);
  const e = entier ? contenu : Math.max(l / PARTS[etape], h * R);
  const eh = e / R;
  const borne = (v: number, min: number) => Math.min(0, Math.max(min, v));
  const x = entier ? (l - e) / 2 : borne(l / 2 - point[0] * e, l - e);
  const y = entier ? (h - eh) / 2 : borne(h / 2 - point[1] * eh, h - eh);

  return (
    <div ref={ref} className="vx-drapeau">
      {l > 0 ? (
        <Drapeau
          key={lieu.id}
          lieu={lieu}
          alt={nom ? `Drapeau : ${nom}` : entier ? "Drapeau à deviner" : "Détail d’un drapeau à deviner"}
          className={entier && lieu.id !== "NP" ? "entier" : ""}
          style={{ width: e, height: eh, left: x, top: y }}
        />
      ) : null}
    </div>
  );
}
