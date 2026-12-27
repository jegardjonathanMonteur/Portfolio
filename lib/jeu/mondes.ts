import type { ModeId, MondeId } from "./types";

/**
 * Les trois jeux, leurs modes et tous les textes des pages (affichage et référencement).
 * Une adresse par mode : /vexi/france/prefectures, /vexi/monde/drapeaux…
 */
export type FicheMode = {
  id: ModeId;
  /** Fin de l'adresse */
  slug: string;
  nom: string;
  /** Une ligne dans les menus */
  ligne: string;
  /** Titre et description pour Google */
  titre: string;
  description: string;
  /** Texte sous le jeu */
  regles: string[];
};

export type FicheMonde = {
  id: MondeId;
  marque: string;
  suite: string;
  nom: string;
  /** « un pays », « un département » */
  unite: string;
  unites: string;
  nb: number;
  chef: string;
  titre: string;
  description: string;
  accroche: string;
  play: string;
  /** null = pas encore sur l'App Store */
  appStore: string | null;
  indice: string;
  modes: FicheMode[];
};

const play = (id: string) =>
  `https://play.google.com/store/apps/details?id=com.jonathanjegard.${id}&referrer=${encodeURIComponent("utm_source=site_jeu")}`;

const ZOOM_POINTS = "100 points tout de suite, puis 80, 60, 40 et 20 à mesure que l’image s’ouvre.";
const CARTE_POINTS = "Trois essais : 100 points au premier, 60 au deuxième, 30 au troisième. Après une erreur, on te dit dans quelle direction chercher.";

