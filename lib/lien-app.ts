import { URL_APP_STORE, URL_PLAY_STORE_LIEN_APP } from "@/lib/vexi";

/**
 * Où envoyer quelqu'un qui ouvre jonathanjegard.com/app ? (règles validées le 26/12/2026)
 * - iPhone, iPad → fiche App Store
 * - Android → fiche Play Store (marqueur `site_app`)
 * - ordinateur ou inconnu → /vexi (démo jouable)
 *
 * Cas limite : un iPad qui se fait passer pour un Mac arrive sur /vexi, où la vitrine
 * le reconnaît (lib/appareil.ts) et lui montre le bouton App Store.
 */
export function destinationLienApp(userAgent: string): string {
  if (/iPhone|iPad|iPod/i.test(userAgent)) return URL_APP_STORE;
  if (/Android/i.test(userAgent)) return URL_PLAY_STORE_LIEN_APP;
  return "/vexi";
}
