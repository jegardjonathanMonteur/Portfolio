/**
 * Le serveur des salons chez Cloudflare (offre gratuite) : un « Durable Object » par salon.
 * Mise en service : voir LISEZ-MOI.md. Adresse d'un salon : wss://…/salon/ABCD
 */
import { DurableObject } from "cloudflare:workers";
import { CODE_VALABLE, Salon } from "./salon.mjs";

const ORIGINES = [/^https:\/\/(www\.)?jonathanjegard\.com$/, /^http:\/\/localhost(:\d+)?$/];

export class SalonVexi extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.lignes = new Map();
    this.salon = null;
  }

  async fetch(requete) {
    const code = new URL(requete.url).pathname.split("/").pop();
    this.salon ??= new Salon(code, (id, m) => {
      try { this.lignes.get(id)?.send(JSON.stringify(m)); } catch { /* ligne déjà fermée */ }
    });
    const [client, ligne] = Object.values(new WebSocketPair());
    ligne.accept();
    brancher(this.salon, this.lignes, ligne);
    return new Response(null, { status: 101, webSocket: client });
  }
}

/** Relie une connexion au salon (même code que l'essai local) */
export function brancher(salon, lignes, ligne) {
  let id = null, compte = 0, fenetre = Date.now();
  const partir = () => {
    if (id && lignes.get(id) === ligne) { lignes.delete(id); salon.sortir(id); }
    id = null;
  };
  ligne.addEventListener("message", (ev) => {
    if (Date.now() - fenetre > 1000) { fenetre = Date.now(); compte = 0; }
    if (++compte > 20 || typeof ev.data !== "string" || ev.data.length > 500) return;
    let m;
    try { m = JSON.parse(ev.data); } catch { return; }
    if (m?.t === "entrer" && !id && /^[\w-]{8,40}$/.test(m.id ?? "")) {
      const ancienne = lignes.get(m.id);
      id = m.id;
      lignes.set(id, ligne);
      ancienne?.close(4000, "ouvert ailleurs");
      if (!salon.entrer(id, m.nom)) { lignes.delete(id); id = null; ligne.close(4001, "plein"); }
    } else if (id) salon.recevoir(id, m);
  });
  ligne.addEventListener("close", partir);
  ligne.addEventListener("error", partir);
}

export default {
  async fetch(requete, env) {
    const { pathname } = new URL(requete.url);
    const code = /^\/salon\/([^/]+)$/.exec(pathname)?.[1];
    if (!code) return new Response("Salons Vexi : en service.", { headers: { "content-type": "text/plain; charset=utf-8" } });
    if (!CODE_VALABLE.test(code)) return new Response("Code de salon incorrect", { status: 400 });
    if (requete.headers.get("Upgrade") !== "websocket") return new Response("WebSocket attendu", { status: 426 });
    if (!ORIGINES.some((o) => o.test(requete.headers.get("Origin") ?? ""))) return new Response("Origine refusée", { status: 403 });
    return env.SALONS.get(env.SALONS.idFromName(code)).fetch(requete);
  },
};
