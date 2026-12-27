import { DonneesStructurees } from "@/components/jeu/Cadre";
import { Citer } from "@/components/jeu/Citer";
import { Partie } from "@/components/jeu/Partie";
import { adresse, estMonde, MONDES, modeParSlug, ORDRE } from "@/lib/jeu/mondes";
import { donneesJeu, fichePage, filAriane } from "@/lib/jeu/seo";
import Link from "next/link";
import { notFound } from "next/navigation";

type Params = { params: { monde: string; mode: string } };

export const dynamicParams = false;
export const generateStaticParams = () => ORDRE.flatMap((m) => MONDES[m].modes.map((x) => ({ monde: m, mode: x.slug })));
export function generateMetadata({ params }: Params) {
  const f = estMonde(params.monde) ? modeParSlug(params.monde, params.mode) : undefined;
  return f && estMonde(params.monde) ? fichePage(f.titre, f.description, adresse(params.monde, f.id), `/vexi/partage/${params.monde}.png`) : {};
}

/** Le jeu occupe tout l'écran ; dessous, la règle et les autres modes. */
export default function PageMode({ params }: Params) {
  if (!estMonde(params.monde)) notFound();
  const M = MONDES[params.monde], f = modeParSlug(M.id, params.mode);
  if (!f) notFound();
  const chemin = adresse(M.id, f.id);
  return (
    <main data-monde={M.id}>
      <DonneesStructurees donnees={[donneesJeu(f.titre, f.description, chemin), filAriane([["Vexi", "/vexi"], [`${M.marque} ${M.suite}`, adresse(M.id)], [f.nom, chemin]])]} />
      <div className="vx-ecran">{f.id === "tous" ? <Citer key={chemin} monde={M.id} /> : <Partie key={chemin} monde={M.id} mode={f.id} />}</div>
      <section className="vx-notice">
        <h1>{f.titre.replace(" :", "\u00a0:")}</h1>
        {f.regles.map((r) => <p key={r}>{r}</p>)}
        <h2>Les autres jeux de {M.marque} {M.suite}</h2>
        <ul>
          {M.modes.filter((x) => x.id !== f.id).map((x) => <li key={x.id}><Link prefetch={false} href={adresse(M.id, x.id)}>{x.nom}</Link> {x.ligne}</li>)}
          <li><Link prefetch={false} href={adresse(M.id)}>Réviser</Link> La liste complète : {M.nb} {M.unites} et leur {M.chef.toLowerCase()}</li>
        </ul>
      </section>
    </main>
  );
}
