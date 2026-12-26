"use client";

import type { Appareil } from "@/lib/appareil";
import { useLangueSite } from "@/lib/langue-site";
import { TEXTES_SITE } from "@/lib/textes-site";
import {
  APP_PUBLIEE,
  URL_APP_STORE,
  URL_PLAY_STORE_MOBILE,
  URL_SITE_PUBLIC,
  URL_SOUTIEN,
  URL_SOUTIEN_HAUT,
  VEXI_CAPTURES,
  VEXI_INSTAGRAM,
} from "@/lib/vexi";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

type Textes = (typeof TEXTES_SITE)["fr"];

type Props = {
  appareil: Appareil;
  /** Ordinateur avec une fenêtre trop étroite pour la démo : on invite à l'agrandir. */
  fenetreEtroite?: boolean;
};

/**
 * Vitrine Vexi sur téléphone et tablette (règles validées le 25/09).
 * Pas de jeu ici : on donne envie, et on envoie vers l'app.
 * Couleurs : suivent le mode clair / sombre du téléphone (voir .vexi-vitrine dans globals.css).
 * Langue : celle du navigateur (lib/langue-site.ts), textes dans lib/textes-site.ts.
 */
export function VexiVitrineMobile({ appareil, fenetreEtroite = false }: Props) {
  const langue = useLangueSite();
  const T = TEXTES_SITE[langue];
  const estIos = appareil === "ios";
  const merci = useRetourSoutien();

  return (
    <div className="vexi-vitrine" lang={langue}>
      <main className="mx-auto flex max-w-xl flex-col px-5 pb-16">
        {/* Retour de Stripe après un soutien (?merci=1) : affiché une seule fois. */}
        {merci ? (
          <div
            role="status"
            className="vv-carte mt-6 flex items-start gap-3 px-4 py-4 text-left"
          >
            <p className="flex-1 font-sans text-sm text-[color:var(--vv-texte)]">
              <span className="block font-semibold">{T.vitrine.merciTitre}</span>
              <span className="text-[color:var(--vv-doux)]">{T.vitrine.merciTexte}</span>
            </p>
          </div>
        ) : null}

        {fenetreEtroite ? (
          <p className="vv-carte mt-6 px-4 py-3 text-center font-sans text-sm font-semibold text-[color:var(--vv-accent)]">
            ↔ {T.vitrine.agrandir}
          </p>
        ) : null}

        {/* 1. Qui on est */}
        <section className="flex flex-col items-center pt-10 text-center">
          <Image
            src="/logos/vexi.png"
            alt={T.vitrine.logoAlt}
            width={88}
            height={88}
            priority
            className="h-[88px] w-[88px] rounded-full shadow-lg"
          />
          <h1 className="mt-5 font-sans text-[2.4rem] font-bold leading-none tracking-tight text-[color:var(--vv-accent)]">
            Vexi World
          </h1>
          <p className="mt-3 font-sans text-lg font-medium text-[color:var(--vv-texte)]">
            {T.vitrine.accroche}
          </p>
          <p className="mt-1 font-sans text-sm text-[color:var(--vv-doux)]">
            {T.vitrine.sousAccroche}
          </p>
        </section>

        {/* 1 bis. « Soutenir Vexi » aussi en haut, sur téléphone et tablette seulement
            (règle du 21/10/2026). Sur ordi (fenêtre étroite), rien ne change. La carte du bas reste. */}
        {fenetreEtroite ? null : <CarteSoutenir T={T} url={URL_SOUTIEN_HAUT} className="mt-8" />}

        {/* 2. Le bouton principal */}
        <section className="mt-8">
          {estIos ? <BlocIos T={T} /> : <BoutonGooglePlay T={T} />}
        </section>

        {/* 3. Captures */}
        <section className="mt-12" aria-label={T.vitrine.capturesAria}>
          <h2 className="vv-titre-section px-0">{T.vitrine.enImages}</h2>
          <div className="vv-carrousel -mx-5 mt-4 flex gap-4 overflow-x-auto px-5 pb-2">
            {VEXI_CAPTURES.map((c) => {
              const legende = T.captures[c.cle];
              return (
                <figure key={c.src} className="w-[62vw] max-w-[250px] shrink-0 snap-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={c.src}
                    alt={T.vitrine.capture(legende)}
                    width={540}
                    height={960}
                    loading="lazy"
                    className="h-auto w-full rounded-[22px] border border-[color:var(--vv-bord)] shadow-md"
                  />
                  <figcaption className="mt-2 text-center font-sans text-sm text-[color:var(--vv-doux)]">
                    {legende}
                  </figcaption>
                </figure>
              );
            })}
          </div>
        </section>

        {/* 4. Les modes */}
        <section className="mt-12">
          <h2 className="vv-titre-section">{T.vitrine.lesModes}</h2>
          <ul className="mt-4 grid gap-3">
            {T.modes.map((mode) => (
              <li key={mode.id} className="vv-carte px-4 py-4">
                <h3 className="font-sans text-base font-semibold text-[color:var(--vv-texte)]">
                  {mode.nom}
                </h3>
                <p className="mt-1 font-sans text-sm leading-relaxed text-[color:var(--vv-doux)]">
                  {mode.description}
                </p>
              </li>
            ))}
          </ul>
        </section>

        {/* Rappel du bouton principal en bas (validé le 25/09) :
            Google Play sur Android, Instagram sur iPhone / iPad. */}
        <section className="mt-10">
          {estIos ? (
            <a
              href={VEXI_INSTAGRAM}
              target="_blank"
              rel="noopener noreferrer"
              className="vv-bouton-principal"
            >
              <IconeInstagram />
              {T.vitrine.suivre}
            </a>
          ) : (
            <BoutonGooglePlay T={T} />
          )}
        </section>

        {/* 5. Soutenir */}
        <CarteSoutenir T={T} url={URL_SOUTIEN} className="mt-12" />

        {/* 6. La démo sur ordi (déjà dite dans le bloc iPhone, et inutile si on est déjà sur ordi) */}
        {estIos || fenetreEtroite ? null : (
          <p className="mt-10 text-center font-sans text-sm text-[color:var(--vv-doux)]">
            {T.vitrine.demoSurOrdi}
          </p>
        )}
      </main>
    </div>
  );
}

