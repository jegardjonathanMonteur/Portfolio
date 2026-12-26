/**
 * Source unique des constantes Vexi.
 * Pour changer la couleur d'accent de l'app plus tard : modifier uniquement VEXI_ACCENT.
 */

/** Accent Vexi — une seule variable, branchée dans Tailwind via tailwind.config.ts */
export const VEXI_ACCENT = "#5B8CFF";

/**
 * L'app est-elle publique ? Si false, la vitrine téléphone affiche
 * « Bientôt sur Google Play » (non cliquable) au lieu du vrai bouton.
 * Passé à true le 04/10/2026 : app publiée sur Google Play (même valeur que
 * APP_SUR_PLAY dans la démo, jeu-drapeaux/src/config/demo.ts).
 */
export const APP_PUBLIEE = true;

/** Fiche Play Store de Vexi World, sans marqueur. */
const FICHE_PLAY_STORE =
  "https://play.google.com/store/apps/details?id=com.jonathanjegard.vexiworld";

/**
 * Bouton Google Play de la vitrine téléphone. Le marqueur `site_mobile` fait
 * apparaître dans la Play Console les installations venues du site sur téléphone
 * (visiteurs Instagram surtout), à part de celles de la démo PC (`site_bouton`, `site_qr`).
 */
export const URL_PLAY_STORE_MOBILE = `${FICHE_PLAY_STORE}&referrer=${encodeURIComponent(
  "utm_source=site_mobile",
)}`;

/**
 * Fiche Play Store ouverte par le lien unique jonathanjegard.com/app (réseaux sociaux).
 * Marqueur `site_app` : à part de `site_mobile` dans la Play Console.
 */
export const URL_PLAY_STORE_LIEN_APP = `${FICHE_PLAY_STORE}&referrer=${encodeURIComponent(
  "utm_source=site_app",
)}`;

/** Fiche App Store de Vexi World (iPhone et iPad). Sans pays : Apple ouvre celui du visiteur. */
export const URL_APP_STORE = "https://apps.apple.com/app/id6844431096";

/** Compte Instagram du jeu. */
export const VEXI_INSTAGRAM = "https://www.instagram.com/vexi_world/";

/** Adresse publique du site, copiée par le bouton « Copier le lien » (iPhone / iPad). */
export const URL_SITE_PUBLIC = "https://jonathanjegard.com/vexi";

/**
 * « Soutenir Vexi » : lien de paiement Stripe (montant libre 2 à 500 €, 5 € proposés),
 * créé le 28/09/2026. Après paiement, Stripe renvoie sur https://jonathanjegard.com/?merci=1, puis le site renvoie sur /vexi?merci=1.
 */
const LIEN_STRIPE_SOUTIEN = "https://buy.stripe.com/fZu9ATewacGde3g3wt8og00";

/**
 * Interrupteur du bouton « Soutenir Vexi ». false = « Bientôt disponible ».
 * À passer à true seulement quand Jonathan dit « active », en même temps que
 * SOUTIEN_ACTIF dans la démo (jeu-drapeaux/src/config/demo.ts).
 */
export const SOUTIEN_ACTIF = true;

/**
 * Bouton « Soutenir Vexi » de la vitrine téléphone : ouvre directement Stripe
 * (Apple Pay / Google Pay proposés sur place). Marqueur `site_mobile` pour les
 * statistiques Stripe. Vide tant que le soutien n'est pas activé.
 */
export const URL_SOUTIEN = SOUTIEN_ACTIF ? `${LIEN_STRIPE_SOUTIEN}?utm_source=site_mobile` : "";

/**
 * Même bouton, dans la carte « Soutenir Vexi » du HAUT de la vitrine téléphone (ajoutée le
 * 21/10/2026). Marqueur à part (`site_mobile_haut`) pour voir dans Stripe quelle carte sert le plus.
 */
export const URL_SOUTIEN_HAUT = SOUTIEN_ACTIF
  ? `${LIEN_STRIPE_SOUTIEN}?utm_source=site_mobile_haut`
  : "";

/** Même bouton dans le pied de page du jeu en ligne. */
export const URL_SOUTIEN_SITE = `${LIEN_STRIPE_SOUTIEN}?utm_source=site_jeu`;

/** Captures de l'app montrées dans la vitrine téléphone (public/vexi/captures).
 * Légendes traduites dans lib/textes-site.ts (clé `captures`). */
export const VEXI_CAPTURES = [
  { src: "/vexi/captures/defi.webp", cle: "defi" },
  { src: "/vexi/captures/contre-la-montre.webp", cle: "clm" },
  { src: "/vexi/captures/mosaique.webp", cle: "mosaique" },
  { src: "/vexi/captures/carte.webp", cle: "carte" },
  { src: "/vexi/captures/revision.webp", cle: "revision" },
] as const;

export const VEXI_SEO = {
  title: "Vexi : quiz géographie gratuit, drapeaux, départements et États",
  description:
    "Trois quiz de géographie gratuits à jouer dans le navigateur : drapeaux du monde, départements français, États américains. Et les applis sur iPhone et Android.",
} as const;

export const VEXI_TAGLINE = "Le jeu de drapeaux : devine les drapeaux du monde.";

/** Modes dans l'ordre de l'app (textes repris de l'écran d'accueil de l'app). */
export const VEXI_MODES = [
  {
    id: "defi-quotidien",
    name: "Défi du jour",
    description: "Un nouveau défi chaque jour, et ta flamme qui grandit.",
  },
  {
    id: "classique",
    name: "Classique",
    description: "Choisis la difficulté et les continents, et trouve les drapeaux.",
  },
  {
    id: "contre-la-montre",
    name: "Contre-la-montre",
    description: "Choisis ton chrono, réponds vite avant la fin du compte à rebours.",
  },
  {
    id: "marathon",
    name: "Marathon",
    description: "197 pays d'affilée. Une nouvelle saison chaque mois.",
  },
  {
    id: "memoire",
    name: "Mémoire",
    description: "Cite les pays de tête, ou retiens la suite.",
  },
  {
    id: "mosaique",
    name: "Mosaïque",
    description: "2 à 4 fragments de drapeaux à reconnaître.",
  },
  {
    id: "revision",
    name: "Révision",
    description: "Les 197 drapeaux et leur histoire, pour apprendre à ton rythme.",
  },
] as const;

export const VEXI_NAV = [
  { label: "Présentation", href: "#presentation" },
  { label: "Jouer", href: "#jouer" },
  { label: "Télécharger", href: "#telecharger" },
] as const;
