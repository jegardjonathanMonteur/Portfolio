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
  /** Les modes de l'appli qui ne sont pas sur le site */
  enPlus: string[];
  play: string;
  /** null = pas encore sur l'App Store */
  appStore: string | null;
  indice: string;
  modes: FicheMode[];
};

const play = (id: string) =>
  `https://play.google.com/store/apps/details?id=com.jonathanjegard.${id}&referrer=${encodeURIComponent("utm_source=site_jeu")}`;

const ZOOM_POINTS = "100 points tout de suite, puis 80, 60, 40 et 20 à mesure que l’image s’ouvre.";
const QCM_POINTS = "100 points par bonne réponse. Au clavier : les touches 1 à 4, puis Entrée pour continuer.";
const CHRONO_REGLES = ["Soixante secondes, quatre réponses à chaque fois. Bonne réponse : la suivante arrive tout de suite. Mauvaise : tu perds une seconde à voir la bonne.", "À la fin, « Défier un ami » lui donne exactement la même série que toi."];
const CARTE_POINTS = "Trois essais : 100 points au premier, 60 au deuxième, 30 au troisième. Après une erreur, on te dit dans quelle direction chercher.";

export const MONDES: Record<MondeId, FicheMonde> = {
  monde: {
    id: "monde", marque: "Vexi", suite: "World", nom: "Monde", unite: "pays", unites: "pays", nb: 197, chef: "Capitale",
    titre: "Quiz drapeaux et pays du monde, gratuit : Vexi World",
    description: "Quiz gratuit sur les 197 pays du monde : drapeaux, contre-la-montre, carte à cliquer, capitales et culture générale. Sans pub, sans inscription, sur ordi et téléphone.",
    accroche: "Un drapeau, une carte, une capitale. À toi de retrouver le pays.",
    enPlus: ["Marathon", "Mosaïque", "Histoire", "Caméléon", "Révélation", "Lettres", "La Chaîne", "Monuments", "Vrai ou faux"],
    play: play("vexiworld"), appStore: "https://apps.apple.com/app/id6844431096",
    indice: "Continent",
    modes: [
      { id: "defi", slug: "defi", nom: "Défi du jour", ligne: "10 questions, les mêmes pour tout le monde. Une seule tentative par jour.",
        titre: "Défi du jour : le quiz géographie quotidien de Vexi World", description: "Dix questions de géographie, les mêmes pour tout le monde : drapeaux, carte, capitales et culture générale. Un nouveau défi chaque jour, gratuit et sans pub.",
        regles: ["Dix questions, une seule tentative par jour. Cinq épreuves reviennent deux fois : reconnaître un drapeau, placer un pays, répondre à une question, choisir le bon drapeau, placer une capitale. Le second tour est plus dur.", "Tout le monde a les mêmes questions. À minuit, elles changent. Reviens chaque jour pour garder ta série."] },
      { id: "classique", slug: "drapeaux", nom: "Classique", ligne: "Un drapeau, quatre pays : trouve le bon.",
        titre: "Quiz drapeaux du monde : trouve le bon pays", description: "Un drapeau, quatre pays : lequel est le bon ? Quiz gratuit sur les 197 drapeaux du monde, du plus connu au plus rare, sans pub ni inscription.",
        regles: ["Dix drapeaux, quatre réponses à chaque fois. On commence par les plus connus et ça se corse.", QCM_POINTS] },
      { id: "chrono", slug: "contre-la-montre", nom: "Contre-la-montre", ligne: "Le plus de drapeaux possible en 60 secondes.",
        titre: "Quiz drapeaux contre-la-montre : 60 secondes", description: "Combien de drapeaux du monde reconnais-tu en 60 secondes ? Quiz gratuit contre-la-montre, avec un lien pour défier un ami sur la même série.",
        regles: CHRONO_REGLES },
      { id: "miroir", slug: "miroir", nom: "Miroir", ligne: "On te donne le pays, trouve son drapeau.",
        titre: "Quiz drapeaux : trouve le drapeau du pays", description: "On te donne un pays, tu choisis son drapeau parmi quatre. Quiz gratuit sur les 197 drapeaux du monde, sans pub ni inscription.",
        regles: ["Un nom de pays, quatre drapeaux. Clique sur le bon.", QCM_POINTS] },
      { id: "zoom", slug: "gros-plan", nom: "Gros plan", ligne: "Un morceau de drapeau, très agrandi. Écris le pays.",
        titre: "Quiz drapeaux en gros plan : devine le pays", description: "Un détail d’un drapeau remplit l’écran : trouve le pays avant qu’on dézoome. Quiz gratuit sur les 197 drapeaux du monde, sans pub ni inscription.",
        regles: ["On te montre un morceau de drapeau, très agrandi. Écris le nom du pays. Une erreur, ou un clic sur « Dézoomer », et tu en vois un peu plus.", ZOOM_POINTS] },
      { id: "carte", slug: "carte", nom: "La carte", ligne: "Un nom de pays : clique dessus sur la carte.",
        titre: "Quiz carte du monde : place les pays sur la carte", description: "Place les pays du monde sur la carte. 197 pays, trois essais par question et la direction à suivre quand tu te trompes. Gratuit et sans inscription.",
        regles: ["On te donne un pays, tu cliques dessus. La molette ou deux doigts zooment, et les tout petits pays ont un rond pour les attraper.", CARTE_POINTS] },
      { id: "chef", slug: "capitales", nom: "Capitales", ligne: "Ouagadougou, c’est dans quel pays ?",
        titre: "Quiz capitales du monde : retrouve le pays sur la carte", description: "On te donne une capitale, tu cliques sur son pays. Un quiz des capitales du monde sur une vraie carte, gratuit et sans pub.",
        regles: ["On te donne une capitale, tu cliques sur son pays. Les capitales qui donnent la réponse, comme Monaco, ne tombent jamais.", CARTE_POINTS] },
      { id: "culture", slug: "culture-generale", nom: "Culture générale", ligne: "Quatre réponses, et une histoire à chaque fois.",
        titre: "Quiz culture générale sur les pays du monde", description: "Quel pays a inscrit le bonheur dans sa Constitution ? Un quiz de culture générale sur les pays et les capitales, avec une explication à chaque réponse.",
        regles: ["Une question, quatre réponses. Chaque réponse vient avec une explication et sa page Wikipédia.", "Au clavier : les touches 1 à 4, puis Entrée pour continuer. 100 points par bonne réponse."] },
      { id: "tous", slug: "tous-les-pays", nom: "Les 197", ligne: "Cite tous les pays de tête. La carte se remplit.",
        titre: "Citer tous les pays du monde : le quiz des 197 pays", description: "Combien de pays peux-tu citer de tête ? Écris leur nom, la carte du monde se remplit. Le quiz des 197 pays, gratuit, sans pub ni inscription.",
        regles: ["Écris un pays : dès qu’il est reconnu, il s’allume sur la carte. Pas besoin des accents ni des tirets.", "Si un autre nom commence pareil, appuie sur Entrée pour valider. Ta partie est gardée : tu peux fermer la page et revenir."] },
    ],
  },
  france: {
    id: "france", marque: "Vexi", suite: "France", nom: "France", unite: "département", unites: "départements", nb: 101, chef: "Préfecture",
    titre: "Quiz départements français, gratuit : Vexi France",
    description: "Quiz gratuit sur les 101 départements français : silhouettes, carte à cliquer, préfectures et culture générale sur la France. Sans pub, sans inscription.",
    accroche: "Une forme, une carte, une préfecture. À toi de retrouver le département.",
    enPlus: ["Régions", "Communes", "Fleuves et lacs", "Montagnes et îles", "Quiz nature", "Gastronomie", "Drapeaux des provinces"],
    play: play("vexifrance"), appStore: null,
    indice: "Région",
    modes: [
      { id: "defi", slug: "defi", nom: "Défi du jour", ligne: "10 questions, les mêmes pour tout le monde. Une seule tentative par jour.",
        titre: "Défi du jour sur la France : le quiz quotidien de Vexi France", description: "Dix questions sur la France, les mêmes pour tout le monde : silhouettes, carte, préfecture et culture générale. Un nouveau défi chaque jour, gratuit.",
        regles: ["Dix questions, une seule tentative par jour. Cinq épreuves reviennent deux fois : reconnaître une forme, placer un département, répondre à une question, choisir la bonne forme, placer une préfecture. Le second tour est plus dur.", "Tout le monde a les mêmes questions. À minuit, elles changent. Reviens chaque jour pour garder ta série."] },
      { id: "classique", slug: "departements", nom: "Classique", ligne: "Une forme, quatre départements : trouve le bon.",
        titre: "Quiz départements français : reconnais la forme", description: "La forme d’un département, quatre noms : lequel est le bon ? Quiz gratuit sur les 101 départements français, sans pub ni inscription.",
        regles: ["Dix départements, quatre réponses à chaque fois. On commence par les plus connus et ça se corse.", QCM_POINTS] },
      { id: "chrono", slug: "contre-la-montre", nom: "Contre-la-montre", ligne: "Le plus de départements possible en 60 secondes.",
        titre: "Quiz départements contre-la-montre : 60 secondes", description: "Combien de départements français reconnais-tu à leur forme en 60 secondes ? Quiz gratuit, avec un lien pour défier un ami sur la même série.",
        regles: CHRONO_REGLES },
      { id: "miroir", slug: "miroir", nom: "Miroir", ligne: "On te donne le nom, trouve la bonne forme.",
        titre: "Quiz départements : trouve la bonne forme", description: "On te donne un département, tu choisis sa forme parmi quatre. Quiz gratuit sur les 101 départements français, sans pub ni inscription.",
        regles: ["Un nom de département, quatre formes. Clique sur la bonne. Les formes ne sont pas à la même échelle.", QCM_POINTS] },
      { id: "zoom", slug: "silhouettes", nom: "Silhouettes", ligne: "Une forme, aucun choix. Écris son nom ou son numéro.",
        titre: "Départements français : écris le nom de la silhouette", description: "Une forme, rien autour : quel est ce département ? On dézoome à chaque erreur. Quiz gratuit sur les 101 départements français, sans inscription.",
        regles: ["On te montre un département tout seul. Écris son nom ou son numéro. Une erreur, ou un clic sur « Dézoomer », et ses voisins apparaissent.", ZOOM_POINTS] },
      { id: "carte", slug: "carte", nom: "La carte", ligne: "Un nom de département : clique dessus.",
        titre: "Carte des départements français : quiz pour les placer", description: "Place les 101 départements français sur la carte, outre-mer compris. Trois essais, et la direction à suivre quand tu te trompes. Gratuit.",
        regles: ["On te donne un département, tu cliques dessus. La molette ou deux doigts zooment, pratique autour de Paris.", CARTE_POINTS] },
      { id: "chef", slug: "prefectures", nom: "Préfectures", ligne: "Aurillac, c’est dans quel département ?",
        titre: "Quiz préfectures : retrouve le département sur la carte", description: "On te donne une préfecture, tu cliques sur son département. Le quiz des préfectures de France sur une vraie carte, gratuit et sans pub.",
        regles: ["On te donne une préfecture, tu cliques sur son département.", CARTE_POINTS] },
      { id: "culture", slug: "culture-generale", nom: "Culture générale", ligne: "Histoire, nature, table et République.",
        titre: "Quiz culture générale sur la France", description: "Histoire, gastronomie, nature, République : 900 questions de culture générale sur la France, avec une explication à chaque réponse. Gratuit.",
        regles: ["Une question, quatre réponses. Chaque réponse vient avec une explication et sa page Wikipédia.", "Au clavier : les touches 1 à 4, puis Entrée pour continuer. 100 points par bonne réponse."] },
      { id: "tous", slug: "tous-les-departements", nom: "Les 101", ligne: "Cite tous les départements de tête. La carte se remplit.",
        titre: "Citer les 101 départements français de tête", description: "Combien de départements peux-tu citer de tête ? Écris leur nom, la carte de France se remplit. Outre-mer compris, gratuit et sans inscription.",
        regles: ["Écris un département : dès qu’il est reconnu, il s’allume sur la carte. Pas besoin des accents ni des tirets.", "Si un autre nom commence pareil, appuie sur Entrée pour valider. Ta partie est gardée : tu peux fermer la page et revenir."] },
    ],
  },
  usa: {
    id: "usa", marque: "Vexi", suite: "USA", nom: "USA", unite: "État", unites: "États", nb: 50, chef: "Capitale",
    titre: "Quiz des 50 États américains, gratuit : Vexi USA",
    description: "Quiz gratuit sur les 50 États des États-Unis : silhouettes, carte à cliquer, capitales et histoire américaine. En français, sans pub, sans inscription.",
    accroche: "Une forme, une carte, une capitale. À toi de retrouver l’État.",
    enPlus: ["Villes", "Fleuves et lacs", "Montagnes et parcs", "Quiz nature", "Histoire", "Drapeaux"],
    play: play("vexiusa"), appStore: null,
    indice: "Zone",
    modes: [
      { id: "defi", slug: "defi", nom: "Défi du jour", ligne: "10 questions, les mêmes pour tout le monde. Une seule tentative par jour.",
        titre: "Défi du jour sur les États-Unis : le quiz quotidien de Vexi USA", description: "Dix questions sur les États-Unis, les mêmes pour tout le monde : silhouettes, carte, capitale et culture générale. Un nouveau défi chaque jour, gratuit.",
        regles: ["Dix questions, une seule tentative par jour. Cinq épreuves reviennent deux fois : reconnaître une forme, placer un État, répondre à une question, choisir la bonne forme, placer une capitale. Le second tour est plus dur.", "Tout le monde a les mêmes questions. À minuit, elles changent. Reviens chaque jour pour garder ta série."] },
      { id: "classique", slug: "etats", nom: "Classique", ligne: "Une forme, quatre États : trouve le bon.",
        titre: "Quiz des États américains : reconnais la forme", description: "La forme d’un État américain, quatre noms : lequel est le bon ? Quiz gratuit sur les 50 États des États-Unis, en français.",
        regles: ["Dix États, quatre réponses à chaque fois. On commence par les plus connus et ça se corse.", QCM_POINTS] },
      { id: "chrono", slug: "contre-la-montre", nom: "Contre-la-montre", ligne: "Le plus d’États possible en 60 secondes.",
        titre: "Quiz États américains contre-la-montre : 60 secondes", description: "Combien d’États américains reconnais-tu à leur forme en 60 secondes ? Quiz gratuit en français, avec un lien pour défier un ami.",
        regles: CHRONO_REGLES },
      { id: "miroir", slug: "miroir", nom: "Miroir", ligne: "On te donne le nom, trouve la bonne forme.",
        titre: "Quiz États-Unis : trouve la forme de l’État", description: "On te donne un État américain, tu choisis sa forme parmi quatre. Quiz gratuit sur les 50 États des États-Unis, en français.",
        regles: ["Un nom d’État, quatre formes. Clique sur la bonne. Les formes ne sont pas à la même échelle.", QCM_POINTS] },
      { id: "zoom", slug: "silhouettes", nom: "Silhouettes", ligne: "Une forme, aucun choix. Écris le nom de l’État.",
        titre: "États américains : écris le nom de la silhouette", description: "Une forme, rien autour : quel est cet État américain ? On dézoome à chaque erreur. Quiz gratuit sur les 50 États des États-Unis, en français.",
        regles: ["On te montre un État tout seul. Écris son nom ou son sigle. Une erreur, ou un clic sur « Dézoomer », et ses voisins apparaissent.", ZOOM_POINTS] },
      { id: "carte", slug: "carte", nom: "La carte", ligne: "Un nom d’État : clique dessus sur la carte.",
        titre: "Carte des États-Unis : quiz pour placer les 50 États", description: "Place les 50 États américains sur la carte. Trois essais par question, et la direction à suivre quand tu te trompes. Gratuit, en français.",
        regles: ["On te donne un État, tu cliques dessus. La molette ou deux doigts zooment, pratique pour la côte est.", CARTE_POINTS] },
      { id: "chef", slug: "capitales", nom: "Capitales", ligne: "Sacramento, c’est dans quel État ?",
        titre: "Quiz capitales des États américains sur la carte", description: "On te donne une capitale, tu cliques sur son État. Le quiz des 50 capitales des États-Unis sur une vraie carte, gratuit et en français.",
        regles: ["On te donne la capitale d’un État, tu cliques sur l’État. Attention, ce n’est presque jamais la plus grande ville.", CARTE_POINTS] },
      { id: "culture", slug: "culture-generale", nom: "Culture générale", ligne: "Histoire, présidents, parcs et légendes.",
        titre: "Quiz culture générale sur les États-Unis", description: "Histoire, présidents, parcs nationaux : 900 questions de culture générale sur les États-Unis, avec une explication à chaque réponse. Gratuit.",
        regles: ["Une question, quatre réponses. Chaque réponse vient avec une explication et sa page Wikipédia.", "Au clavier : les touches 1 à 4, puis Entrée pour continuer. 100 points par bonne réponse."] },
      { id: "tous", slug: "tous-les-etats", nom: "Les 50", ligne: "Cite tous les États de tête. La carte se remplit.",
        titre: "Citer les 50 États américains de tête", description: "Combien d’États américains peux-tu citer de tête ? Écris leur nom, la carte se remplit. Les 50 États des États-Unis, gratuit et en français.",
        regles: ["Écris un État : dès qu’il est reconnu, il s’allume sur la carte. Pas besoin des accents ni des tirets.", "Si un autre nom commence pareil, appuie sur Entrée pour valider. Ta partie est gardée : tu peux fermer la page et revenir."] },
    ],
  },
};

export const ORDRE: MondeId[] = ["monde", "france", "usa"];
export const estMonde = (s: string): s is MondeId => s in MONDES;
export const modeParSlug = (m: MondeId, slug: string) => MONDES[m].modes.find((x) => x.slug === slug);
export const modeParId = (m: MondeId, id: ModeId) => MONDES[m].modes.find((x) => x.id === id)!;
export const adresse = (m: MondeId, mode?: ModeId) => `/vexi/${m}${mode ? `/${modeParId(m, mode).slug}` : ""}`;
export const SITE_URL = "https://jonathanjegard.com";
