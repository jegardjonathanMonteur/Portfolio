// QR code de chaque jeu, écrit en tracé dans lib/jeu/qr.json (aucune image à télécharger).
// Lancer : node scripts/jeu/fabriquer-qr.cjs "../app drapeaux"   (l'outil « qrcode » vient de vexi-france, lu seulement)
const fs = require("fs"), path = require("path");
const QR = require(path.resolve(process.argv[2] ?? "../app drapeaux", "vexi-france/node_modules/qrcode"));
const sortie = {};
for (const jeu of ["monde", "france", "usa"]) {
  const { modules: m } = QR.create(`https://jonathanjegard.com/app/${jeu}?qr`, { errorCorrectionLevel: "M" });
  let d = "";
  for (let y = 0; y < m.size; y++) for (let x = 0; x < m.size; x++) {
    if (!m.get(y, x)) continue;
    let l = 1;
    while (x + l < m.size && m.get(y, x + l)) l++;
    d += `M${x} ${y}h${l}v1h-${l}z`;
    x += l - 1;
  }
  sortie[jeu] = { n: m.size, d };
}
fs.writeFileSync("lib/jeu/qr.json", JSON.stringify(sortie) + "\n");
console.log(Object.entries(sortie).map(([k, v]) => `${k} ${v.n}×${v.n} ${v.d.length} car.`).join(", "));
