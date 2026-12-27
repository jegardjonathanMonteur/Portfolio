"use client";

import { MONDES } from "@/lib/jeu/mondes";
import { estBon, nomManche, POINTS, versLeBon } from "@/lib/jeu/manches";
import { jouerSon } from "@/lib/jeu/navigateur";
import type { Donnees, Lieu, Manche, MondeId, Resultat } from "@/lib/jeu/types";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Saisie } from "./Saisie";
import { SceneCarte, SceneSilhouette, autour } from "./SceneCarte";
import { SceneDrapeau, Vignette } from "./SceneDrapeau";

type Props = {
  monde: MondeId;
  donnees: Donnees;
  manche: Manche;
  /** Haut de la colonne : numéro de manche, chrono… */
  entete: ReactNode;
  /** Bas de la colonne une fois la manche finie : bouton « Suivant », attente des autres… */
  suite: ReactNode;
  /** Salon en ligne : c'est l'arbitre qui compte les points (bonus de vitesse compris) */
  salon?: boolean;
  /** Salon en ligne : le temps est écoulé */
  tempsFini?: boolean;
  /** Contre-la-montre : la couleur suffit, pas d'explication, rien ne bouge */
  rapide?: boolean;
  onFini: (r: Resultat) => void;
};

/**
 * Une manche. L'écran est un drapeau : à gauche la colonne (le guindant) porte la question,
 * à droite la scène (le battant) porte l'image. Remettre une `key` par manche.
 */
