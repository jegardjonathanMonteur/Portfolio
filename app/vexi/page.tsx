import { Accueil } from "@/components/jeu/Accueil";
import { DonneesStructurees } from "@/components/jeu/Cadre";
import { Merci } from "@/components/jeu/Etats";
import { RedirectionAnciensLiens } from "@/components/RedirectionAnciensLiens";
import { donneesJeu, fichePage } from "@/lib/jeu/seo";

const TITRE = "Vexi : quiz géographie gratuit, drapeaux, départements et États";
const DESCRIPTION =
  "Vexi World, Vexi France et Vexi USA : trois quiz de géographie gratuits à jouer dans le navigateur. Drapeaux du monde, départements français, États américains. Sans pub, sans inscription.";
export const metadata = fichePage(TITRE, DESCRIPTION, "/vexi");

/** Accueil du site : Vexi World ouvert, les deux autres jeux à un clic. */
export default function PageVexi() {
  return (
    <main data-monde="monde">
      <RedirectionAnciensLiens />
      <DonneesStructurees donnees={[donneesJeu("Vexi", DESCRIPTION, "/vexi")]} />
      <Merci />
      <Accueil monde="monde" />
    </main>
  );
}
