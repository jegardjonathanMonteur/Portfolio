"use client";

import { jourLocal, nouvelleGraine } from "@/lib/jeu/hasard";
import { creerPartie } from "@/lib/jeu/manches";
import { adresse, modeParId, MONDES, SITE_URL } from "@/lib/jeu/mondes";
import {
  couperSon, defiDuJour, jouerSon, lireRecord, rangerDefi, rangerRecord, sonCoupe, useDonnees, useHauteurVisible, type DefiFait,
} from "@/lib/jeu/navigateur";
import { nombre } from "@/lib/jeu/texte";
import type { ModeId, MondeId, Resultat } from "@/lib/jeu/types";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MancheVue } from "./MancheVue";

type Duel = { graine: string; score: number | null };

/** Lien reçu d'un ami : ?duel=GRAINE&score=740 */
function lireDuel(): Duel | null {
  const p = new URLSearchParams(window.location.search);
  const graine = p.get("duel");
  if (!graine || !/^[A-Z0-9]{4,12}$/.test(graine)) return null;
  const s = Number.parseInt(p.get("score") ?? "", 10);
  return { graine, score: Number.isFinite(s) && s >= 0 && s <= 1000 ? s : null };
}

/** Une partie en solo : libre, Défi du jour ou duel reçu par lien. */
export function Partie({ monde, mode }: { monde: MondeId; mode: ModeId }) {
  const fiche = modeParId(monde, mode);
  const { pret, erreur, reessayer } = useDonnees(monde, mode);
  const [graine, setGraine] = useState<string | null>(null);
  const [duel, setDuel] = useState<Duel | null>(null);
  const [resultats, setResultats] = useState<Resultat[]>([]);
  const [n, setN] = useState(0);
  const [fait, setFait] = useState<DefiFait | null>(null);
  const [muet, setMuet] = useState(false);
  const [record, setRecord] = useState({ valeur: 0, nouveau: false });
  useHauteurVisible();

  useEffect(() => {
    setMuet(sonCoupe());
    setRecord({ valeur: lireRecord(monde, mode), nouveau: false });
    if (mode === "defi") {
      setFait(defiDuJour(monde));
      setGraine(jourLocal());
      return;
    }
    const d = lireDuel();
    setDuel(d);
    setGraine(d?.graine ?? nouvelleGraine());
  }, [monde, mode]);

  const manches = useMemo(
    () => (pret && graine ? creerPartie(monde, mode, graine, pret.donnees, pret.questions) : null),
    [pret, graine, monde, mode],
  );
  const score = resultats.reduce((s, r) => s + r.points, 0);
  const total = manches?.length ?? (mode === "defi" ? 5 : 10);
  const finie = !!manches && n >= manches.length;

  const finir = useCallback((r: Resultat) => setResultats((l) => [...l, r]), []);
  const suivant = useCallback(() => setN((v) => v + 1), []);

  const range = useRef("");
  useEffect(() => {
    if (!finie || !graine || range.current === graine) return;
    range.current = graine;
    jouerSon("victoire");
    if (mode === "defi") setFait(rangerDefi(monde, graine, resultats.map((r) => r.points), resultats.map((r) => r.nom)));
    else {
      const nouveau = rangerRecord(monde, mode, score);
      setRecord({ valeur: Math.max(score, lireRecord(monde, mode)), nouveau });
    }
  }, [finie, graine, mode, monde, resultats, score]);

  function rejouer() {
    window.history.replaceState(null, "", window.location.pathname);
    setDuel(null);
    setResultats([]);
    setN(0);
    setGraine(nouvelleGraine());
  }

  // Entrée = manche suivante
  const manchefinie = resultats.length > n;
  useEffect(() => {
    if (!manchefinie || finie) return;
    const touche = (e: KeyboardEvent) => {
      if (e.key !== "Enter" || e.repeat || (e.target as HTMLElement).closest?.("a,button")) return;
      e.preventDefault();
      suivant();
    };
    // Un temps mort : l'Entrée qui valide la réponse ne doit pas passer la manche
    const t = setTimeout(() => window.addEventListener("keydown", touche), 250);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", touche);
    };
  }, [manchefinie, finie, suivant]);

  if (erreur) {
    return (
      <div className="vx-attente">
        <p>La carte ne s’est pas chargée.</p>
        <button type="button" className="vx-bouton" onClick={reessayer}>Réessayer</button>
      </div>
    );
  }
  if (!manches || !pret || !graine) return <div className="vx-attente" aria-busy="true"><p>{fiche.nom}</p></div>;

  if (finie || (mode === "defi" && fait && !resultats.length)) {
    const points = finie ? resultats.map((r) => r.points) : fait!.points;
    const noms = finie ? resultats.map((r) => r.nom) : fait!.noms;
    return <Bilan {...{ monde, mode, graine, points, noms, duel, record, serie: fait?.serie ?? 0, rejouer }} />;
  }

  return (
    <MancheVue
      key={`${graine}-${n}`}
      monde={monde}
      donnees={pret.donnees}
      manche={manches[n]}
      onFini={finir}
      entete={
        <header className="vx-entete">
          <span>{n + 1}<i>/{total}</i></span>
          <span className="vx-score">{nombre(score)}<i> pts</i></span>
          <button
            type="button" className="vx-son" aria-pressed={!muet}
            onClick={() => { couperSon(!muet); setMuet(!muet); if (muet) jouerSon("ui"); }}
          >
            {muet ? "Son coupé" : "Son"}
          </button>
          {duel?.score != null ? <p className="vx-abattre">À battre : <b>{nombre(duel.score)}</b></p> : null}
        </header>
      }
      suite={
        <button type="button" className="vx-bouton" onClick={suivant}>
          {n + 1 < manches.length ? "Suivant" : "Voir mon score"}
        </button>
      }
    />
  );
}

