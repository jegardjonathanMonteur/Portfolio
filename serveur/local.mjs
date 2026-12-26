/** Essai des salons sur l'ordi, sans compte : node serveur/local.mjs (port 8790) */
import { createServer } from "node:http";
import { createRequire, registerHooks } from "node:module";

// worker.mjs importe un module qui n'existe que chez Cloudflare : on lui donne une classe vide.
registerHooks({
  resolve: (s, c, suite) => (s === "cloudflare:workers" ? { url: "data:text/javascript,export class DurableObject{}", shortCircuit: true } : suite(s, c)),
});
const { CODE_VALABLE, Salon } = await import("./salon.mjs");
const { brancher } = await import("./worker.mjs");
const { WebSocketServer } = createRequire(import.meta.url)("next/dist/compiled/ws");

const salons = new Map();
const port = Number(process.env.PORT ?? 8790);
const http = createServer((_, r) => r.end("Salons Vexi (essai local)"));
const wss = new WebSocketServer({ noServer: true });
http.on("upgrade", (req, prise, tete) => {
  const code = /^\/salon\/([^/?]+)$/.exec(req.url ?? "")?.[1] ?? "";
  if (!CODE_VALABLE.test(code)) return prise.destroy();
  wss.handleUpgrade(req, prise, tete, (ligne) => {
    let s = salons.get(code);
    if (!s) {
      const lignes = new Map();
      s = { lignes, salon: new Salon(code, (id, m) => lignes.get(id)?.send(JSON.stringify(m))) };
      salons.set(code, s);
    }
    brancher(s.salon, s.lignes, ligne);
  });
});
http.listen(port, "127.0.0.1", () => console.log(`Salons Vexi : ws://localhost:${port}`));
