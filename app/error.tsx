"use client";

import { useEffect, useState } from "react";

/** Un morceau de page n'est pas arrivé (réseau coupé) : on recharge tout seul, 3 fois par minute au plus, puis on laisse le choix. */
export default function Erreur({ error }: { error: Error }) {
  const [seul, setSeul] = useState(error.name === "ChunkLoadError");
  useEffect(() => {
    if (!seul) return;
    try {
      const recents = (JSON.parse(sessionStorage.getItem("vexi_morceau") ?? "[]") as number[]).filter((t) => Date.now() - t < 60000);
      if (recents.length < 3) {
        sessionStorage.setItem("vexi_morceau", JSON.stringify([...recents, Date.now()]));
        location.reload();
        return;
      }
    } catch {}
    setSeul(false);
  }, [seul]);
  if (seul) return null;
  return (
    <main style={{ padding: "4rem 1.5rem", textAlign: "center" }}>
      <p>La page n&apos;a pas fini de charger.</p>
      <button type="button" onClick={() => location.reload()} style={{ marginTop: "1rem", padding: "0.75rem 1.25rem", textDecoration: "underline" }}>
        Recharger
      </button>
    </main>
  );
}
