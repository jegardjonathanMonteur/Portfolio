"use client";

import { nouvelleGraine } from "@/lib/jeu/hasard";
import { creerPartie } from "@/lib/jeu/manches";
import { adresse, modeParId, MONDES, ORDRE, SITE_URL } from "@/lib/jeu/mondes";
import { lirePseudo, rangerPseudo, useDonnees, useHauteurVisible } from "@/lib/jeu/navigateur";
import { nombre } from "@/lib/jeu/texte";
import type { ModeId, MondeId, Resultat } from "@/lib/jeu/types";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { MancheVue } from "./MancheVue";

/** Adresse du serveur de salons (serveur/LISEZ-MOI.md). Vide = duel par lien seulement. */
const SERVEUR = process.env.NEXT_PUBLIC_SALONS ?? "";

type Joueur = { id: string; nom: string; present: boolean; repondu: boolean; score: number; gain: number | null };
type Reglages = { monde: MondeId; mode: Exclude<ModeId, "defi" | "chrono" | "tous">; manches: number };
/** Un salon avance manche par manche : le Contre-la-montre et « Les 197 » se jouent seul */
const EN_SALON = (x: { id: ModeId }) => !["defi", "chrono", "tous"].includes(x.id);
type EtatSalon = {
  code: string; phase: "attente" | "manche" | "pause" | "fin"; hote: string; reglages: Reglages; graine: string; n: number; reste: number; joueurs: Joueur[];
};
type Lien = "ferme" | "connexion" | "ouvert" | "perdu" | "plein";

function monId(): string {
  let id = sessionStorage.getItem("vexi_site_joueur");
  if (!id) sessionStorage.setItem("vexi_site_joueur", (id = nouvelleGraine(16)));
  return id;
}

/** La connexion au salon : se reconnecte seule après une coupure */
function useSalon() {
  const [etat, setEtat] = useState<EtatSalon | null>(null);
  const [lien, setLien] = useState<Lien>("ferme");
  const prise = useRef<WebSocket | null>(null);
  const voulu = useRef<{ code: string; nom: string } | null>(null);
  const essais = useRef(0);

  const ouvrir = useCallback((code: string, nom: string) => {
    voulu.current = { code, nom };
    setLien(essais.current ? "perdu" : "connexion");
    const ws = new WebSocket(`${SERVEUR}/salon/${code}`);
    prise.current = ws;
    ws.onopen = () => ws.send(JSON.stringify({ t: "entrer", id: monId(), nom }));
    ws.onmessage = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.t === "refus") {
        voulu.current = null;
        return setLien("plein");
      }
      essais.current = 0;
      setLien("ouvert");
      setEtat(m);
    };
    ws.onclose = (ev) => {
      if (prise.current !== ws || !voulu.current || ev.code === 4001) return;
      if (ev.code === 4000 || essais.current >= 6) {
        voulu.current = null;
        return setLien("perdu");
      }
      essais.current += 1;
      setLien("perdu");
      setTimeout(() => voulu.current && ouvrir(voulu.current.code, voulu.current.nom), 700 * essais.current);
    };
  }, []);
  const quitter = useCallback(() => {
    voulu.current = null;
    essais.current = 0;
    prise.current?.close();
    prise.current = null;
    setEtat(null);
    setLien("ferme");
  }, []);
  useEffect(() => quitter, [quitter]);
  const dire = useCallback((m: object) => {
    if (prise.current?.readyState === WebSocket.OPEN) prise.current.send(JSON.stringify(m));
  }, []);
  return { etat, lien, ouvrir, quitter, dire };
}

