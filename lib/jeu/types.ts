/** Types du jeu en ligne Vexi (Monde, France, USA) : un seul moteur, trois jeux de données. */
export type MondeId = "monde" | "france" | "usa";
export type ModeId = "defi" | "classique" | "chrono" | "miroir" | "zoom" | "carte" | "chef" | "culture" | "tous";

export type Lieu = {
  id: string;
  nom: string;
  /** Réponses acceptées */
  ok: string[];
  /** Continent, région ou grande zone */
  grp: string;
  niv: number;
  cap: string;
  capNiv: number;
  /** Capitale qui donnerait la réponse (Paris, Monaco…) ou qui désigne deux lieux */
  capAmbigue?: 1;
  d: string;
  c: [number, number];
  bb: [number, number, number, number];
  v: string[];
  /** Monde : longitude, latitude */
  pos?: [number, number];
  info?: string;
  /** Monde : points de départ du gros plan et proportion du drapeau */
  cad?: [number, number][];
  ratio?: number;
};

export type Donnees = { lieux: Lieu[]; fond: string; cadre: [number, number, number, number] };

export type Question = { t: string; q: string; b: string; f: string[]; i: string; w: string };

export type Manche =
  | { genre: "zoom"; lieu: Lieu; point: [number, number] }
  /** L'image entière et quatre noms */
  | { genre: "choix"; lieu: Lieu; choix: string[]; bon: number }
  /** L'inverse : un nom et quatre images */
  | { genre: "miroir"; lieu: Lieu; choix: Lieu[]; bon: number }
  | { genre: "carte"; lieu: Lieu; indice: "nom" | "cap" }
  | { genre: "culture"; question: Question; choix: string[]; bon: number };

/** Ce que vaut une manche terminée */
export type Resultat = { points: number; etape: number; trouve: boolean; nom: string };
