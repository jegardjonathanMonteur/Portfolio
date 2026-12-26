import { adresse, MONDES, ORDRE } from "@/lib/jeu/mondes";
import { URL_SOUTIEN_SITE, VEXI_INSTAGRAM } from "@/lib/vexi";
import Image from "next/image";
import Link from "next/link";
import { OngletMonde } from "./OngletMonde";

/** Barre du haut de tout le jeu. Le portfolio reste à un clic, partout. */
export function Barre() {
  return (
    <header className="vx-barre">
      <Link prefetch={false} href="/vexi" className="vx-logo" aria-label="Vexi, accueil">
        <Image src="/logos/vexi.png" alt="" width={32} height={32} priority />
        <span>Vexi</span>
      </Link>
      <nav aria-label="Jeux">
        {ORDRE.map((m) => <OngletMonde key={m} href={adresse(m)}>{MONDES[m].nom}</OngletMonde>)}
        <OngletMonde href="/vexi/en-ligne" large>En ligne</OngletMonde>
      </nav>
      <Link prefetch={false} href="/portfolio" className="vx-portfolio">
        <span>Jonathan Jégard, monteur vidéo</span>
        <span>Portfolio</span>
      </Link>
    </header>
  );
}

export function Pied() {
  return (
    <footer className="vx-pied">
      <p className="vx-signature">
        Vexi est fait par une seule personne : Jonathan Jégard, monteur vidéo.
        <br />
        <Link prefetch={false} href="/portfolio">Voir mon portfolio</Link>
      </p>
      <ul>
        <li><Link prefetch={false} href="/vexi/en-ligne">Jouer à plusieurs</Link></li>
        <li><a href={URL_SOUTIEN_SITE} target="_blank" rel="noopener noreferrer">Soutenir Vexi</a></li>
        <li><a href={VEXI_INSTAGRAM} target="_blank" rel="noopener noreferrer">Instagram</a></li>
        <li><Link prefetch={false} href="/vexi/appli">Les applis</Link></li>
        <li><Link prefetch={false} href="/mentions-legales">Mentions légales</Link></li>
      </ul>
      <p className="vx-credits">
        Pas de pub, pas de compte. Drapeaux : Wikimedia Commons. Cartes : Natural Earth, IGN, US Census Bureau.
      </p>
    </footer>
  );
}

export function DonneesStructurees({ donnees }: { donnees: object[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(donnees).replace(/</g, "\\u003c") }} />;
}
