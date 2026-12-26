"use client";

import { suggestions } from "@/lib/jeu/texte";
import type { Lieu, MondeId } from "@/lib/jeu/types";
import { useEffect, useId, useMemo, useRef, useState } from "react";

type Props = { lieux: Lieu[]; exclus: Set<string>; monde: MondeId; invite: string; onChoisir: (l: Lieu) => void };

/** Champ de réponse : quelques lettres, flèches, Entrée. */
export function Saisie({ lieux, exclus, monde, invite, onChoisir }: Props) {
  const [texte, setTexte] = useState("");
  const [rang, setRang] = useState(0);
  const champ = useRef<HTMLInputElement>(null);
  const id = useId();
  const liste = useMemo(() => suggestions(texte, lieux, exclus, 5, monde), [texte, lieux, exclus, monde]);

  // Sur ordi le champ est prêt tout de suite ; sur téléphone on n'ouvre pas le clavier tout seul.
  useEffect(() => {
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) champ.current?.focus({ preventScroll: true });
  }, []);

  function choisir(l: Lieu | undefined) {
    if (!l) return;
    setTexte("");
    setRang(0);
    onChoisir(l);
    champ.current?.focus({ preventScroll: true });
  }

  return (
    <div className="vx-saisie">
      <input
        ref={champ}
        type="text"
        value={texte}
        placeholder={invite}
        aria-label={invite}
        role="combobox"
        aria-expanded={liste.length > 0}
        aria-controls={id}
        aria-activedescendant={liste[rang] ? `${id}-${liste[rang].id}` : undefined}
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="done"
        onChange={(e) => {
          setTexte(e.target.value);
          setRang(0);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            setRang((r) => (liste.length ? (r + (e.key === "ArrowDown" ? 1 : -1) + liste.length) % liste.length : 0));
          } else if (e.key === "Enter") {
            e.preventDefault();
            e.stopPropagation();
            choisir(liste[rang]);
          } else if (e.key === "Escape") setTexte("");
        }}
      />
      <ul id={id} role="listbox" aria-label="Propositions" hidden={!liste.length}>
        {liste.map((l, i) => (
          <li
            key={l.id}
            id={`${id}-${l.id}`}
            role="option"
            aria-selected={i === rang}
            onPointerDown={(e) => e.preventDefault()}
            onPointerEnter={() => setRang(i)}
            onClick={() => choisir(l)}
          >
            {monde !== "monde" ? <b>{l.id}</b> : null}
            {l.nom}
          </li>
        ))}
      </ul>
    </div>
  );
}
