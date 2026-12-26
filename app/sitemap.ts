import { adresse, MONDES, ORDRE, SITE_URL } from "@/lib/jeu/mondes";
import type { MetadataRoute } from "next";

/** sitemap.xml : toutes les pages publiques, pour aider les moteurs de recherche à les trouver. */
export default function sitemap(): MetadataRoute.Sitemap {
  const page = (chemin: string, priority: number, changeFrequency: "daily" | "weekly" | "monthly" = "weekly") => ({ url: `${SITE_URL}${chemin}`, changeFrequency, priority });
  return [
    page("/vexi", 1),
    ...ORDRE.map((m) => page(adresse(m), 0.9)),
    ...ORDRE.flatMap((m) => MONDES[m].modes.map((x) => page(adresse(m, x.id), 0.8, x.id === "defi" ? "daily" : "weekly"))),
    page("/vexi/en-ligne", 0.6),
    page("/vexi/appli", 0.6),
    page("/portfolio", 0.8, "monthly"),
  ];
}