export function MancheVue({ monde, donnees, manche, entete, suite, salon = false, tempsFini = false, rapide = false, onFini }: Props) {
  const M = MONDES[monde];
  const bareme: readonly number[] = POINTS[manche.genre];
  /** Quatre réponses à cliquer (texte ou images) */
  const qcm = "bon" in manche;
  const [etape, setEtape] = useState(0);
  const [essais, setEssais] = useState<Lieu[]>([]);
  const [choisi, setChoisi] = useState<number | null>(null);
  const [mot, setMot] = useState("");
  const [fini, setFini] = useState<Resultat | null>(null);
  const clos = useRef(false);
  const exclus = useMemo(() => new Set(essais.map((e) => e.id)), [essais]);

  const terminer = useCallback(
    (trouve: boolean, aEtape: number) => {
      if (clos.current) return;
      clos.current = true;
      const r = { points: trouve ? bareme[aEtape] : 0, etape: aEtape, trouve, nom: nomManche(manche) };
      jouerSon(trouve ? "succes" : "echec");
      setFini(r);
      onFini(r);
    },
    [bareme, manche, onFini],
  );
  useEffect(() => {
    if (tempsFini) terminer(false, etape);
  }, [tempsFini, terminer, etape]);

  function rater(message: string) {
    setMot(message);
    if (etape + 1 >= bareme.length) terminer(false, etape);
    else {
      setEtape(etape + 1);
      jouerSon("ui");
    }
  }
  function proposer(l: Lieu) {
    if (clos.current || "bon" in manche || exclus.has(l.id)) return;
    if (estBon(manche.lieu, l, monde)) {
      setMot(l.id === manche.lieu.id ? "" : `${l.nom} ? C’était ${manche.lieu.nom}, mais leurs drapeaux sont presque jumeaux : compté bon.`);
      return terminer(true, etape);
    }
    setEssais((e) => [...e, l]);
    if (manche.genre === "zoom") {
      rater(l.grp === manche.lieu.grp ? `${l.nom} ? Non, mais ${M.indice === "Continent" ? "c’est le bon continent" : `c’est la bonne ${M.indice.toLowerCase()}`}.` : `${l.nom} ? Non.`);
    } else rater(`${l.nom} ? Non. ${versLeBon(l, manche.lieu, monde)}`);
  }
  function repondre(i: number) {
    if (clos.current || !("bon" in manche)) return;
    setChoisi(i);
    terminer(i === manche.bon, 0);
  }

  // Touches 1 à 4 (la rangée du haut marche aussi sur un clavier français, sans Maj)
  const rep = useRef(repondre);
  rep.current = repondre;
  useEffect(() => {
    if (!qcm) return;
    const touche = (e: KeyboardEvent) => {
      const n = /^(?:Digit|Numpad)([1-4])$/.exec(e.code);
      if (n && !e.ctrlKey && !e.metaKey && !e.altKey) rep.current(+n[1] - 1);
    };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [qcm]);

  const etatsCarte = useMemo(() => {
    const e: Record<string, "faux" | "juste" | "rate"> = {};
    for (const l of essais) e[l.id] = "faux";
    if (fini && manche.genre === "carte") e[manche.lieu.id] = fini.trouve ? "juste" : "rate";
    return e;
  }, [essais, fini, manche]);
  const nomsCarte = useMemo(() => (manche.genre === "carte" ? [...essais, ...(fini ? [manche.lieu] : [])] : []), [essais, fini, manche]);
  const [x, y, w, h] = donnees.cadre;
  const cadreCarte: [number, number, number, number] =
    fini && manche.genre === "carte" ? autour(manche.lieu, monde === "monde" ? 3.2 : 4, monde === "monde" ? 90 : 60) : [x, y, x + w, y + h];

  return (
    <div className="vx-manche" data-genre={manche.genre} data-fini={fini && !rapide ? "" : undefined}>
      <section className="vx-guindant" aria-live="polite">
        {entete}

        {manche.genre === "culture" ? (
          <>
            <p className="vx-theme">{manche.question.t}</p>
            <h2 className="vx-question">{manche.question.q}</h2>
          </>
        ) : manche.genre === "miroir" ? (
          <>
            <p className="vx-theme">{monde === "monde" ? "Trouve son drapeau" : "Trouve sa forme"}</p>
            <h2 className="vx-question">{manche.lieu.nom}</h2>
          </>
        ) : (
          <>
            {manche.genre !== "carte" ? (
              <h2 className="vx-question">{fini && !rapide ? manche.lieu.nom : monde === "monde" ? "C’est le drapeau de quel pays ?" : `C’est quel ${M.unite} ?`}</h2>
            ) : (
              <>
                <p className="vx-theme">{manche.indice === "cap" ? `Clique sur son ${M.unite}` : "Clique sur la carte"}<span className="vx-doigt">, pince pour zoomer</span></p>
                <h2 className="vx-question vx-cible">
                  {monde === "monde" && manche.indice === "nom" ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={`/vexi/vignettes/${manche.lieu.id.toLowerCase()}.webp`} alt="" />
                  ) : null}
                  {manche.indice === "cap" ? manche.lieu.cap : manche.lieu.nom}
                </h2>
              </>
            )}

            {/* Le gros plan surprend : on dit ce qu'on regarde tant que rien n'a bougé */}
            {manche.genre === "zoom" && !fini && etape === 0 ? (
              <p className="vx-aide">{monde === "monde" ? "Voici un morceau du drapeau." : "Voici sa forme, sans ses voisins."} Dézoome si tu bloques.</p>
            ) : null}

            {/* L'échelle des points : une bande par essai, comme les bandes d'un drapeau */}
            {qcm ? null : <ol className="vx-echelle" aria-label={fini ? `${fini.points} points` : `${bareme[etape]} points à prendre`}>
              {bareme.map((p, i) => (
                <li key={p} className={fini?.trouve && i === etape ? "pris" : i < etape || (fini && !fini.trouve) ? "perdu" : i === etape && !fini ? "actuel" : ""}>
                  {p}
                </li>
              ))}
            </ol>}

            {!fini && manche.genre === "zoom" ? (
              <>
                <Saisie lieux={donnees.lieux} exclus={exclus} monde={monde} onChoisir={proposer} invite={monde === "monde" ? "Écris un pays" : monde === "france" ? "Un nom ou un numéro" : "Écris un État"} />
                {etape + 1 < bareme.length ? (
                  <button type="button" className="vx-lien" onClick={() => rater("")}>
                    Dézoomer <span>(−{bareme[etape] - bareme[etape + 1]} points)</span>
                  </button>
                ) : (
                  <button type="button" className="vx-lien" onClick={() => terminer(false, etape)}>Donner ma langue au chat</button>
                )}
                {etape >= 3 ? <p className="vx-indice">{M.indice} : <b>{manche.lieu.grp}</b></p> : null}
              </>
            ) : null}
          </>
        )}

        {mot || (manche.genre === "carte" && !fini) ? <p className={manche.genre === "carte" ? "vx-mot reserve" : "vx-mot"}>{mot}</p> : null}

        {fini && !rapide ? (
          <div className="vx-verdict">
            <p className="vx-points">{fini.trouve ? (salon ? "Trouvé" : `+${fini.points}`) : tempsFini && !essais.length && choisi === null ? "Trop tard" : "Raté"}</p>
            {manche.genre === "culture" ? (
              <p className="vx-info">
                {!fini.trouve ? <b>{manche.question.b}. </b> : null}
                {manche.question.i}{" "}
                <a href={manche.question.w} target="_blank" rel="noopener noreferrer">Wikipédia</a>
              </p>
            ) : (
              <p className="vx-info">
                <b>{manche.genre === "carte" && manche.indice === "cap" ? `${manche.lieu.nom}. ` : ""}</b>
                {M.chef} : {manche.lieu.cap}. {monde !== "monde" ? `${M.indice} : ${manche.lieu.grp}. ` : ""}
                {manche.lieu.info ?? ""}
              </p>
            )}
            {suite}
          </div>
        ) : null}
      </section>

      <div className="vx-battant">
        {manche.genre === "miroir" ? (
          <ol className="vx-miroir">
            {manche.choix.map((c, i) => (
              <li key={c.id} className={fini ? (i === manche.bon ? "juste" : i === choisi ? "faux" : "autre") : ""}>
                <button type="button" disabled={!!fini} onClick={() => repondre(i)}>
                  <Vignette lieu={c} monde={monde} alt={fini ? c.nom : `Image ${i + 1}`} />
                  <span><kbd>{i + 1}</kbd>{fini ? c.nom : ""}</span>
                </button>
              </li>
            ))}
          </ol>
        ) : manche.genre === "culture" ? null : manche.genre === "carte" ? (
          <SceneCarte
            donnees={donnees} etats={etatsCarte} noms={nomsCarte} cadre={cadreCarte} marge={fini ? 1 : 1.04}
            onToucher={proposer} description={`Carte à cliquer : ${M.nom}`}
          />
        ) : (
          <div className="vx-image">
            {monde !== "monde" ? (
              <SceneSilhouette donnees={donnees} lieu={manche.lieu} etape={etape} revele={!!fini && !rapide} />
            ) : manche.genre === "choix" ? (
              <SceneDrapeau lieu={manche.lieu} entier nom={fini ? manche.lieu.nom : ""} />
            ) : (
              <SceneDrapeau lieu={manche.lieu} point={manche.point} etape={etape} entier={!!fini} nom={fini ? manche.lieu.nom : ""} />
            )}
          </div>
        )}
        {manche.genre === "culture" || manche.genre === "choix" ? (
          <ol className="vx-bandes">
            {manche.choix.map((c, i) => (
              <li key={c} className={fini ? (i === manche.bon ? "juste" : i === choisi ? "faux" : "autre") : ""}>
                <button type="button" disabled={!!fini} onClick={() => repondre(i)}>
                  <kbd>{i + 1}</kbd>
                  {c}
                </button>
              </li>
            ))}
          </ol>
        ) : null}
      </div>
    </div>
  );
}
