import { envoyerVersApp } from "@/lib/lien-app";
import { estMonde } from "@/lib/jeu/mondes";
import type { NextRequest } from "next/server";

export const dynamic = "force-dynamic";

/** jonathanjegard.com/app/monde, /app/france, /app/usa : le lien des QR codes, un par jeu. */
export function GET(req: NextRequest, { params }: { params: { jeu: string } }) {
  return envoyerVersApp(req, estMonde(params.jeu) ? params.jeu : null);
}
