"use client";

import { useEffect, useState } from "react";
import nbFormes from "./formes.json";
import { jourLocal } from "./hasard";
import type { Donnees, ModeId, MondeId, Question } from "./types";

/* ───────── Données (chargées une fois, seulement celles du jeu ouvert) ───────── */

/** Une coupure de réseau ne doit pas gâcher la partie : on réessaie sept fois avant de le dire. */
async function telecharger(url: string): Promise<unknown> {
  for (let essai = 1; ; essai++) {
    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error(`${url} : ${r.status}`);
      return await r.json();
    } catch (e) {
      if (essai === 8) throw e;
      await new Promise((ok) => setTimeout(ok, Math.min(200 * essai, 800)));
    }
  }
}

const attente = new Map<string, Promise<unknown>>();
function charger<T>(fichier: string): Promise<T> {
  let p = attente.get(fichier);
  if (!p) {
    p = telecharger(`/vexi/donnees/${fichier}.json`);
    p.catch(() => attente.delete(fichier));
    attente.set(fichier, p);
  }
  return p as Promise<T>;
}
/** Les lieux, avec leurs contours seulement si le jeu dessine une carte ou une silhouette */
async function chargerCarte(m: MondeId, mode: ModeId): Promise<Donnees> {
  const sansCarte = mode === "culture" || (m === "monde" && ["zoom", "classique", "chrono", "miroir"].includes(mode));
  const noms = sansCarte ? [] : Array.from({ length: nbFormes[m] }, (_, i) => `${m}-formes-${i + 1}`);
  const [donnees, ...morceaux] = await Promise.all([charger<Donnees>(m), ...noms.map((n) => charger<Record<string, string>>(n))]);
  const d: Record<string, string> = Object.assign({}, ...morceaux);
  return { ...donnees, lieux: donnees.lieux.map((l) => ({ ...l, d: d[l.id] ?? "" })) };
}
const chargerQuestions = (m: MondeId) => charger<Question[]>(`${m}-culture`);

export type Pret = { donnees: Donnees; questions: Question[] };
export function useDonnees(monde: MondeId, mode: ModeId): { pret: Pret | null; erreur: boolean; reessayer: () => void } {
  const [pret, setPret] = useState<Pret | null>(null);
  const [erreur, setErreur] = useState(false);
  const [essai, setEssai] = useState(0);
  useEffect(() => {
    let vivant = true;
    setPret(null);
    setErreur(false);
    const questions = mode === "culture" || mode === "defi" ? chargerQuestions(monde) : Promise.resolve([]);
    Promise.all([chargerCarte(monde, mode), questions]).then(
      ([donnees, q]) => vivant && setPret({ donnees, questions: q }),
      () => vivant && setErreur(true),
    );
    return () => {
      vivant = false;
    };
  }, [monde, mode, essai]);
  return { pret, erreur, reessayer: () => setEssai((e) => e + 1) };
}

/* ───────── Mémoire du navigateur ───────── */

function lire<T>(cle: string): T | null {
  try {
    const v = localStorage.getItem(`vexi_site_${cle}`);
    return v ? (JSON.parse(v) as T) : null;
  } catch {
    return null;
  }
}
function ecrire(cle: string, v: unknown) {
  try {
    localStorage.setItem(`vexi_site_${cle}`, JSON.stringify(v));
  } catch {
    /* stockage bloqué : on joue quand même */
  }
}

export const lireRecord = (monde: MondeId, mode: ModeId) => lire<number>(`record_${monde}_${mode}`) ?? 0;
/** Range le score ; vrai si c'est un nouveau record */
export function rangerRecord(monde: MondeId, mode: ModeId, score: number): boolean {
  if (score <= lireRecord(monde, mode)) return false;
  ecrire(`record_${monde}_${mode}`, score);
  return true;
}

export type DefiFait = { jour: string; points: number[]; noms: string[]; serie: number };
export const lireDefi = (monde: MondeId) => lire<DefiFait>(`defi_${monde}`);
export function defiDuJour(monde: MondeId): DefiFait | null {
  const d = lireDefi(monde);
  return d?.jour === jourLocal() ? d : null;
}
export function serieEnCours(monde: MondeId): number {
  const d = lireDefi(monde);
  const hier = new Date();
  hier.setDate(hier.getDate() - 1);
  return d && (d.jour === jourLocal() || d.jour === jourLocal(hier)) ? d.serie : 0;
}
export function rangerDefi(monde: MondeId, jour: string, points: number[], noms: string[]): DefiFait {
  const deja = lireDefi(monde);
  if (deja?.jour === jour) return deja;
  const fait = { jour, points, noms, serie: serieEnCours(monde) + 1 };
  ecrire(`defi_${monde}`, fait);
  return fait;
}
/* « Les 197 » : la partie se garde, on ne perd pas 120 pays pour un rechargement */
export type Cites = { ids: string[]; secondes: number };
export const lireCites = (monde: MondeId) => lire<Cites>(`cites_${monde}`);
export const rangerCites = (monde: MondeId, c: Cites | null) => ecrire(`cites_${monde}`, c);

export const lirePseudo = () => lire<string>("pseudo") ?? "";
export const rangerPseudo = (n: string) => ecrire("pseudo", n);

/* ───────── Sons (ceux du jeu) ───────── */

type Son = "succes" | "echec" | "ui" | "victoire";
const pistes = new Map<Son, HTMLAudioElement>();
export const sonCoupe = () => lire<boolean>("muet") === true;
export function couperSon(v: boolean) {
  ecrire("muet", v);
}
export function jouerSon(nom: Son) {
  if (sonCoupe()) return;
  let a = pistes.get(nom);
  if (!a) {
    a = new Audio(`/vexi/sons/${nom}.wav`);
    a.volume = 0.45;
    pistes.set(nom, a);
  }
  a.currentTime = 0;
  a.play().catch(() => {
    /* le navigateur attend un premier geste : pas grave */
  });
}

/* ───────── Taille d'un élément ───────── */

export function useTaille<T extends HTMLElement>(): [(el: T | null) => void, { l: number; h: number }] {
  const [el, setEl] = useState<T | null>(null);
  const [t, setT] = useState({ l: 0, h: 0 });
  useEffect(() => {
    if (!el) return;
    const mesurer = () => setT({ l: el.clientWidth, h: el.clientHeight });
    mesurer();
    const o = new ResizeObserver(mesurer);
    o.observe(el);
    return () => o.disconnect();
  }, [el]);
  return [setEl, t];
}

/**
 * Hauteur visible, clavier du téléphone déduit (posée dans --vx-h).
 * Clavier ouvert, <html data-clavier> réduit la colonne au champ : le drapeau reste visible.
 */
export function useHauteurVisible() {
  useEffect(() => {
    const v = window.visualViewport;
    if (!v) return;
    const html = document.documentElement;
    const tactile = window.matchMedia("(pointer: coarse)").matches;
    const poser = () => {
      const h = Math.round(v.height * v.scale);
      const clavier = tactile && h < 480 && document.activeElement?.tagName === "INPUT";
      html.style.setProperty("--vx-h", `${h}px`);
      html.toggleAttribute("data-clavier", clavier);
      if (clavier && document.activeElement?.closest(".vx-saisie")) window.scrollTo(0, 0);
    };
    poser();
    v.addEventListener("resize", poser);
    return () => {
      v.removeEventListener("resize", poser);
      html.removeAttribute("data-clavier");
      html.style.removeProperty("--vx-h");
    };
  }, []);
}
