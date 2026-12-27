import { adresse, MONDES, ORDRE } from "@/lib/jeu/mondes";
import type { MondeId } from "@/lib/jeu/types";
import Image from "next/image";
import Link from "next/link";
import { MonScore } from "./Etats";
import { Icone } from "./Icone";

const LOGOS: Record<MondeId, string> = { monde: "/logos/vexi.png", france: "/logos/vexi-france.png", usa: "/logos/vexi-usa.png" };
const SALONS = !!process.env.NEXT_PUBLIC_SALONS;

/** Accueil d'un jeu : son nom en grand, deux boutons, les trois jeux, puis la grille des modes. */
export function Accueil({ monde }: { monde: MondeId }) {
  const M = MONDES[monde];
  return (
    <div className="vx-salle">
      <section className="vx-hero">
        <Image src={LOGOS[monde]} alt="" width={92} height={92} priority />
        <h1 className="vx-titre">{M.marque} <span>{M.suite}</span></h1>
        <p>{M.accroche.split(/(?<=\.) /).map((t) => <span key={t}>{t}</span>)}</p>
        <div className="vx-hero-boutons">
          <Link prefetch={false} href={adresse(monde, "defi")} className="vx-bouton">Défi du jour <MonScore monde={monde} mode="defi" /></Link>
          <Link prefetch={false} href="/vexi/en-ligne" className="vx-bouton clair">Défier un ami</Link>
        </div>
        <small>Sans pub, sans compte. Tes records restent sur ton appareil.</small>
      </section>

      <nav className="vx-choix" aria-label="Les trois jeux">
        {ORDRE.map((m) => (
          <Link key={m} prefetch={false} scroll={false} href={adresse(m)} data-jeu={m} aria-current={m === monde ? "true" : undefined}>
            <Image src={LOGOS[m]} alt="" width={40} height={40} />
            <b>{MONDES[m].nb}</b>
            <span>{MONDES[m].unites}</span>
            <i>{MONDES[m].marque} {MONDES[m].suite}</i>
          </Link>
        ))}
      </nav>

      <section>
        <h2 className="vx-rang">Choisis ton mode</h2>
        <ul className="vx-grille">
          {M.modes.map((m) => (
            <li key={m.id}>
              <Link prefetch={false} href={adresse(monde, m.id)} className={m.id === "defi" ? "vx-mode vedette" : "vx-mode"}>
                <Icone nom={m.id} />
                <h3>{m.nom}</h3>
                <p>{m.ligne}</p>
                <MonScore monde={monde} mode={m.id} />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="vx-rang">À plusieurs</h2>
        <ul className="vx-grille deux">
          <li>
            <Link prefetch={false} href="/vexi/en-ligne" className="vx-mode">
              <Icone nom="ami" />
              <h3>Défier un ami</h3>
              <p>Joue une partie, envoie le lien. Il aura les mêmes questions que toi, et ton score à battre.</p>
            </Link>
          </li>
          <li>
            {SALONS ? (
              <Link prefetch={false} href="/vexi/en-ligne" className="vx-mode">
                <Icone nom="salon" />
                <h3>Salon en direct</h3>
                <p>Jusqu’à 8 joueurs, les mêmes questions au même moment.</p>
              </Link>
            ) : (
              <div className="vx-mode attente">
                <Icone nom="salon" />
                <h3>Salon en direct</h3>
                <p>Jusqu’à 8 joueurs, les mêmes questions au même moment.</p>
                <em>Bientôt</em>
              </div>
            )}
          </li>
        </ul>
      </section>

      <section>
        <h2 className="vx-rang">Dans l’appli {M.marque} {M.suite}</h2>
        <div className="vx-appli">
          <div>
            <p>Elle a tout ça en plus, des cartes à collectionner et des thèmes :</p>
            <ul>{M.enPlus.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
          <p className="vx-appli-liens">
            <a href={M.play} target="_blank" rel="noopener noreferrer" className="vx-bouton">Google Play</a>
            {M.appStore ? <a href={M.appStore} target="_blank" rel="noopener noreferrer" className="vx-bouton clair">App Store</a> : <span>iPhone : bientôt</span>}
          </p>
        </div>
      </section>
    </div>
  );
}