/**
 * Carte « Soutenir Vexi » : texte + bouton vers Stripe (ou « Bientôt disponible » si le soutien
 * n'est pas activé). Utilisée deux fois sur téléphone : en haut et en bas de la vitrine.
 */
function CarteSoutenir({ T, url, className }: { T: Textes; url: string; className: string }) {
  return (
    <section className={`vv-carte ${className} flex flex-col items-center px-5 py-6 text-center`}>
      <p className="font-sans text-sm leading-relaxed text-[color:var(--vv-doux)]">
        {T.vitrine.soutenirTexte}
      </p>
      {url ? (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="vv-bouton-secondaire mt-4"
        >
          {T.vitrine.soutenir}
        </a>
      ) : (
        <>
          <span className="vv-bouton-secondaire vv-inactif mt-4" aria-disabled="true">
            {T.vitrine.soutenir}
          </span>
          <span className="mt-2 font-sans text-xs text-[color:var(--vv-doux)]">
            {T.vitrine.bientotDispo}
          </span>
        </>
      )}
    </section>
  );
}

/** Android et autres : le bouton Google Play (inactif tant que l'app n'est pas publique). */
function BoutonGooglePlay({ T }: { T: Textes }) {
  if (!APP_PUBLIEE) {
    return (
      <span className="vv-bouton-principal vv-inactif" aria-disabled="true">
        <IconeGooglePlay />
        {T.vitrine.bientotPlay}
      </span>
    );
  }
  return (
    <a
      href={URL_PLAY_STORE_MOBILE}
      target="_blank"
      rel="noopener noreferrer"
      className="vv-bouton-principal"
    >
      <IconeGooglePlay />
      {T.vitrine.telechargerPlay}
    </a>
  );
}