export function EnLigne() {
  const s = useSalon();
  const [code, setCode] = useState("");
  const [nom, setNom] = useState("");
  const [invite, setInvite] = useState(false);
  useHauteurVisible();
  useEffect(() => {
    setNom(lirePseudo());
    const c = (new URLSearchParams(window.location.search).get("salon") ?? "").toUpperCase();
    if (/^[A-Z2-9]{4}$/.test(c)) {
      setCode(c);
      setInvite(true);
    }
  }, []);

  if (!SERVEUR) return <DuelParLien />;
  if (s.etat) {
    const moi = monId();
    return s.etat.phase === "manche" || s.etat.phase === "pause" ? (
      <Jeu etat={s.etat} moi={moi} dire={s.dire} coupe={s.lien !== "ouvert"} />
    ) : (
      <Attente etat={s.etat} moi={moi} dire={s.dire} quitter={s.quitter} />
    );
  }

  function entrer(c: string) {
    const n = nom.trim().slice(0, 16) || "Joueur";
    rangerPseudo(n);
    window.history.replaceState(null, "", `/vexi/en-ligne?salon=${c}`);
    s.ouvrir(c, n);
  }
  const creer = () => entrer(nouvelleGraine(4));
  return (
    <div className="vx-manche" data-genre="salon">
      <section className="vx-guindant">
        <h1 className="vx-question">{invite ? `Salon ${code}` : "Jouer à plusieurs"}</h1>
        <form
          className="vx-formulaire"
          onSubmit={(e: FormEvent) => {
            e.preventDefault();
            if (invite || code.length === 4) entrer(code);
            else creer();
          }}
        >
          <label>
            Ton pseudo
            <input value={nom} onChange={(e) => setNom(e.target.value)} maxLength={16} autoComplete="nickname" placeholder="Joueur" />
          </label>
          {invite ? (
            <button className="vx-bouton">Entrer dans le salon</button>
          ) : (
            <>
              <button type="button" className="vx-bouton" onClick={creer}>Créer un salon</button>
              <label>
                Ou le code d’un ami
                <input
                  value={code} maxLength={4} autoCapitalize="characters" autoComplete="off" spellCheck={false} placeholder="ABCD" className="vx-code"
                  onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z2-9]/g, ""))}
                />
              </label>
              <button className="vx-bouton creux" disabled={code.length !== 4}>Rejoindre</button>
            </>
          )}
        </form>
        <p className="vx-mot" role="status">
          {s.lien === "connexion" ? "Connexion…" : s.lien === "plein" ? "Ce salon est plein (8 joueurs)." : s.lien === "perdu" ? "Le serveur ne répond pas. Réessaie dans un instant." : ""}
        </p>
      </section>
      <div className="vx-battant vx-explique">
        <p>Jusqu’à 8 joueurs, les mêmes questions au même moment.</p>
        <p>Tu trouves vite, tu marques plus.</p>
      </div>
    </div>
  );
}

/** Sans serveur : le duel par lien marche tout de suite, chacun joue quand il veut. */
function DuelParLien() {
  return (
    <div className="vx-manche" data-genre="salon">
      <section className="vx-guindant">
        <h1 className="vx-question">Défie un ami</h1>
        <p className="vx-mot">Joue une partie. À la fin, « Défier un ami » te donne un lien : il aura exactement les mêmes questions que toi, et ton score à battre.</p>
        <p className="vx-indice">Les salons en direct, à 8 joueurs, arrivent bientôt.</p>
      </section>
      <ol className="vx-battant vx-choixduel">
        {ORDRE.map((m) => (
          <li key={m} data-monde={m}>
            <h2>{MONDES[m].marque} {MONDES[m].suite}</h2>
            {MONDES[m].modes.filter((x) => x.id !== "defi" && x.id !== "tous").map((x) => <Link prefetch={false} key={x.id} href={adresse(m, x.id)}>{x.nom}</Link>)}
          </li>
        ))}
      </ol>
    </div>
  );
}

type PropsSalon = { etat: EtatSalon; moi: string; dire: (m: object) => void };

function Classement({ joueurs, moi, gains }: { joueurs: Joueur[]; moi: string; gains: boolean }) {
  const tri = [...joueurs].sort((a, b) => b.score - a.score);
  return (
    <ol className="vx-classement">
      {tri.map((j) => (
        <li key={j.id} className={`${j.id === moi ? "moi" : ""} ${j.present ? "" : "parti"}`}>
          <span>{j.nom}</span>
          {gains && j.gain ? <i>+{j.gain}</i> : null}
          <b>{nombre(j.score)}</b>
        </li>
      ))}
    </ol>
  );
}

