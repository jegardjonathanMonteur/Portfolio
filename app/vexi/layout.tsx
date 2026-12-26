import { Barre, Pied } from "@/components/jeu/Cadre";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import "./jeu.css";

/** Les polices des applis : Outfit partout, Overpass (celle des autoroutes américaines) pour Vexi USA */
const outfit = localFont({
  src: [
    { path: "../../fonts/outfit/Outfit_500Medium.ttf", weight: "500" },
    { path: "../../fonts/outfit/Outfit_700Bold.ttf", weight: "700" },
    { path: "../../fonts/outfit/Outfit_800ExtraBold.ttf", weight: "800" },
  ],
  variable: "--vx-outfit",
  display: "swap",
});
const overpass = localFont({ src: "../../fonts/outfit/Overpass_900Black.ttf", weight: "900", variable: "--vx-overpass", display: "swap", preload: false });

export default function CadreVexi({ children }: { children: ReactNode }) {
  return (
    <div className={`vx ${outfit.variable} ${overpass.variable}`}>
      <Barre />
      {children}
      <Pied />
    </div>
  );
}
