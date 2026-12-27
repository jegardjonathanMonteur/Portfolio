import { adresse, MONDES } from "@/lib/jeu/mondes";
import type { MondeId } from "@/lib/jeu/types";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Où envoyer quelqu'un qui ouvre jonathanjegard.com/app (réseaux) ou /app/<jeu> (QR codes) ?
 * - iPhone, iPad → fiche App Store ; pas encore sur l'App Store → le jeu dans le navigateur
 * - Android → fiche Play Store, avec un marqueur : `site_app` (lien) ou `site_qr` (QR code)
 * - ordinateur ou inconnu → le jeu dans le navigateur
 *
 * Cas limite : un iPad qui se fait passer pour un Mac arrive dans le navigateur.
 */
export function destinationLienApp(userAgent: string, jeu: MondeId | null, qr: boolean): string {
  const M = MONDES[jeu ?? "monde"], site = jeu ? adresse(jeu) : "/vexi";
  if (/iPhone|iPad|iPod/i.test(userAgent)) return M.appStore ?? site;
  if (/Android/i.test(userAgent)) return M.play.replace("site_jeu", qr ? "site_qr" : "site_app");
  return site;
}

export function envoyerVersApp(req: NextRequest, jeu: MondeId | null) {
  const but = destinationLienApp(req.headers.get("user-agent") ?? "", jeu, req.nextUrl.searchParams.has("qr"));
  return NextResponse.redirect(new URL(but, req.nextUrl.origin), {
    status: 307,
    headers: { "Cache-Control": "no-store", Vary: "User-Agent" },
  });
}
