"use client";

import { defiDuJour, lireRecord, serieEnCours } from "@/lib/jeu/navigateur";
import { nombre } from "@/lib/jeu/texte";
import type { ModeId, MondeId } from "@/lib/jeu/types";
import { useEffect, useState } from "react";

/** À droite d'un mode dans les menus : ton record, ou ton score du jour. Vide pour un nouveau venu. */
export function MonScore({ monde, mode }: { monde: MondeId; mode: ModeId }) {
  const [t, setT] = useState("");
  useEffect(() => {
    if (mode === "defi") {
      const d = defiDuJour(monde), s = serieEnCours(monde);
      setT(d ? `${nombre(d.points.reduce((a, b) => a + b, 0))}/${nombre(d.points.length * 100)}` : s ? `${s} jour${s > 1 ? "s" : ""} de suite` : "");
    } else {
      const r = lireRecord(monde, mode);
      setT(r ? `record ${nombre(r)}` : "");
    }
  }, [monde, mode]);
  return t ? <em className="vx-monscore">{t}</em> : null;
}

/** Retour de Stripe après un soutien (?merci=1) : un merci, une seule fois. */
export function Merci() {
  const [vu, setVu] = useState(false);
  useEffect(() => {
    const u = new URL(window.location.href);
    if (u.searchParams.get("merci") !== "1") return;
    setVu(true);
    window.history.replaceState(null, "", u.pathname);
  }, []);
  return vu ? <p className="vx-merci" role="status">Merci pour ton soutien. Tu fais avancer Vexi.</p> : null;
}