/** iPhone et iPad : le bouton App Store, puis la démo sur ordi. */
function BlocIos({ T }: { T: Textes }) {
  const { message, afficher, monte } = useMessage();

  async function copierLien() {
    // Certains navigateurs laissent la copie « en attente » (autorisation demandée) :
    // au bout d'1,5 s sans réponse, on affiche l'adresse pour que le visiteur la note.
    const delai = new Promise<"trop-long">((ok) => setTimeout(() => ok("trop-long"), 1500));
    try {
      const resultat = await Promise.race([
        navigator.clipboard.writeText(URL_SITE_PUBLIC).then(() => "copie" as const),
        delai,
      ]);
      afficher(resultat === "copie" ? T.vitrine.lienCopie : T.vitrine.lienManuel);
    } catch {
      afficher(T.vitrine.lienManuel);
    }
  }

  return (
    <div className="vv-carte flex flex-col items-center px-5 py-6 text-center">
      <a
        href={URL_APP_STORE}
        target="_blank"
        rel="noopener noreferrer"
        className="vv-bouton-principal"
      >
        <IconeAppStore />
        {T.vitrine.telechargerAppStore}
      </a>

      <div className="mt-6 h-px w-full bg-[color:var(--vv-bord)]" />

      <p className="mt-5 font-sans text-sm text-[color:var(--vv-texte)]">{T.vitrine.jouerSurOrdi}</p>
      <button type="button" onClick={() => void copierLien()} className="vv-bouton-secondaire mt-3">
        {T.vitrine.copierLien}
      </button>

      {monte
        ? createPortal(
            <div
              role="status"
              aria-live="polite"
              className={`vv-toast ${message ? "" : "vv-toast-cache"}`}
            >
              {message ?? ""}
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}

/**
 * Retour de Stripe après un soutien : l'adresse contient ?merci=1.
 * On affiche le merci, puis on retire ?merci=1 de l'adresse pour qu'un rechargement
 * de la page ne remercie pas une deuxième fois (même règle que dans la démo PC).
 */
function useRetourSoutien(): boolean {
  const [merci, setMerci] = useState(false);
  useEffect(() => {
    try {
      const u = new URL(window.location.href);
      if (u.searchParams.get("merci") !== "1") return;
      setMerci(true);
      u.searchParams.delete("merci");
      // Stripe recopie aussi le marqueur de provenance (utm_…) dans l'adresse de retour.
      ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"].forEach((k) =>
        u.searchParams.delete(k),
      );
      const q = u.searchParams.toString();
      window.history.replaceState(null, "", `${u.pathname}${q ? `?${q}` : ""}${u.hash}`);
    } catch {
      /* adresse illisible : pas de message, rien de grave */
    }
  }, []);
  return merci;
}

/** Petit message en bas de l'écran pendant 2,8 s. */
function useMessage() {
  const [message, setMessage] = useState<string | null>(null);
  const [monte, setMonte] = useState(false);
  const minuteur = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setMonte(true);
    return () => {
      if (minuteur.current) clearTimeout(minuteur.current);
    };
  }, []);

  function afficher(texte: string) {
    setMessage(texte);
    if (minuteur.current) clearTimeout(minuteur.current);
    minuteur.current = setTimeout(() => setMessage(null), 2800);
  }

  return { message, afficher, monte };
}

function IconeGooglePlay() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden fill="currentColor">
      <path d="M4.5 2.6c-.3.3-.5.8-.5 1.4v16c0 .6.2 1.1.5 1.4l.1.1 9-9v-.2l-9-9-.1.1z" />
      <path d="M16.6 15.5l-3-3v-.2l3-3 .1.1 3.6 2c1 .6 1 1.5 0 2.1l-3.6 2-.1 0z" opacity=".85" />
      <path d="M16.7 15.4l-3.1-3.1-9.1 9.1c.3.4.9.4 1.5.1l10.7-6.1" opacity=".7" />
      <path d="M16.7 9.2L6 3.1c-.6-.4-1.2-.3-1.5.1l9.1 9.1 3.1-3.1z" opacity=".55" />
    </svg>
  );
}

function IconeAppStore() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M12 3v12" />
      <path d="M7 10.5l5 5 5-5" />
      <path d="M4 20.5h16" />
    </svg>
  );
}

function IconeInstagram() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}
