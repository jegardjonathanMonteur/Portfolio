"use client";

import { EPREUVES_DEFI, NB_MANCHES } from "@/lib/jeu/manches";
import { adresse, modeParId, MONDES, ORDRE } from "@/lib/jeu/mondes";
import { defiDuJour, serieEnCours, type DefiFait } from "@/lib/jeu/navigateur";
import { nombre } from "@/lib/jeu/texte";
import type { MondeId } from "@/lib/jeu/types";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Icone } from "./Icone";

type Etat = { date: string; faits: Record<MondeId, DefiFait | null>; serie: number; reste: string };

function lireEtat(monde: MondeId): Etat {
  const m = new Date(), minuit = new Date(m.getFullYear(), m.getMonth(), m.getDate() + 1);
  const min = Math.max(1, Math.ceil((+minuit - +m) / 60000));
  return {
    date: m.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }),
    faits: { monde: defiDuJour("monde"), france: defiDuJour("france"), usa: defiDuJour("usa") },
    serie: serieEnCours(monde),
    reste: min >= 60 ? `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, "0")}` : `${min} min`,
  };
}

const total = (f: DefiFait) => f.points.reduce((a, b) => a + b, 0);
const teinte = (p: number) => (p >= 80 ? "haut" : p >= 30 ? "moyen" : "bas");
const nomJeu = (m: MondeId) => `${MONDES[m].marque} ${MONDES[m].suite}`;

/** Le Défi du jour, en grand sur l'accueil : le programme avant, le résultat après. */
export function DefiVedette({ monde }: { monde: MondeId }) {
  const [e, setE] = useState<Etat | null>(null); // la date dépend du visiteur : rien avant l'ouverture
  useEffect(() => {
    const maj = () => setE(lireEtat(monde));
    maj();
    const t = setInterval(maj, 20000);
    window.addEventListener("focus", maj);
    return () => {
      clearInterval(t);
      window.removeEventListener("focus", maj);
    };
  }, [monde]);

  const fait = e?.faits[monde] ?? null;
  const suivant = fait ? ORDRE.find((m) => !e!.faits[m]) : undefined;
  const cases = fait ? fait.points.map((p, i) => ({ p, nom: fait.noms[i] })) : EPREUVES_DEFI.map(() => null);

  return (
    <section className="vx-defi" data-fait={fait ? "" : undefined} aria-labelledby="defi-du-jour">
      <div className="vx-defi-texte">
        <p className="vx-defi-date">{e?.date ?? "\u00a0"}</p>
        <h2 id="defi-du-jour">Défi du jour</h2>
        {fait ? (
          <p><b className="vx-defi-score">{nombre(total(fait))}<i>/{nombre(fait.points.length * 100)}</i></b> Le prochain arrive dans {e!.reste}.</p>
        ) : (
          <p>{NB_MANCHES.defi} questions, les mêmes pour tout le monde. Une seule tentative.</p>
        )}
        {e && e.serie > 0 ? <p className="vx-defi-serie">{e.serie} jour{e.serie > 1 ? "s" : ""} de suite{fait ? "" : ", ne casse pas ta série"}</p> : null}
        <div className="vx-defi-boutons">
          {fait ? (
            <>
              {suivant ? <Link prefetch={false} href={adresse(suivant, "defi")} className="vx-bouton">Défi {nomJeu(suivant)}</Link> : null}
              <Link prefetch={false} href={adresse(monde, "defi")} className={suivant ? "vx-bouton clair" : "vx-bouton"}>Voir et partager</Link>
            </>
          ) : (
            <Link prefetch={false} href={adresse(monde, "defi")} className="vx-bouton">Jouer le défi</Link>
          )}
        </div>
      </div>
      <ol className="vx-defi-cases" aria-label={fait ? "Tes dix réponses" : "Le programme du jour"}>
        {cases.map((c, i) => (
          <li key={i} className={c ? teinte(c.p) : ""} title={c?.nom}>
            {c ? <b>{c.p}</b> : <Icone nom={EPREUVES_DEFI[i]} />}
            <span>{c ? c.nom : modeParId(monde, EPREUVES_DEFI[i]).nom}</span>
          </li>
        ))}
      </ol>
      <p className="vx-defi-autres">
        {ORDRE.filter((m) => m !== monde).map((m) => (
          <Link key={m} prefetch={false} href={adresse(m, "defi")}>
            Défi {nomJeu(m)}{e?.faits[m] ? <b>{nombre(total(e.faits[m]!))}/{nombre(e.faits[m]!.points.length * 100)}</b> : null}
          </Link>
        ))}
      </p>
    </section>
  );
}

