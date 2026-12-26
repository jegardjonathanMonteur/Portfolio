/**
 * Fabrique les données du site jouable à partir des trois jeux (lus, jamais modifiés).
 * Usage : node scripts/jeu/generer-donnees.mjs "../app drapeaux"
 * Sortie : public/vexi/donnees/{monde,france,usa}.json (lieux), *-formes-N.json (contours, en petits morceaux :
 * un gros fichier coupé par le réseau repartait de zéro), *-culture.json, lib/jeu/formes.json (nombre de morceaux) et lib/jeu/fiches/*.json (tableaux des pages).
 */
import fs from "node:fs";
import { createRequire, registerHooks } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";

const racine = path.resolve(process.argv[2] ?? "../app drapeaux");
const jeuMonde = path.join(racine, "jeu-drapeaux");
const sortie = path.resolve("public/vexi/donnees");
const formes = {};
const sortieFiches = path.resolve("lib/jeu/fiches");
fs.mkdirSync(sortieFiches, { recursive: true });
const lire = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const r1 = (v) => Math.round(v * 10) / 10;
const NB = "\u00a0";
/** Espaces insécables avant ? ! : ; et dans les guillemets */
const typo = (s) => s.replace(/ ([?!:;»])/g, `${NB}$1`).replace(/« /g, `«${NB}`);

/* ───────────── Tracés ───────────── */

const anneaux = (d) => d.split("M").filter(Boolean).map((s) => s.replace(/Z/g, "").split("L").map((q) => q.split(",").map(Number)));
function aireEtCentre(p) {
  let a = 0, cx = 0, cy = 0;
  for (let i = 0; i < p.length; i++) {
    const [x0, y0] = p[i], [x1, y1] = p[(i + 1) % p.length];
    const f = x0 * y1 - x1 * y0; a += f; cx += (x0 + x1) * f; cy += (y0 + y1) * f;
  }
  return a ? { aire: Math.abs(a / 2), c: [cx / (3 * a), cy / (3 * a)] } : { aire: 0, c: p[0] };
}
const boite = (pts) => pts.reduce((m, [x, y]) => [Math.min(m[0], x), Math.min(m[1], y), Math.max(m[2], x), Math.max(m[3], y)], [1e9, 1e9, -1e9, -1e9]).map(r1);
/** Centre et cadre du plus grand morceau, plus les morceaux assez gros et proches */
function resume(rings) {
  const t = rings.map((p) => ({ p, ...aireEtCentre(p) })).sort((a, b) => b.aire - a.aire);
  const g = t[0], bg = boite(g.p), rayon = Math.max(bg[2] - bg[0], bg[3] - bg[1]) * 1.1;
  const proches = t.filter((x) => x.aire > g.aire * 0.02 && Math.hypot(x.c[0] - g.c[0], x.c[1] - g.c[1]) < rayon);
  return { c: g.c.map(r1), bb: boite(proches.flatMap((x) => x.p)) };
}

/* ───────────── Monde ───────────── */

