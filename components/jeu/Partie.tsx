"use client";

import { jourLocal, nouvelleGraine } from "@/lib/jeu/hasard";
import { CHRONO, creerPartie, NB_MANCHES } from "@/lib/jeu/manches";
import { adresse, modeParId, MONDES, SITE_URL } from "@/lib/jeu/mondes";
import {
  couperSon, defiDuJour, jouerSon, lireRecord, rangerDefi, rangerRecord, sonCoupe, useDonnees, useHauteurVisible, type DefiFait,
} from "@/lib/jeu/navigateur";
import { nombre } from "@/lib/jeu/texte";
import type { ModeId, MondeId, Resultat } from "@/lib/jeu/types";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { QrAppli } from "./QrAppli";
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
  const chrono = mode === "chrono";
  const [reste, setReste] = useState(CHRONO);
  const score = chrono ? resultats.filter((r) => r.trouve).length : resultats.reduce((s, r) => s + r.points, 0);
  const total = manches?.length ?? (mode === "defi" ? NB_MANCHES.defi : NB_MANCHES.partie);
  const finie = !!manches && (n >= manches.length || (chrono && reste <= 0));

  // Contre-la-montre : l'heure de fin est fixée une fois, un onglet endormi ne gagne pas de temps
  const enJeu = chrono && !!manches && !!graine;
  useEffect(() => {
    if (!enJeu) return;
    const fin = Date.now() + CHRONO * 1000;
    const tic = () => {
      const s = Math.max(0, Math.ceil((fin - Date.now()) / 1000));
      setReste(s);
      if (!s) clearInterval(t);
    };
    const t = setInterval(tic, 200);
    tic();
    return () => clearInterval(t);
  }, [enJeu, graine]);

  const finir = useCallback((r: Resultat) => setResultats((l) => [...l, r]), []);
  const suivant = useCallback(() => setN((v) => v + 1), []);
  const dernier = resultats.length > n ? resultats[n] : null;
  useEffect(() => {
    if (!chrono || !dernier) return;
    const t = setTimeout(suivant, dernier.trouve ? 350 : 1200); // raté : le temps de lire la bonne réponse
    return () => clearTimeout(t);
  }, [chrono, dernier, suivant]);

  // Les drapeaux suivants sont demandés d'avance : au chrono, on n'attend pas le réseau
  useEffect(() => {
    if (monde !== "monde" || !manches) return;
    for (const m of manches.slice(n + 1, n + 4)) {
      for (const l of m.genre === "miroir" ? m.choix : m.genre === "choix" || m.genre === "zoom" ? [m.lieu] : []) new Image().src = `/vexi/drapeaux/${l.id.toLowerCase()}.svg`;
    }
  }, [monde, manches, n]);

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
    setReste(CHRONO);
    setGraine(nouvelleGraine());
  }

  // Entrée = manche suivante
  const manchefinie = resultats.length > n;
  useEffect(() => {
    if (!manchefinie || finie || chrono) return;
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
  }, [manchefinie, finie, chrono, suivant]);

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
    if (chrono) return <BilanChrono {...{ monde, graine, resultats, duel, record, rejouer }} />;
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
      rapide={chrono}
      entete={
        <header className="vx-entete">
          {chrono ? <span className={reste <= 10 ? "vx-reste-temps presse" : "vx-reste-temps"}>{reste}<i> s</i></span> : <span>{n + 1}<i>/{total}</i></span>}
          <span className="vx-score">{nombre(score)}<i>{chrono ? (score > 1 ? " trouvés" : " trouvé") : " pts"}</i></span>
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

/** Copie le texte, ou ouvre la feuille de partage du téléphone */
export function usePartage(texte: string, lien: string): [string, () => void] {
  const [copie, setCopie] = useState("");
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
  return [copie, () => void partager()];
}

export function AutresJeux({ monde, mode }: { monde: MondeId; mode: ModeId }) {
  const liste = MONDES[monde].modes, i = liste.findIndex((m) => m.id === mode);
  return (
    <>
      <QrAppli monde={monde} className="fin" />
      <nav className="vx-suite" aria-label="Autres jeux">
        {[1, 2, 3].map((k) => liste[(i + k) % liste.length]).map((m) => <Link prefetch={false} key={m.id} href={adresse(monde, m.id)}>{m.nom}</Link>)}
        <Link prefetch={false} href={adresse(monde)}>Tous les modes</Link>
      </nav>
    </>
  );
}

const duelTexte = (duel: Duel | null, score: number) =>
  duel?.score == null ? null : score > duel.score ? `Gagné : ton ami avait fait ${nombre(duel.score)}.` : score === duel.score ? `Égalité, ${nombre(score)} partout.` : `Perdu : ton ami avait fait ${nombre(duel.score)}.`;

type PropsChrono = { monde: MondeId; graine: string; resultats: Resultat[]; duel: Duel | null; record: { valeur: number; nouveau: boolean }; rejouer: () => void };

/** Fin du contre-la-montre : combien de trouvés, et la liste de ce qui est passé */
function BilanChrono({ monde, graine, resultats, duel, record, rejouer }: PropsChrono) {
  const M = MONDES[monde], bons = resultats.filter((r) => r.trouve).length, face = duelTexte(duel, bons);
  const [copie, partager] = usePartage(
    `J’ai trouvé ${bons} ${bons > 1 ? M.unites : M.unite} en ${CHRONO} secondes à ${M.marque} ${M.suite}. Tu as les mêmes, à toi :`,
    `${SITE_URL}${adresse(monde, "chrono")}?duel=${graine}&score=${bons}`,
  );
  return (
    <div className="vx-manche" data-genre="bilan">
      <section className="vx-guindant">
        <p className="vx-theme">En {CHRONO} secondes</p>
        <h2 className="vx-total">{bons}<i> {bons > 1 ? "trouvés" : "trouvé"}</i></h2>
        {face ? <p className="vx-mot">{face}</p> : null}
        <p className="vx-mot">{record.nouveau ? "C’est ton record." : `Ton record : ${nombre(record.valeur)}.`}</p>
        <div className="vx-actions">
          <button type="button" className="vx-bouton" onClick={rejouer}>Rejouer</button>
          <button type="button" className="vx-bouton creux" onClick={partager}>Défier un ami</button>
        </div>
        {copie ? <p className="vx-indice" role="status">{copie}</p> : null}
        <AutresJeux monde={monde} mode="chrono" />
      </section>
      <div className="vx-battant vx-defile">
        {resultats.length ? (
          <ol className="vx-noms">{resultats.map((r, i) => <li key={i} className={r.trouve ? "juste" : "faux"}>{r.nom}</li>)}</ol>
        ) : <p>Aucune réponse. Le chrono part dès que l’image s’affiche.</p>}
      </div>
    </div>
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
  const defi = mode === "defi";

  const lien = defi ? `${SITE_URL}${adresse(monde, mode)}` : `${SITE_URL}${adresse(monde, mode)}?duel=${graine}&score=${score}`;
  const texte = defi
    ? `${M.marque} ${M.suite}, Défi du ${new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long" })} : ${score}/${max}\n${points.map((p) => (p >= 80 ? "🟦" : p >= 40 ? "🟨" : p > 0 ? "🟧" : "⬜")).join("")}`
    : `J’ai fait ${nombre(score)} sur ${nombre(max)} à ${M.marque} ${M.suite} (${fiche.nom}). Tu as les mêmes questions, à toi :`;

  const [copie, partager] = usePartage(texte, lien);
  const face = duelTexte(duel, score);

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
          <button type="button" className={defi ? "vx-bouton" : "vx-bouton creux"} onClick={partager}>
            {defi ? "Partager mon score" : "Défier un ami"}
          </button>
        </div>
        {copie ? <p className="vx-indice" role="status">{copie}</p> : null}
        <AutresJeux monde={monde} mode={mode} />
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