type PropsBilan = {
  monde: MondeId; mode: ModeId; graine: string; points: number[]; noms: string[]; duel: Duel | null;
  record: { valeur: number; nouveau: boolean }; serie: number; rejouer: () => void;
};

/** Fin de partie : chaque manche est une bande, plus ou moins longue. Ton score dessine un drapeau. */
function Bilan({ monde, mode, graine, points, noms, duel, record, serie, rejouer }: PropsBilan) {
  const M = MONDES[monde], fiche = modeParId(monde, mode);
  const score = points.reduce((a, b) => a + b, 0), max = points.length * 100;
  const [copie, setCopie] = useState("");
  const defi = mode === "defi";

  const lien = defi ? `${SITE_URL}${adresse(monde, mode)}` : `${SITE_URL}${adresse(monde, mode)}?duel=${graine}&score=${score}`;
  const texte = defi
    ? `${M.marque} ${M.suite}, Défi du ${new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long" })} : ${score}/${max}\n${points.map((p) => (p >= 80 ? "🟦" : p >= 40 ? "🟨" : p > 0 ? "🟧" : "⬜")).join("")}`
    : `J’ai fait ${nombre(score)} sur ${nombre(max)} à ${M.marque} ${M.suite} (${fiche.nom}). Tu as les mêmes questions, à toi :`;

  async function partager() {
    const tactile = window.matchMedia("(pointer: coarse)").matches;
    try {
      if (tactile && navigator.share) return await navigator.share({ text: texte, url: lien });
      await navigator.clipboard.writeText(`${texte}\n${lien}`);
      setCopie("Copié. Colle-le où tu veux.");
    } catch (e) {
      if ((e as Error).name !== "AbortError") setCopie(lien);
    }
  }

  const face = duel?.score == null ? null : score > duel.score ? `Gagné : ton ami avait fait ${nombre(duel.score)}.` : score === duel.score ? `Égalité, ${nombre(score)} partout.` : `Perdu : ton ami avait fait ${nombre(duel.score)}.`;
  const autres = M.modes.filter((m) => m.id !== mode).slice(0, 3);

  return (
    <div className="vx-manche" data-genre="bilan">
      <section className="vx-guindant">
        <p className="vx-theme">{fiche.nom}</p>
        <h2 className="vx-total">{nombre(score)}<i>/{nombre(max)}</i></h2>
        {face ? <p className="vx-mot">{face}</p> : null}
        {defi ? (
          <p className="vx-mot">{serie > 1 ? `${serie} jours de suite. ` : ""}Prochain défi à minuit.</p>
        ) : (
          <p className="vx-mot">{record.nouveau ? "C’est ton record." : `Ton record : ${nombre(record.valeur)}.`}</p>
        )}
        <div className="vx-actions">
          {defi ? null : <button type="button" className="vx-bouton" onClick={rejouer}>Rejouer</button>}
          <button type="button" className={defi ? "vx-bouton" : "vx-bouton creux"} onClick={() => void partager()}>
            {defi ? "Partager mon score" : "Défier un ami"}
          </button>
        </div>
        {copie ? <p className="vx-indice" role="status">{copie}</p> : null}
        <nav className="vx-suite" aria-label="Autres jeux">
          {autres.map((m) => <Link prefetch={false} key={m.id} href={adresse(monde, m.id)}>{m.nom}</Link>)}
        </nav>
      </section>
      <ol className="vx-battant vx-resultat" style={{ ["--nb" as string]: points.length }}>
        {points.map((p, i) => (
          <li key={i} style={{ ["--p" as string]: `${p}%`, ["--i" as string]: i }}>
            <span>{noms[i]}</span>
            <b>{p}</b>
          </li>
        ))}
      </ol>
    </div>
  );
}
