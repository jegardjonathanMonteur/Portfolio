/**
 * Un salon Vexi en ligne : la règle du jeu, sans rien savoir du réseau.
 * Utilisé tel quel par worker.mjs (Cloudflare) et local.mjs (essais sur l'ordi).
 *
 * L'arbitre tient l'horloge et compte les points. Il n'envoie jamais les questions : la graine
 * suffit, chaque navigateur fabrique la même partie. Il ne connaît donc pas les réponses :
 * c'est un jeu entre amis, pas un classement mondial.
 */
export const MAX_JOUEURS = 8;
const BAREME = { zoom: [100, 80, 60, 40, 20], carte: [100, 60, 30], chef: [100, 60, 30], culture: [100], classique: [100], miroir: [100] };
const DUREE = { zoom: 35, carte: 25, chef: 25, culture: 18, classique: 15, miroir: 15 };
const MONDES = ["monde", "france", "usa"];
const MANCHES = [5, 10, 15];
const BONUS_VITESSE = 50;
const PAUSE = 7;
const SIGNES = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

const graine = () => Array.from({ length: 8 }, () => SIGNES[Math.floor(Math.random() * SIGNES.length)]).join("");
const propre = (nom) => String(nom ?? "").replace(/[\p{C}<>]/gu, "").trim().slice(0, 16);

export class Salon {
  /**
   * @param {string} code
   * @param {(id: string, message: object) => void} envoyer
   * @param {{ maintenant?: () => number, plusTard?: (ms: number, f: () => void) => unknown, annuler?: (t: unknown) => void }} [temps]
   */
  constructor(code, envoyer, temps = {}) {
    this.code = code;
    this.envoyer = envoyer;
    this.maintenant = temps.maintenant ?? (() => Date.now());
    this.plusTard = temps.plusTard ?? ((ms, f) => setTimeout(f, ms));
    this.annuler = temps.annuler ?? ((t) => clearTimeout(t));
    /** @type {Map<string, any>} */
    this.joueurs = new Map();
    this.hote = null;
    this.phase = "attente"; // attente → manche → pause → … → fin
    this.reglages = { monde: "monde", mode: "zoom", manches: 10 };
    this.graine = "";
    this.n = 0;
    this.limite = 0;
    this.minuteur = null;
  }

  get connectes() {
    return [...this.joueurs.values()].filter((j) => j.present);
  }

  entrer(id, nom) {
    const deja = this.joueurs.get(id);
    if (deja) {
      deja.present = true;
      if (propre(nom)) deja.nom = propre(nom);
    } else {
      if (this.connectes.length >= MAX_JOUEURS) {
        this.envoyer(id, { t: "refus", raison: "plein" });
        return false;
      }
      this.joueurs.set(id, { id, nom: propre(nom) || "Joueur", score: 0, present: true, reponse: null });
    }
    if (!this.hote || !this.joueurs.get(this.hote)?.present) this.hote = id;
    this.diffuser();
    return true;
  }

  sortir(id) {
    const j = this.joueurs.get(id);
    if (!j) return;
    j.present = false;
    // Entre deux parties, on libère la place ; pendant une partie, on la garde pour un retour.
    if (this.phase === "attente" || this.phase === "fin") this.joueurs.delete(id);
    if (this.hote === id) this.hote = this.connectes[0]?.id ?? null;
    if (!this.connectes.length) return this.fermer();
    if (this.phase === "manche") this.verifierFinManche();
    this.diffuser();
  }

  recevoir(id, m) {
    const j = this.joueurs.get(id);
    if (!j || !m || typeof m !== "object") return;
    const libre = this.phase === "attente" || this.phase === "fin";
    if (m.t === "regler" && id === this.hote && libre) {
      if (MONDES.includes(m.monde)) this.reglages.monde = m.monde;
      if (Object.hasOwn(DUREE, m.mode)) this.reglages.mode = m.mode;
      if (MANCHES.includes(m.manches)) this.reglages.manches = m.manches;
      this.diffuser();
    } else if (m.t === "lancer" && id === this.hote && libre) {
      this.graine = graine();
      this.n = -1;
      for (const [k, x] of this.joueurs) if (x.present) x.score = 0; else this.joueurs.delete(k);
      this.manche();
    } else if (m.t === "reponse" && this.phase === "manche" && m.n === this.n && !j.reponse) {
      this.noter(j, m);
      this.verifierFinManche();
      this.diffuser();
    }
  }

  noter(j, m) {
    const bareme = BAREME[this.reglages.mode];
    const etape = Number.isInteger(m.etape) && m.etape >= 0 && m.etape < bareme.length ? m.etape : bareme.length - 1;
    const reste = Math.max(0, this.limite - this.maintenant()) / (DUREE[this.reglages.mode] * 1000);
    const points = m.trouve === true ? bareme[etape] + Math.round(BONUS_VITESSE * Math.min(1, reste)) : 0;
    j.reponse = { trouve: m.trouve === true, points };
    j.score += points;
  }

  manche() {
    this.n += 1;
    this.phase = "manche";
    for (const j of this.joueurs.values()) j.reponse = null;
    this.attendre(DUREE[this.reglages.mode], () => this.pause());
    this.diffuser();
  }

  verifierFinManche() {
    if (this.connectes.every((j) => j.reponse)) this.pause();
  }

  pause() {
    if (this.phase !== "manche") return;
    for (const j of this.joueurs.values()) j.reponse ??= { trouve: false, points: 0 };
    this.phase = "pause";
    this.attendre(PAUSE, () => (this.n + 1 < this.reglages.manches ? this.manche() : this.finir()));
    this.diffuser();
  }

  finir() {
    this.phase = "fin";
    this.limite = 0;
    for (const [k, j] of this.joueurs) if (!j.present) this.joueurs.delete(k);
    this.diffuser();
  }

  attendre(secondes, suite) {
    this.annuler(this.minuteur);
    this.limite = this.maintenant() + secondes * 1000;
    this.minuteur = this.plusTard(secondes * 1000, suite);
  }

  fermer() {
    this.annuler(this.minuteur);
    this.joueurs.clear();
    this.hote = null;
    this.phase = "attente";
  }

  etat() {
    const montrer = this.phase !== "manche";
    return {
      t: "etat", code: this.code, phase: this.phase, hote: this.hote, reglages: { ...this.reglages }, graine: this.graine, n: this.n,
      // Temps restant plutôt qu'une heure : les horloges des joueurs ne sont pas d'accord entre elles
      reste: this.limite ? Math.max(0, this.limite - this.maintenant()) : 0,
      joueurs: [...this.joueurs.values()].map((j) => ({
        id: j.id, nom: j.nom, present: j.present, repondu: !!j.reponse,
        score: montrer ? j.score : j.score - (j.reponse?.points ?? 0),
        gain: montrer ? (j.reponse?.points ?? 0) : null,
      })),
    };
  }

  diffuser() {
    const e = this.etat();
    for (const j of this.connectes) this.envoyer(j.id, e);
  }
}

/** Code de salon valable : 4 signes sans ambiguïté */
export const CODE_VALABLE = /^[A-HJKMNP-Z2-9]{4}$/;
