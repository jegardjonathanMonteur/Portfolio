"use client";

import { adresse, modeParId, MONDES, SITE_URL } from "@/lib/jeu/mondes";
import { jouerSon, lireCites, lireRecord, rangerCites, rangerRecord, useDonnees, useHauteurVisible } from "@/lib/jeu/navigateur";
import { duree, nomme } from "@/lib/jeu/texte";
import type { Donnees, Lieu, MondeId } from "@/lib/jeu/types";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AutresJeux, usePartage } from "./Partie";
import { SceneCarte } from "./SceneCarte";

/** « Les 197 » : on cite les lieux de tête, la carte se remplit. */
export function Citer({ monde }: { monde: MondeId }) {
  const { pret, erreur, reessayer } = useDonnees(monde, "tous");
  useHauteurVisible();
  if (erreur) {
    return (
      <div className="vx-attente">
        <p>La carte ne s’est pas chargée.</p>
        <button type="button" className="vx-bouton" onClick={reessayer}>Réessayer</button>
      </div>
    );
  }
  return pret ? <Jeu monde={monde} donnees={pret.donnees} /> : <div className="vx-attente" aria-busy="true"><p>{modeParId(monde, "tous").nom}</p></div>;
}

function Jeu({ monde, donnees }: { monde: MondeId; donnees: Donnees }) {
  const M = MONDES[monde], nb = donnees.lieux.length;
  const [ids, setIds] = useState<string[]>(() => lireCites(monde)?.ids ?? []);
  const [secondes, setSecondes] = useState(() => lireCites(monde)?.secondes ?? 0);
  const [enCours, setEnCours] = useState(false);
  const [fini, setFini] = useState(false);
  const [texte, setTexte] = useState("");
  const [vu, setVu] = useState<Lieu | null>(null);
  const [record, setRecord] = useState(0);
  const champ = useRef<HTMLInputElement>(null);
  const trouves = useMemo(() => new Set(ids), [ids]);
  const etat = nomme(texte, donnees.lieux, trouves);

  useEffect(() => {
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) champ.current?.focus({ preventScroll: true });
  }, []);
  // Le temps part à la première lettre
  useEffect(() => {
    if (!enCours || fini) return;
    const depart = Date.now() - secondes * 1000;
    const t = setInterval(() => setSecondes(Math.floor((Date.now() - depart) / 1000)), 500);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enCours, fini]);

  const arreter = useCallback(
    (liste: string[]) => {
      const nouveau = rangerRecord(monde, "tous", liste.length);
      setRecord(nouveau ? -1 : lireRecord(monde, "tous"));
      rangerCites(monde, null);
      setFini(true);
      setVu(null);
      jouerSon("victoire");
    },
    [monde],
  );
  function trouver(l: Lieu) {
    const liste = [...ids, l.id];
    setIds(liste);
    setTexte("");
    setVu(l);
    if (liste.length === nb) return arreter(liste);
    rangerCites(monde, { ids: liste, secondes });
    jouerSon("succes");
  }
  function ecrire(v: string) {
    setEnCours(true);
    const e = nomme(v, donnees.lieux, trouves);
    if (e.lieu && e.net) trouver(e.lieu);
    else setTexte(v);
  }
  function rejouer() {
    setIds([]);
    setSecondes(0);
    setEnCours(false);
    setFini(false);
    setVu(null);
    setTexte("");
  }

  const etats = useMemo(() => {
    const e: Record<string, "juste" | "rate"> = {};
    for (const l of donnees.lieux) if (trouves.has(l.id)) e[l.id] = "juste"; else if (fini) e[l.id] = "rate";
    return e;
  }, [donnees, trouves, fini]);
  const noms = useMemo(() => (vu ? [vu] : []), [vu]);
  const [x, y, w, h] = donnees.cadre;
  const cadre: [number, number, number, number] = [x, y, x + w, y + h];
  const manque = fini ? donnees.lieux.filter((l) => !trouves.has(l.id)).sort((a, b) => a.nom.localeCompare(b.nom, "fr")) : [];
  const [copie, partager] = usePartage(`J’ai cité ${ids.length} ${M.unites} sur ${nb} de tête, en ${duree(secondes)}, sur ${M.marque} ${M.suite}. Et toi ?`, `${SITE_URL}${adresse(monde, "tous")}`);

  return (
    <div className="vx-manche" data-genre="tous" data-fini={fini ? "" : undefined}>
      <section className="vx-guindant" aria-live="polite">
        <header className="vx-entete">
          <span>{ids.length}<i>/{nb}</i></span>
          <span className="vx-temps">{duree(secondes)}</span>
        </header>
        {fini ? (
          <>
            <h2 className="vx-question">{manque.length ? `Il t’en manquait ${manque.length}` : `Tous ! Les ${nb}, sans exception.`}</h2>
            <p className="vx-mot">{record < 0 ? "C’est ton record." : `Ton record : ${record}.`}</p>
            <div className="vx-actions">
              <button type="button" className="vx-bouton" onClick={rejouer}>Recommencer</button>
              <button type="button" className="vx-bouton creux" onClick={partager}>Partager</button>
            </div>
            {copie ? <p className="vx-indice" role="status">{copie}</p> : null}
            {manque.length ? <p className="vx-info vx-manque" tabIndex={0}>{manque.map((l) => l.nom).join(", ")}.</p> : null}
            <AutresJeux monde={monde} mode="tous" />
          </>
        ) : (
          <>
            <h2 className="vx-question">Cite {monde === "usa" ? "les 50 États" : `les ${nb} ${M.unites}`}</h2>
            <form
              className="vx-saisie"
              onSubmit={(e) => {
                e.preventDefault();
                if (etat.lieu) trouver(etat.lieu);
              }}
            >
              <input
                ref={champ} type="text" value={texte} onChange={(e) => ecrire(e.target.value)} autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="done"
                placeholder={monde === "monde" ? "Écris un pays" : monde === "france" ? "Écris un département" : "Écris un État"}
                aria-label={monde === "monde" ? "Écris un pays" : monde === "france" ? "Écris un département" : "Écris un État"}
              />
            </form>
            <p className="vx-mot reserve">
              {etat.lieu ? <>Entrée pour valider <b>{etat.lieu.nom}</b></> : etat.deja ? <>{etat.deja.nom} : déjà trouvé</> : vu ? (
                <span className="vx-dernier">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {monde === "monde" ? <img src={`/vexi/vignettes/${vu.id.toLowerCase()}.webp`} alt="" /> : null}
                  <span><b>{vu.nom}</b>, {vu.cap}</span>
                </span>
              ) : ids.length ? "On reprend où tu en étais." : "Pas besoin des accents ni des tirets."}
            </p>
            <button type="button" className="vx-lien" onClick={() => arreter(ids)}>J’arrête, montre-moi le reste</button>
          </>
        )}
      </section>
      <div className="vx-battant">
        <SceneCarte
          donnees={donnees} etats={etats} noms={noms} cadre={cadre} marge={1.04} toutVoir
          onToucher={(l) => { if (fini || trouves.has(l.id)) setVu(l); }}
          description={`Carte : ${M.nom}, ${ids.length} sur ${nb}`}
        />
      </div>
    </div>
  );
}
