"use client";

import { useEffect } from "react";

/** Un morceau de page n'est pas arrivé (réseau coupé) : on recharge une fois tout seul, puis on laisse le choix. */
export default function Erreur({ error }: { error: Error }) {
  useEffect(() => {
    if (error.name !== "ChunkLoadError") return;
    try {
      const avant = Number(sessionStorage.getItem("vexi_morceau") ?? 0);
      if (Date.now() - avant < 15000) return;
      sessionStorage.setItem("vexi_morceau", String(Date.now()));
    } catch {
      return;
    }
    location.reload();
  }, [error]);
  return (
    <main style={{ padding: "4rem 1.5rem", textAlign: "center" }}>
      <p>La page n&apos;a pas fini de charger.</p>
      <button type="button" onClick={() => location.reload()} style={{ marginTop: "1rem", padding: "0.75rem 1.25rem", textDecoration: "underline" }}>
        Recharger
      </button>
    </main>
  );
}
