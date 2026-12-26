import type { Metadata } from "next";
import { SITE_URL } from "./mondes";

/** Titre, description, adresse officielle et aperçu de partage d'une page du jeu */
export function fichePage(titre: string, description: string, chemin: string, image = "/vexi/partage/vexi.png"): Metadata {
  return {
    title: titre,
    description,
    alternates: { canonical: `${SITE_URL}${chemin}` },
    openGraph: {
      title: titre, description, siteName: "Vexi", locale: "fr_FR", type: "website", url: `${SITE_URL}${chemin}`,
      images: [{ url: `${SITE_URL}${image}`, width: 1200, height: 630, alt: titre }],
    },
    twitter: { card: "summary_large_image", title: titre, description, images: [`${SITE_URL}${image}`] },
  };
}

const AUTEUR = { "@type": "Person", name: "Jonathan Jégard", jobTitle: "Monteur vidéo", url: `${SITE_URL}/portfolio` };

/** Fiche « jeu » lue par les moteurs de recherche */
export const donneesJeu = (nom: string, description: string, chemin: string) => ({
  "@context": "https://schema.org",
  "@type": ["VideoGame", "WebApplication"],
  name: nom, description, url: `${SITE_URL}${chemin}`, inLanguage: "fr", isAccessibleForFree: true,
  applicationCategory: "GameApplication", operatingSystem: "Navigateur web", genre: ["Quiz", "Géographie"],
  offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" }, author: AUTEUR,
});
export const filAriane = (pas: [string, string][]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: pas.map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${SITE_URL}${item}` })),
});
