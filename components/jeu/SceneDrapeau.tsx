"use client";

import { useTaille } from "@/lib/jeu/navigateur";
import type { Lieu } from "@/lib/jeu/types";
import { useState } from "react";

/** Part de la largeur du drapeau visible à chaque étape (la dernière : drapeau entier) */
const PARTS = [0.15, 0.24, 0.4, 0.66, 1];

type Props = { lieu: Lieu; point?: [number, number]; etape?: number; /** Tout le drapeau, tout de suite */ entier?: boolean; /** Une fois la réponse donnée */ nom: string };

/** Le drapeau remplit la scène, bord à bord, et s'ouvre à chaque dézoom. */
export function SceneDrapeau({ lieu, point = [0.5, 0.5], etape = 0, entier: tout = false, nom }: Props) {
  const [ref, { l, h }] = useTaille<HTMLDivElement>();
  const [essai, setEssai] = useState(0); // image coupée en route : on la redemande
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
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={lieu.id}
          src={`/vexi/drapeaux/${lieu.id.toLowerCase()}.svg${essai ? `?essai=${essai}` : ""}`}
          onError={() => setTimeout(() => setEssai((n) => Math.min(n + 1, 4)), 300)}
          alt={nom ? `Drapeau : ${nom}` : entier ? "Drapeau à deviner" : "Détail d’un drapeau à deviner"}
          draggable={false}
          className={entier && lieu.id !== "NP" ? "entier" : ""}
          style={{ width: e, height: eh, left: x, top: y }}
        />
      ) : null}
    </div>
  );
}