function Attente({ etat, moi, dire, quitter }: PropsSalon & { quitter: () => void }) {
  const hote = etat.hote === moi, r = etat.reglages, M = MONDES[r.monde], fin = etat.phase === "fin";
  const [copie, setCopie] = useState(false);
  const lien = `${typeof window === "undefined" ? SITE_URL : window.location.origin}/vexi/en-ligne?salon=${etat.code}`;
  const regler = (x: Partial<Reglages>) => dire({ t: "regler", ...x });
  const meilleur = Math.max(1, ...etat.joueurs.map((j) => j.score));
  const gagnants = etat.joueurs.filter((j) => j.score === meilleur);

  async function inviter() {
    try {
      if (window.matchMedia("(pointer: coarse)").matches && navigator.share) return await navigator.share({ text: "Rejoins mon salon Vexi :", url: lien });
      await navigator.clipboard.writeText(lien);
      setCopie(true);
      setTimeout(() => setCopie(false), 2500);
    } catch {
      /* annulé : le code reste affiché */
    }
  }
  return (
    <div className="vx-manche" data-genre="salon" data-monde={r.monde}>
      <section className="vx-guindant">
        <p className="vx-theme">{fin ? "Partie terminée" : "Code du salon"}</p>
        <h1 className={fin ? "vx-question" : "vx-total vx-code"}>
          {fin ? (gagnants.length > 1 ? "Égalité" : gagnants[0]?.id === moi ? "Tu as gagné" : `${gagnants[0]?.nom ?? "Personne"} gagne`) : etat.code}
        </h1>
        <button type="button" className="vx-bouton creux" onClick={() => void inviter()}>{copie ? "Lien copié" : "Inviter des amis"}</button>
        {hote ? (
          <fieldset className="vx-reglages">
            <legend>La partie</legend>
            <div role="group" aria-label="Jeu">
              {ORDRE.map((m) => <button key={m} type="button" aria-pressed={r.monde === m} onClick={() => regler({ monde: m })}>{MONDES[m].nom}</button>)}
            </div>
            <div role="group" aria-label="Mode">
              {M.modes.filter(EN_SALON).map((x) => <button key={x.id} type="button" aria-pressed={r.mode === x.id} onClick={() => regler({ mode: x.id as Reglages["mode"] })}>{x.nom}</button>)}
            </div>
            <div role="group" aria-label="Nombre de manches">
              {[5, 10, 15].map((n) => <button key={n} type="button" aria-pressed={r.manches === n} onClick={() => regler({ manches: n })}>{n} manches</button>)}
            </div>
            <button type="button" className="vx-bouton" onClick={() => dire({ t: "lancer" })}>{fin ? "Revanche" : "Lancer la partie"}</button>
          </fieldset>
        ) : (
          <p className="vx-mot">{M.marque} {M.suite}, {modeParId(r.monde, r.mode).nom}, {r.manches} manches. L’hôte lance la partie.</p>
        )}
        <button type="button" className="vx-lien" onClick={quitter}>Quitter le salon</button>
      </section>
      <ol className="vx-battant vx-resultat" style={{ ["--nb" as string]: Math.max(4, etat.joueurs.length) }}>
        {[...etat.joueurs].sort((a, b) => b.score - a.score).map((j, i) => (
          <li key={j.id} style={{ ["--p" as string]: fin ? `${(100 * j.score) / meilleur}%` : "100%", ["--i" as string]: i }}>
            <span>{j.nom}{j.id === moi ? " (toi)" : ""}</span>
            <b>{fin ? nombre(j.score) : j.id === etat.hote ? "hôte" : ""}</b>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Jeu({ etat, moi, dire, coupe }: PropsSalon & { coupe: boolean }) {
  const { monde, mode, manches: nb } = etat.reglages;
  const { pret } = useDonnees(monde, mode);
  const manches = useMemo(() => (pret ? creerPartie(monde, mode, etat.graine, pret.donnees, pret.questions, nb) : null), [pret, monde, mode, etat.graine, nb]);
  const enJeu = etat.phase === "manche";

  // Chrono : calé sur le temps restant annoncé par le serveur
  const [secondes, setSecondes] = useState(Math.ceil(etat.reste / 1000));
  useEffect(() => {
    const fin = performance.now() + etat.reste;
    const maj = () => setSecondes(Math.max(0, Math.ceil((fin - performance.now()) / 1000)));
    maj();
    const t = setInterval(maj, 200);
    return () => clearInterval(t);
  }, [etat]);

  const n = etat.n;
  const finir = useCallback((r: Resultat) => dire({ t: "reponse", n, etape: r.etape, trouve: r.trouve }), [dire, n]);
  if (!manches || !pret) return <div className="vx-attente" aria-busy="true"><p>On prépare la partie</p></div>;
  const attendus = etat.joueurs.filter((j) => j.present && !j.repondu).length;
  return (
    <div data-monde={monde} className="vx-salon">
      <MancheVue
        key={`${etat.graine}-${n}`}
        monde={monde} donnees={pret.donnees} manche={manches[n]} salon tempsFini={!enJeu} onFini={finir}
        entete={
          <header className="vx-entete">
            <span>{n + 1}<i>/{nb}</i></span>
            <span className={`vx-chrono ${enJeu && secondes <= 5 ? "presse" : ""}`}>{enJeu ? secondes : ""}</span>
            {coupe ? <p className="vx-abattre">Connexion perdue, on réessaie…</p> : null}
          </header>
        }
        suite={
          <>
            <Classement joueurs={etat.joueurs} moi={moi} gains={!enJeu} />
            <p className="vx-indice">{enJeu ? `On attend ${attendus} joueur${attendus > 1 ? "s" : ""}.` : `Suite dans ${secondes} s`}</p>
          </>
        }
      />
    </div>
  );
}
