import { Bande } from "@/components/jeu/Bande";
import { DonneesStructurees } from "@/components/jeu/Cadre";
import france from "@/lib/jeu/fiches/france.json";
import monde from "@/lib/jeu/fiches/monde.json";
import usa from "@/lib/jeu/fiches/usa.json";
import { adresse, estMonde, MONDES, ORDRE } from "@/lib/jeu/mondes";
import { donneesJeu, fichePage, filAriane } from "@/lib/jeu/seo";
import { notFound } from "next/navigation";

const FICHES = { monde, france, usa };
type Params = { params: { monde: string } };

export const dynamicParams = false;
export const generateStaticParams = () => ORDRE.map((m) => ({ monde: m }));
export function generateMetadata({ params }: Params) {
  if (!estMonde(params.monde)) return {};
  const M = MONDES[params.monde];
  return fichePage(M.titre, M.description, adresse(M.id), `/vexi/partage/${M.id}.png`);
}

const TITRES = {
  monde: "Les 197 pays, leur drapeau et leur capitale",
  france: "Les 101 départements et leur préfecture",
  usa: "Les 50 États américains et leur capitale",
};

/** Page d'un jeu : ses modes, puis la planche complète pour réviser. */
export default function PageMonde({ params }: Params) {
  if (!estMonde(params.monde)) notFound();
  const M = MONDES[params.monde], lieux = FICHES[params.monde].lieux;
  const groupes = Array.from(new Set(lieux.map((l) => l.grp))).sort((a, b) => a.localeCompare(b, "fr"));
  return (
    <main data-monde={M.id}>
      <DonneesStructurees donnees={[donneesJeu(`${M.marque} ${M.suite}`, M.description, adresse(M.id)), filAriane([["Vexi", "/vexi"], [`${M.marque} ${M.suite}`, adresse(M.id)]])]} />
      <div className="vx-seule"><Bande monde={M.id} titre="h1" /></div>
      <section className="vx-planche">
        <h2>{TITRES[M.id]}</h2>
        {groupes.map((g) => (
          <div key={g}>
            <h3>{g}</h3>
            <ul>
              {lieux.filter((l) => l.grp === g).sort((a, b) => (M.id === "france" ? a.id.localeCompare(b.id) : a.nom.localeCompare(b.nom, "fr"))).map((l) => (
                <li key={l.id}>
                  {M.id === "monde" ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={`/vexi/vignettes/${l.id.toLowerCase()}.webp`} alt={`Drapeau : ${l.nom}`} loading="lazy" />
                  ) : <i>{l.id}</i>}
                  <b>{l.nom}</b>
                  <span>{l.cap}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </main>
  );
}
