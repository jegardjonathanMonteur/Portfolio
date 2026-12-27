import { MONDES } from "@/lib/jeu/mondes";
import qr from "@/lib/jeu/qr.json";
import type { MondeId } from "@/lib/jeu/types";

/** Le QR code du jeu ouvert. Sur téléphone il ne sert à rien : les boutons des stores suffisent. */
export function QrAppli({ monde, className = "" }: { monde: MondeId; className?: string }) {
  const { n, d } = qr[monde], nom = `${MONDES[monde].marque} ${MONDES[monde].suite}`;
  return (
    <figure className={`vx-qr ${className}`}>
      <svg viewBox={`-3 -3 ${n + 6} ${n + 6}`} role="img" aria-label={`QR code : ${nom} sur ton téléphone`} shapeRendering="crispEdges"><path d={d} /></svg>
      <figcaption><b>{nom}</b> sur ton téléphone</figcaption>
    </figure>
  );
}
