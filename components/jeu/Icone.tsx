import type { ModeId } from "@/lib/jeu/types";

/** Une icône par mode, au trait, toutes dessinées sur la même grille de 24. */
const TRAITS: Record<ModeId | "ami" | "salon", string> = {
  defi: "M4 6h16v14H4zM4 10.5h16M8 3.5V7M16 3.5V7M9 15.2l2.1 2.1 4-4",
  classique: "M5 21V3.5M5 4.5h13.5l-2.6 4 2.6 4H5",
  chrono: "M12 21a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15zM12 9.5v4.2l2.6 1.6M9.5 3h5M12 3v3",
  miroir: "M12 3v18M9 7H3.5v10H9M15 7h5.5v10H15M15 10.5h5.5M9 10.5H3.5",
  zoom: "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.3 15.3 20.5 20.5M10.5 7.8v5.4M7.8 10.5h5.4",
  carte: "M3.5 6.5 9 4l6 2.5L20.5 4v13.5L15 20l-6-2.5L3.5 20zM9 4v13.5M15 6.5V20",
  chef: "M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11zM12 7.2l.9 1.9 2.1.3-1.5 1.5.35 2.1L12 12l-1.85 1 .35-2.1L9 9.4l2.1-.3z",
  culture: "M9.5 18h5M10.3 21h3.4M12 3a6.3 6.3 0 0 0-3.7 11.4c.7.5 1.2 1.2 1.2 2h5c0-.8.5-1.5 1.2-2A6.3 6.3 0 0 0 12 3z",
  tous: "M4 4h4.5v4.5H4zM4 11.8h4.5v4.5H4zM11.8 4h4.5v4.5h-4.5zM11.5 15.5l2.8 2.8 5.7-6",
  ami: "M9 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.8 20c.3-3.6 2.8-5.6 6.2-5.6s5.9 2 6.2 5.6M16 5a3.2 3.2 0 0 1 0 6.2M17.8 14.8c2 .7 3.2 2.5 3.4 5.2",
  salon: "M13 4h6.5v16H13M4 12h10.5M10.8 8.2 14.6 12l-3.8 3.8",
};

export function Icone({ nom }: { nom: ModeId | "ami" | "salon" }) {
  return <svg className="vx-icone" viewBox="0 0 24 24" aria-hidden><path d={TRAITS[nom]} /></svg>;
}
