import silhouettes from "@/lib/jeu/fiches/silhouettes.json";
import { adresse, MONDES } from "@/lib/jeu/mondes";
import type { MondeId } from "@/lib/jeu/types";
import Link from "next/link";
import { MonScore } from "./Etats";

/** Un jeu = une bande du drapeau : son panneau, son Défi du jour, ses quatre modes. */
export function Bande({ monde, titre: Titre = "h2" }: { monde: MondeId; titre?: "h1" | "h2" }) {
  const M = MONDES[monde], s = silhouettes[monde];
  const [defi, ...modes] = M.modes;
  return (
    <section className="vx-bande" data-monde={monde}>
      <svg className="vx-ombre" viewBox={s.cadre.join(" ")} aria-hidden preserveAspectRatio="xMidYMid slice"><path d={s.d} /></svg>
      <div className="vx-dedans">
        <Titre className="vx-panneau"><Link prefetch={false} href={adresse(monde)}>{M.marque} <span>{M.suite}</span></Link></Titre>
        <p className="vx-accroche">{M.accroche}</p>
        <Link prefetch={false} href={adresse(monde, "defi")} className="vx-bouton vx-defi">
          {defi.nom}
          <MonScore monde={monde} mode="defi" />
        </Link>
        <ul>
          {modes.map((m) => (
            <li key={m.id}>
              <Link prefetch={false} href={adresse(monde, m.id)}>
                <b>{m.nom}</b>
                <MonScore monde={monde} mode={m.id} />
                <span>{m.ligne}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
