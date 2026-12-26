import { Bande } from "@/components/jeu/Bande";
import { DonneesStructurees } from "@/components/jeu/Cadre";
import { Merci } from "@/components/jeu/Etats";
import { RedirectionAnciensLiens } from "@/components/RedirectionAnciensLiens";
import { MONDES, ORDRE } from "@/lib/jeu/mondes";
import { donneesJeu, fichePage } from "@/lib/jeu/seo";
import Link from "next/link";

const TITRE = "Vexi : quiz géographie gratuit, drapeaux, départements et États";
const DESCRIPTION =
  "Vexi World, Vexi France et Vexi USA : trois quiz de géographie gratuits à jouer dans le navigateur. Drapeaux du monde, départements français, États américains. Sans pub, sans inscription.";
export const metadata = fichePage(TITRE, DESCRIPTION, "/vexi");

/** Accueil : un drapeau à trois bandes, une par jeu. */
export default function PageVexi() {
  return (
    <main>
      <RedirectionAnciensLiens />
      <DonneesStructurees donnees={[donneesJeu("Vexi", DESCRIPTION, "/vexi")]} />
      <Merci />
      <h1 className="vx-devise">Drapeaux, cartes, capitales. <span>Choisis ta bande et joue.</span></h1>
      <div className="vx-tricolore">
        {ORDRE.map((m) => <Bande key={m} monde={m} />)}
      </div>
      <section className="vx-bas">
        <div>
          <h2>À plusieurs</h2>
          <p>Mêmes questions pour tout le monde, et on compare les scores.</p>
          <Link prefetch={false} href="/vexi/en-ligne" className="vx-bouton">Défier un ami</Link>
        </div>
        <div>
          <h2>Dans la poche</h2>
          <p>Les applis ont plus de modes, des cartes à collectionner et des thèmes.</p>
          <ul className="vx-stores">
            {ORDRE.map((m) => (
              <li key={m}>
                <b>{MONDES[m].marque} {MONDES[m].suite}</b>
                <a href={MONDES[m].play} target="_blank" rel="noopener noreferrer">Android</a>
                {MONDES[m].appStore ? <a href={MONDES[m].appStore} target="_blank" rel="noopener noreferrer">iPhone</a> : <span>iPhone bientôt</span>}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
