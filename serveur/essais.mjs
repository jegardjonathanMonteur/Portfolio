import assert from "node:assert/strict";
import { test } from "node:test";
import { CODE_VALABLE, Salon } from "./salon.mjs";

/** Horloge à la main : on avance le temps sans attendre */
function banc() {
  let t = 1000, prevu = null;
  const recus = new Map();
  const s = new Salon("ABCD", (id, m) => recus.set(id, m), {
    maintenant: () => t, plusTard: (ms, f) => (prevu = { a: t + ms, f }), annuler: () => { prevu = null; },
  });
  const avancer = (ms) => { t += ms; while (prevu && prevu.a <= t) { const p = prevu; prevu = null; p.f(); } };
  return { s, recus, avancer };
}

test("une partie complète à deux, avec bonus de vitesse", () => {
  const { s, recus, avancer } = banc();
  s.entrer("anna", "Anna"); s.entrer("bob", "Bob");
  assert.equal(recus.get("bob").hote, "anna");
  s.recevoir("bob", { t: "lancer" });
  assert.equal(s.phase, "attente", "seul l'hôte lance");
  s.recevoir("anna", { t: "regler", monde: "france", mode: "carte", manches: 5 });
  s.recevoir("anna", { t: "lancer" });
  assert.equal(s.phase, "manche");
  assert.match(s.graine, /^[A-Z0-9]{8}$/);
  s.recevoir("anna", { t: "reponse", n: 0, etape: 0, trouve: true });
  assert.equal(recus.get("bob").joueurs[0].gain, null, "le score reste caché tant que la manche tourne");
  assert.equal(recus.get("bob").joueurs[0].score, 0);
  avancer(12500);
  s.recevoir("bob", { t: "reponse", n: 0, etape: 1, trouve: true });
  assert.equal(s.phase, "pause", "tout le monde a répondu");
  assert.deepEqual(recus.get("anna").joueurs.map((j) => j.score), [150, 85]);
  s.recevoir("bob", { t: "reponse", n: 0, etape: 0, trouve: true });
  assert.equal(s.joueurs.get("bob").score, 85, "une seule réponse par manche");
  for (let i = 1; i < 5; i++) { avancer(7000); assert.equal(s.n, i); avancer(25000); assert.equal(s.phase, "pause", "temps écoulé"); }
  avancer(7000);
  assert.equal(s.phase, "fin");
  s.recevoir("anna", { t: "lancer" });
  assert.deepEqual([...s.joueurs.values()].map((j) => j.score), [0, 0], "revanche à zéro");
});

test("départs, retours et place d'hôte", () => {
  const { s } = banc();
  s.entrer("anna", "Anna"); s.entrer("bob", "Bob");
  s.recevoir("anna", { t: "lancer" });
  s.recevoir("bob", { t: "reponse", n: 0, etape: 0, trouve: true });
  s.sortir("anna");
  assert.equal(s.hote, "bob");
  assert.equal(s.phase, "pause", "on n'attend pas un absent");
  s.entrer("anna", "Anna");
  assert.equal(s.joueurs.size, 2, "anna retrouve sa place");
  s.sortir("anna"); s.sortir("bob");
  assert.equal(s.joueurs.size, 0);
  assert.equal(s.phase, "attente");
});

test("messages tordus et salon plein", () => {
  const { s, recus } = banc();
  for (let i = 0; i < 9; i++) s.entrer(`joueur${i}`, i ? `J${i}` : "  <b>Zoé</b>\u0000 au nom interminable ");
  assert.equal(s.joueurs.size, 8);
  assert.deepEqual(recus.get("joueur8"), { t: "refus", raison: "plein" });
  assert.ok(!/[<>\u0000]/.test(s.joueurs.get("joueur0").nom) && s.joueurs.get("joueur0").nom.length <= 16);
  s.recevoir("joueur0", { t: "regler", monde: "lune", mode: "constructor", manches: 9999 });
  assert.deepEqual(s.reglages, { monde: "monde", mode: "zoom", manches: 10 });
  s.recevoir("joueur0", null); s.recevoir("joueur0", { t: "lancer" });
  s.recevoir("joueur0", { t: "reponse", n: 0, etape: -5, trouve: true });
  assert.ok(s.joueurs.get("joueur0").score <= 70, "étape impossible = la moins bonne");
  assert.ok(CODE_VALABLE.test("K7QZ") && !CODE_VALABLE.test("O0I1"));
});