export const MONDES: Record<MondeId, FicheMonde> = {
  monde: {
    id: "monde", marque: "Vexi", suite: "World", nom: "Monde", unite: "pays", unites: "pays", nb: 197, chef: "Capitale",
    titre: "Quiz drapeaux et pays du monde, gratuit : Vexi World",
    description: "Quiz gratuit sur les 197 pays du monde : drapeaux en gros plan, carte à cliquer, capitales et culture générale. Sans pub, sans inscription, sur ordi et téléphone.",
    accroche: "197 pays, leurs drapeaux, leurs capitales.",
    play: play("vexiworld"), appStore: "https://apps.apple.com/app/id6844431096",
    indice: "Continent",
    modes: [
      { id: "defi", slug: "defi", nom: "Défi du jour", ligne: "5 manches, les mêmes pour tout le monde",
        titre: "Défi du jour : le quiz géographie quotidien de Vexi World", description: "Cinq manches de géographie, les mêmes pour tout le monde : un drapeau, une carte, une capitale, une question. Un nouveau défi chaque jour, gratuit et sans pub.",
        regles: ["Cinq manches, une seule tentative par jour : deux drapeaux à reconnaître, un pays et une capitale à placer sur la carte, une question de culture générale.", "Tout le monde a les mêmes manches. À minuit, elles changent. Reviens chaque jour pour garder ta série."] },
      { id: "zoom", slug: "drapeaux", nom: "Drapeaux", ligne: "Un détail en gros plan, à toi de trouver le pays",
        titre: "Quiz drapeaux du monde : trouve le pays en gros plan", description: "Un détail d’un drapeau remplit l’écran : trouve le pays avant qu’on dézoome. Quiz gratuit sur les 197 drapeaux du monde, sans pub ni inscription.",
        regles: ["On te montre un morceau de drapeau, très agrandi. Écris le nom du pays. Une erreur, ou un clic sur « Dézoomer », et tu en vois un peu plus.", ZOOM_POINTS] },
      { id: "carte", slug: "carte", nom: "La carte", ligne: "Clique sur le bon pays",
        titre: "Quiz carte du monde : place les pays sur la carte", description: "Place les pays du monde sur la carte. 197 pays, trois essais par question et la direction à suivre quand tu te trompes. Gratuit et sans inscription.",
        regles: ["On te donne un pays, tu cliques dessus. La molette ou deux doigts zooment, et les tout petits pays ont un rond pour les attraper.", CARTE_POINTS] },
      { id: "chef", slug: "capitales", nom: "Capitales", ligne: "Ouagadougou, c’est dans quel pays ?",
        titre: "Quiz capitales du monde : retrouve le pays sur la carte", description: "On te donne une capitale, tu cliques sur son pays. Un quiz des capitales du monde sur une vraie carte, gratuit et sans pub.",
        regles: ["On te donne une capitale, tu cliques sur son pays. Les capitales qui donnent la réponse, comme Monaco, ne tombent jamais.", CARTE_POINTS] },
      { id: "culture", slug: "culture-generale", nom: "Culture générale", ligne: "Quatre bandes, une bonne réponse",
        titre: "Quiz culture générale sur les pays du monde", description: "Quel pays a inscrit le bonheur dans sa Constitution ? Un quiz de culture générale sur les pays et les capitales, avec une explication à chaque réponse.",
        regles: ["Une question, quatre réponses. Chaque réponse vient avec une explication et sa page Wikipédia.", "Au clavier : les touches 1 à 4, puis Entrée pour continuer. 100 points par bonne réponse."] },
    ],
  },
  france: {
    id: "france", marque: "Vexi", suite: "France", nom: "France", unite: "département", unites: "départements", nb: 101, chef: "Préfecture",
    titre: "Quiz départements français, gratuit : Vexi France",
    description: "Quiz gratuit sur les 101 départements français : silhouettes, carte à cliquer, préfectures et culture générale sur la France. Sans pub, sans inscription.",
    accroche: "101 départements, leurs préfectures, leurs histoires.",
    play: play("vexifrance"), appStore: null,
    indice: "Région",
    modes: [
      { id: "defi", slug: "defi", nom: "Défi du jour", ligne: "5 manches, les mêmes pour tout le monde",
        titre: "Défi du jour sur la France : le quiz quotidien de Vexi France", description: "Cinq manches sur la France, les mêmes pour tout le monde : silhouettes, carte, préfecture et culture générale. Un nouveau défi chaque jour, gratuit.",
        regles: ["Cinq manches, une seule tentative par jour : deux silhouettes à reconnaître, un département et une préfecture à placer sur la carte, une question de culture générale.", "Tout le monde a les mêmes manches. À minuit, elles changent. Reviens chaque jour pour garder ta série."] },
      { id: "zoom", slug: "departements", nom: "Silhouettes", ligne: "Une forme seule, sans ses voisins",
        titre: "Quiz départements français : reconnais la silhouette", description: "Une forme, rien autour : quel est ce département ? On dézoome à chaque erreur. Quiz gratuit sur les 101 départements français, sans inscription.",
        regles: ["On te montre un département tout seul. Écris son nom ou son numéro. Une erreur, ou un clic sur « Dézoomer », et ses voisins apparaissent.", ZOOM_POINTS] },
      { id: "carte", slug: "carte", nom: "La carte", ligne: "Clique sur le bon département",
        titre: "Carte des départements français : quiz pour les placer", description: "Place les 101 départements français sur la carte, outre-mer compris. Trois essais, et la direction à suivre quand tu te trompes. Gratuit.",
        regles: ["On te donne un département, tu cliques dessus. La molette ou deux doigts zooment, pratique autour de Paris.", CARTE_POINTS] },
      { id: "chef", slug: "prefectures", nom: "Préfectures", ligne: "Aurillac, c’est dans quel département ?",
        titre: "Quiz préfectures : retrouve le département sur la carte", description: "On te donne une préfecture, tu cliques sur son département. Le quiz des préfectures de France sur une vraie carte, gratuit et sans pub.",
        regles: ["On te donne une préfecture, tu cliques sur son département.", CARTE_POINTS] },
      { id: "culture", slug: "culture-generale", nom: "Culture générale", ligne: "Histoire, nature, table et République",
        titre: "Quiz culture générale sur la France", description: "Histoire, gastronomie, nature, République : 900 questions de culture générale sur la France, avec une explication à chaque réponse. Gratuit.",
        regles: ["Une question, quatre réponses. Chaque réponse vient avec une explication et sa page Wikipédia.", "Au clavier : les touches 1 à 4, puis Entrée pour continuer. 100 points par bonne réponse."] },
    ],
  },
  usa: {
    id: "usa", marque: "Vexi", suite: "USA", nom: "USA", unite: "État", unites: "États", nb: 50, chef: "Capitale",
    titre: "Quiz des 50 États américains, gratuit : Vexi USA",
    description: "Quiz gratuit sur les 50 États des États-Unis : silhouettes, carte à cliquer, capitales et histoire américaine. En français, sans pub, sans inscription.",
    accroche: "50 États, leurs capitales, leur histoire.",
    play: play("vexiusa"), appStore: null,
    indice: "Zone",
    modes: [
      { id: "defi", slug: "defi", nom: "Défi du jour", ligne: "5 manches, les mêmes pour tout le monde",
        titre: "Défi du jour sur les États-Unis : le quiz quotidien de Vexi USA", description: "Cinq manches sur les États-Unis, les mêmes pour tout le monde : silhouettes, carte, capitale et culture générale. Un nouveau défi chaque jour, gratuit.",
        regles: ["Cinq manches, une seule tentative par jour : deux silhouettes à reconnaître, un État et une capitale à placer sur la carte, une question de culture générale.", "Tout le monde a les mêmes manches. À minuit, elles changent. Reviens chaque jour pour garder ta série."] },
      { id: "zoom", slug: "etats", nom: "Silhouettes", ligne: "Une forme seule, sans ses voisins",
        titre: "Quiz des États américains : reconnais la silhouette", description: "Une forme, rien autour : quel est cet État américain ? On dézoome à chaque erreur. Quiz gratuit sur les 50 États des États-Unis, en français.",
        regles: ["On te montre un État tout seul. Écris son nom ou son sigle. Une erreur, ou un clic sur « Dézoomer », et ses voisins apparaissent.", ZOOM_POINTS] },
      { id: "carte", slug: "carte", nom: "La carte", ligne: "Clique sur le bon État",
        titre: "Carte des États-Unis : quiz pour placer les 50 États", description: "Place les 50 États américains sur la carte. Trois essais par question, et la direction à suivre quand tu te trompes. Gratuit, en français.",
        regles: ["On te donne un État, tu cliques dessus. La molette ou deux doigts zooment, pratique pour la côte est.", CARTE_POINTS] },
      { id: "chef", slug: "capitales", nom: "Capitales", ligne: "Sacramento, c’est dans quel État ?",
        titre: "Quiz capitales des États américains sur la carte", description: "On te donne une capitale, tu cliques sur son État. Le quiz des 50 capitales des États-Unis sur une vraie carte, gratuit et en français.",
        regles: ["On te donne la capitale d’un État, tu cliques sur l’État. Attention, ce n’est presque jamais la plus grande ville.", CARTE_POINTS] },
      { id: "culture", slug: "culture-generale", nom: "Culture générale", ligne: "Histoire, présidents, parcs et légendes",
        titre: "Quiz culture générale sur les États-Unis", description: "Histoire, présidents, parcs nationaux : 900 questions de culture générale sur les États-Unis, avec une explication à chaque réponse. Gratuit.",
        regles: ["Une question, quatre réponses. Chaque réponse vient avec une explication et sa page Wikipédia.", "Au clavier : les touches 1 à 4, puis Entrée pour continuer. 100 points par bonne réponse."] },
    ],
  },
};

export const ORDRE: MondeId[] = ["monde", "france", "usa"];
export const estMonde = (s: string): s is MondeId => s in MONDES;
export const modeParSlug = (m: MondeId, slug: string) => MONDES[m].modes.find((x) => x.slug === slug);
export const modeParId = (m: MondeId, id: ModeId) => MONDES[m].modes.find((x) => x.id === id)!;
export const adresse = (m: MondeId, mode?: ModeId) => `/vexi/${m}${mode ? `/${modeParId(m, mode).slug}` : ""}`;
export const SITE_URL = "https://jonathanjegard.com";