function monde() {
  const req = createRequire(path.join(jeuMonde, "package.json"));
  const { feature } = req("topojson-client");
  const atlas = req("world-atlas/countries-50m.json");
  const wc = req("world-countries");
  const drapeaux = lire(path.join(jeuMonde, "src/data/flags-i18n.json"));
  const capitales = lire(path.join(jeuMonde, "src/data/capitales.json")).capitales;
  const meta = lire(path.join(jeuMonde, "src/data/meta-pays.json"));
  const voisins = lire(path.join(jeuMonde, "src/data/carte-voisins.json")).voisins;
  const origines = lire(path.join(jeuMonde, "src/data/origines-drapeaux.json"));
  const cadrages = fs.existsSync("scripts/jeu/cadrages.json") ? lire("scripts/jeu/cadrages.json") : {};

  const parCode = new Map();
  for (const c of wc) if (c.ccn3) parCode.set(String(+c.ccn3), c.cca2);
  const parNom = { Kosovo: "XK", Somaliland: "SO", "N. Cyprus": "CY" };

  // Projection Equal Earth (surfaces justes, forme agréable), 2000 unités de large
  const [A1, A2, A3, A4] = [1.340264, -0.081106, 0.000893, 0.003796];
  const M = Math.sqrt(3) / 2, L0 = (11 * Math.PI) / 180; // centrée sur 11° E : la Russie n'est plus coupée loin
  const brut = (lon, lat) => {
    let l = (lon * Math.PI) / 180 - L0;
    if (l < -Math.PI) l += 2 * Math.PI;
    const t = Math.asin(M * Math.sin((lat * Math.PI) / 180)), t2 = t * t, t6 = t2 * t2 * t2;
    return [(l * Math.cos(t)) / (M * (A1 + 3 * A2 * t2 + t6 * (7 * A3 + 9 * A4 * t2))), -t * (A1 + A2 * t2 + t6 * (A3 + A4 * t2))];
  };
  const K = 1000 / 2.7066;
  const proj = (lon, lat) => { const [x, y] = brut(lon, lat); return [1000 + x * K, 487 + y * K]; };

  /** Coupe un anneau le long du nouveau méridien de bord (169° O) */
  const BORD = 11 - 180;
  function couper(ring) {
    const morceaux = [[], []];
    const cote = (lon) => (lon < BORD ? 1 : 0);
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i], b = ring[(i + 1) % ring.length];
      morceaux[cote(a[0])].push(a);
      if (cote(a[0]) !== cote(b[0]) && Math.abs(a[0] - b[0]) < 180) {
        const t = (BORD - a[0]) / (b[0] - a[0]), lat = a[1] + t * (b[1] - a[1]);
        morceaux[0].push([BORD + 1e-6, lat]); morceaux[1].push([BORD - 1e-6, lat]);
      }
    }
    return morceaux.filter((m) => m.length > 3);
  }
  function simplifier(pts, pas) {
    const s = [];
    for (const p of pts) if (!s.length || Math.hypot(p[0] - s.at(-1)[0], p[1] - s.at(-1)[1]) >= pas) s.push(p);
    return s.length >= 3 ? s : pts.slice(0, 4);
  }
  const chemin = (rings) => rings.map((r) => "M" + r.map(([x, y]) => `${r1(x)},${r1(y)}`).join("L") + "Z").join("");

  const formes = new Map(); // iso → anneaux projetés
  const reste = [];
  for (const f of feature(atlas, atlas.objects.countries).features) {
    if (f.properties.name === "Antarctica") continue;
    const iso = (f.id && parCode.get(String(+f.id))) || parNom[f.properties.name];
    const polys = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
    const rings = polys.flatMap((p) => p.flatMap(couper)).map((r) => r.map(([lo, la]) => proj(lo, la)));
    if (iso && drapeaux.some((d) => d.iso === iso)) formes.set(iso, [...(formes.get(iso) ?? []), ...rings]);
    else reste.push(...rings);
  }
  const propre = (rings) => {
    const t = rings.map((r) => ({ r, a: aireEtCentre(r).aire })).sort((x, y) => y.a - x.a);
    const petit = t[0].a < 40;
    return t.filter((x, i) => i === 0 || x.a > (petit ? 0.05 : 0.6)).map((x) => simplifier(x.r, petit ? 0.12 : 0.75));
  };

  const phrase = (iso) => {
    const t = origines[iso]?.fr ?? "";
    const ph = t.match(/[^.!?]+[.!?]+(?=\s|$)/g) ?? [t];
    let s = ph[0].trim();
    if (s.length < 90 && ph[1]) s += " " + ph[1].trim();
    return typo(s);
  };

  const lieux = drapeaux.map((d) => {
    const k = d.iso, cap = capitales[k], rings = formes.has(k) ? propre(formes.get(k)) : [];
    const m = meta[k.toLowerCase()] ?? {};
    const res = rings.length ? resume(rings) : (() => { const c = proj(m.lng, m.lat).map(r1); return { c, bb: [c[0] - 2, c[1] - 2, c[0] + 2, c[1] + 2].map(r1) }; })();
    return {
      id: k, nom: d.noms.fr, ok: [...new Set([d.noms.fr, ...d.reponses_acceptees.fr])], grp: d.continent,
      niv: { facile: 0, moyen: 1, difficile: 2, tres_difficile: 3 }[d.difficulte],
      cap: cap.noms.fr, capNiv: { facile: 0, moyen: 1, difficile: 2, piege: 2, tres_difficile: 3 }[cap.difficulte] ?? 2,
      ...(cap.sansInverse ? { capAmbigue: 1 } : {}),
      d: chemin(rings), ...res, v: voisins[k] ?? [], pos: [m.lng, m.lat], info: phrase(k),
      ...(cadrages[k] ? { cad: cadrages[k].points, ratio: cadrages[k].ratio } : {}),
    };
  });
  const nomPays = (iso) => lieux.find((l) => l.id === iso)?.nom;
  const nomCap = (iso) => lieux.find((l) => l.id === iso)?.cap;
  const questions = [];
  for (const [f, nom] of [["drapeaux", nomPays], ["capitales", nomCap]]) {
    for (const q of lire(path.join(jeuMonde, `src/data/contenu/culture-g-${f}.json`)).questions) {
      if (q.statut !== "verifie" || q.note) continue; // le site ne prend que les faits vérifiés
      const b = nom(q.reponse_iso), x = q.mauvaises_iso.map(nom);
      if (!b || x.some((y) => !y) || new Set([b, ...x]).size !== 4) continue;
      questions.push({ t: q.theme, q: typo(q.question_fr), b, f: x, i: typo(q.anecdote_fr), w: q.wikipedia_fr });
    }
  }
  return { lieux, fond: chemin(propre(reste)), cadre: [0, 20, 2000, 890], questions };
}

