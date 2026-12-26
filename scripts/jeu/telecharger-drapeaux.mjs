/**
 * Télécharge les 197 drapeaux en vectoriel depuis Wikimedia Commons (fichiers « Flag of X.svg »).
 * Usage : node scripts/jeu/telecharger-drapeaux.mjs <dossier du jeu Vexi World>
 * Ne retélécharge pas ce qui est déjà là. Écrit aussi SOURCES.csv.
 */
import fs from "node:fs";
import path from "node:path";

const jeu = process.argv[2];
const sortie = path.resolve("public/vexi/drapeaux");
const pays = JSON.parse(fs.readFileSync(path.join(jeu, "src/data/flags-i18n.json"), "utf8"));

const NOMS = {
  CG: "the Republic of the Congo", CD: "the Democratic Republic of the Congo", CI: "Côte d'Ivoire",
  GM: "The Gambia", CF: "the Central African Republic", KM: "the Comoros", BS: "the Bahamas",
  DO: "the Dominican Republic", US: "the United States", CN: "the People's Republic of China",
  MV: "Maldives", PH: "the Philippines", TW: "the Republic of China", TL: "East Timor", TR: "Turkey",
  AE: "the United Arab Emirates", NL: "the Netherlands", GB: "the United Kingdom (1-2)", CZ: "the Czech Republic",
  FM: "the Federated States of Micronesia", MH: "the Marshall Islands", SB: "the Solomon Islands",
  VA: "Vatican City (2023–present)", BE: "Belgium", CV: "Cape Verde (10-17)", AF: "Afghanistan (2013–2021)",
  BO: "Bolivia (state)", HN: "Honduras (2022–present)",
};
// KP : le fichier de Commons était au mauvais format le 26/12/2026 ; kp.svg a été remis en 1:2 à la main.

/** Sans viewBox, un SVG ne se met pas à l'échelle partout : on l'ajoute depuis width/height. */
function avecCadre(t) {
  const tete = t.match(/<svg[^>]*>/)[0];
  if (/viewBox/.test(tete)) return t;
  const n = (k) => Number.parseFloat(tete.match(new RegExp(`\\b${k}=["']([\\d.e+]+)`))[1]);
  return t.replace(tete, tete.replace("<svg", `<svg viewBox="0 0 ${n("width")} ${n("height")}"`));
}

const attendre = (ms) => new Promise((ok) => setTimeout(ok, ms));
const echecs = [];
const lignes = [];

async function un(p) {
  const nom = `Flag of ${NOMS[p.iso] ?? p.noms.en}.svg`;
  const url = `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(nom.replace(/ /g, "_"))}`;
  lignes.push(`${p.iso};${nom};https://commons.wikimedia.org/wiki/File:${encodeURIComponent(nom.replace(/ /g, "_"))}`);
  const cible = path.join(sortie, `${p.iso.toLowerCase()}.svg`);
  if (fs.existsSync(cible)) return;
  for (let essai = 0; essai < 3; essai++) {
    try {
      const r = await fetch(url, { headers: { "User-Agent": "VexiQuizBuild/1.0" }, signal: AbortSignal.timeout(20000) });
      const t = await r.text();
      if (r.ok && t.includes("<svg")) return fs.writeFileSync(cible, avecCadre(t));
      if (r.status === 404) break;
    } catch { /* on réessaie */ }
    await attendre(1500 * (essai + 1));
  }
  echecs.push(`${p.iso} ${nom}`);
}

const file = [...pays];
await Promise.all(Array.from({ length: 4 }, async () => {
  while (file.length) { await un(file.shift()); await attendre(120); }
}));
fs.writeFileSync(path.join(sortie, "SOURCES.csv"), "iso;fichier;page\n" + lignes.sort().join("\n") + "\n");
console.log("présents :", fs.readdirSync(sortie).filter((f) => f.endsWith(".svg")).length, "| échecs :", echecs.join(" / ") || "aucun");
