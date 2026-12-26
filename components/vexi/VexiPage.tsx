"use client";

import { VexiVitrineMobile } from "@/components/vexi/VexiVitrineMobile";
import { detecterAppareil, type Appareil } from "@/lib/appareil";
import { useEffect, useState } from "react";

/**
 * Page « L'appli » (/vexi/appli). Le choix du store se fait dans le navigateur :
 * le serveur ne voit pas qu'un iPad se fait passer pour un Mac.
 */
export function VexiPage() {
  const [appareil, setAppareil] = useState<Appareil | null>(null);
  useEffect(() => setAppareil(detecterAppareil()), []);
  return appareil ? <VexiVitrineMobile appareil={appareil} /> : <div className="vexi-attente" aria-hidden />;
}