/* ───────────── France et USA ───────────── */

async function pays(dossier, id) {
  const base = path.join(racine, dossier);
  const brut = lire(path.join(base, "jeux/france/geo.json"));
  const unites = brut.deps ?? brut.etats;
  const regions = brut.regions ? Object.fromEntries(brut.regions.map((r) => [r.code, r.nom])) : null;
  // Voisins : sommets communs (même règle que src/geo/voisins.ts)
  const parSommet = new Map();
  for (const u of unites) for (const a of anneaux(u.d)) for (const [x, y] of a) {
    const k = Math.round(x * 2) + "," + Math.round(y * 2);
    (parSommet.get(k) ?? parSommet.set(k, new Set()).get(k)).add(u.code);
  }
  const v = {};
  for (const s of parSommet.values()) for (const a of s) for (const b of s) if (a !== b) (v[a] ??= new Set()).add(b);

  registerHooks({
    resolve(spec, ctx, suite) {
      const local = spec.startsWith("@jeu/") ? path.join(base, "jeux/france", spec.slice(5)) : spec.startsWith("@/") ? path.join(base, "src", spec.slice(2)) : null;
      if (local && (ctx.parentURL ?? "").includes(encodeURIComponent(dossier))) return { url: pathToFileURL(local + ".ts").href, format: "module-typescript", shortCircuit: true };
      return suite(spec, ctx);
    },
  });
  const vues = new Map();
  for (const f of fs.readdirSync(path.join(base, "jeux/france")).filter((n) => /^(culture-g|q-(?!outil)).*\.ts$/.test(n))) {
    const mod = await import(pathToFileURL(path.join(base, "jeux/france", f)).href);
    for (const liste of Object.values(mod)) if (Array.isArray(liste)) for (const q of liste) {
      if (q?.q && q.bon && q.faux?.length === 3 && !vues.has(q.q)) {
        vues.set(q.q, { t: q.theme, q: typo(q.q), b: q.bon, f: q.faux, i: typo(q.info), w: `https://fr.wikipedia.org/wiki/${encodeURIComponent(q.wiki.replace(/ /g, "_"))}` });
      }
    }
  }
  const faciles = id === "france"
    ? ["75", "13", "69", "33", "31", "06", "59", "67", "44", "35", "29", "2A", "2B", "34", "64", "74", "73", "14", "76", "21", "51", "37"]
    : ["CA", "TX", "FL", "NY", "AK", "HI", "NV", "AZ", "WA", "CO", "IL", "LA", "GA", "MA", "UT", "MI", "OR", "NJ", "PA", "TN"];
  const lieux = unites.map((u) => {
    const chef = brut.villes.find((x) => (x.dep ?? x.etat) === u.code && (x.pref ?? x.cap));
    const memeNom = chef && chef.nom === u.nom;
    return {
      id: u.code, nom: u.nom, ok: [u.nom, ...(id === "france" ? [] : [])], grp: regions ? regions[u.reg] : u.reg,
      niv: faciles.includes(u.code) ? 0 : 1, cap: chef?.nom ?? "", capNiv: faciles.includes(u.code) ? 0 : 1,
      ...(memeNom || !chef ? { capAmbigue: 1 } : {}),
      d: u.d, ...resume(anneaux(u.d)), v: [...(v[u.code] ?? [])], ...(chef ? { capXY: [chef.x, chef.y] } : {}), ...(u.an ? { an: u.an } : {}),
    };
  });
  const bb = boite(lieux.flatMap((l) => [[l.bb[0], l.bb[1]], [l.bb[2], l.bb[3]]]));
  const m = 24;
  return { lieux, fond: "", cadre: [bb[0] - m, bb[1] - m, bb[2] - bb[0] + 2 * m, bb[3] - bb[1] + 2 * m].map(r1), questions: [...vues.values()] };
}

