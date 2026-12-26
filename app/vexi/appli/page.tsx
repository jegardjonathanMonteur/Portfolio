import { VexiPage } from "@/components/vexi/VexiPage";
import { fichePage } from "@/lib/jeu/seo";

export const metadata = fichePage(
  "Vexi World sur iPhone et Android : l’appli de drapeaux",
  "Télécharge Vexi World, le jeu des 197 drapeaux et capitales du monde, sur iPhone, iPad et Android. Gratuit.",
  "/vexi/appli",
);

export default function PageAppli() {
  return <VexiPage />;
}
