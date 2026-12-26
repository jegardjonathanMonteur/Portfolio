import { destinationLienApp } from "@/lib/lien-app";
import { NextResponse, type NextRequest } from "next/server";

/** Réponse calculée à chaque visite : elle dépend du téléphone, jamais mise en cache. */
export const dynamic = "force-dynamic";

/**
 * jonathanjegard.com/app : le lien unique à partager sur les réseaux (règles du 26/12/2026).
 * Chaque appareil est envoyé vers le bon store. Les règles sont dans lib/lien-app.ts.
 */
export function GET(req: NextRequest) {
  const destination = new URL(
    destinationLienApp(req.headers.get("user-agent") ?? ""),
    req.nextUrl.origin,
  );
  return NextResponse.redirect(destination, {
    status: 307,
    headers: { "Cache-Control": "no-store", Vary: "User-Agent" },
  });
}