/* ───────────── Sortie ───────────── */

/** Silhouette légère pour l'accueil : gros morceaux seulement, peu de points */
function silhouette(d, pas, mini) {
  return d.lieux.flatMap((l) => anneaux(l.d)).filter((a) => aireEtCentre(a).aire > mini).map((a) => {
    const s = [];
    for (const p of a) if (!s.length || Math.hypot(p[0] - s.at(-1)[0], p[1] - s.at(-1)[1]) >= pas) s.push(p);
    return s.length > 2 ? "M" + s.map(([x, y]) => `${Math.round(x)},${Math.round(y)}`).join("L") + "Z" : "";
  }).join("");
}

const tout = { monde: monde(), france: await pays("vexi-france", "france"), usa: await pays("vexi-usa", "usa") };
const silhouettes = {};
for (const [id, d] of Object.entries(tout)) {
  const { questions, ...carte } = d;
  const morceaux = [{}];
  let taille = 0;
  for (const l of carte.lieux) {
    if (!l.d) continue;
    if (taille && taille + l.d.length > 90000) { morceaux.push({}); taille = 0; }
    morceaux.at(-1)[l.id] = l.d;
    taille += l.d.length;
  }
  for (const f of fs.readdirSync(sortie)) if (f.startsWith(`${id}-formes-`)) fs.unlinkSync(path.join(sortie, f));
  morceaux.forEach((m, i) => fs.writeFileSync(path.join(sortie, `${id}-formes-${i + 1}.json`), JSON.stringify(m)));
  formes[id] = morceaux.length;
  fs.writeFileSync(path.join(sortie, `${id}.json`), JSON.stringify({ ...carte, lieux: carte.lieux.map(({ d: _, ...l }) => l) }));
  fs.writeFileSync(path.join(sortie, `${id}-culture.json`), JSON.stringify(questions));
  // Le tableau « à réviser » des pages (rendu par le serveur, sans les tracés)
  fs.writeFileSync(path.join(sortieFiches, `${id}.json`), JSON.stringify({ questions: questions.length, lieux: d.lieux.map(({ id: k, nom, grp, cap }) => ({ id: k, nom, grp, cap })) }));
  silhouettes[id] = { cadre: d.cadre, d: silhouette(d, id === "monde" ? 5 : 6, id === "monde" ? 90 : 30) };
  const ko = (f) => Math.round(fs.statSync(path.join(sortie, f)).size / 1024) + " Ko";
  console.log(id, d.lieux.length, "lieux,", questions.length, "questions |", ko(`${id}.json`), ko(`${id}-culture.json`), "| sans tracé :", d.lieux.filter((l) => !l.d).map((l) => l.nom).join(", ") || "aucun", "| sans capitale :", d.lieux.filter((l) => !l.cap).map((l) => l.nom).join(", ") || "aucun");
}
fs.writeFileSync(path.join(sortieFiches, "silhouettes.json"), JSON.stringify(silhouettes));
fs.writeFileSync(path.resolve("lib/jeu/formes.json"), JSON.stringify(formes) + "\n");
console.log("silhouettes", Object.entries(silhouettes).map(([k, v]) => `${k} ${Math.round(v.d.length / 1024)} Ko`).join(", "));
