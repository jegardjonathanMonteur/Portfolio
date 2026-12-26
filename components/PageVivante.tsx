"use client";

import { useEffect } from "react";

/** Dit au filet de sécurité (lib/rattrapage.ts) que la page a fini de démarrer. */
export function PageVivante() {
  useEffect(() => {
    (window as unknown as { __pageVivante?: boolean }).__pageVivante = true;
    try {
      sessionStorage.removeItem("vexi_relance");
    } catch {}
  }, []);
  return null;
}
