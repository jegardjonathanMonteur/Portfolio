import { EnLigne } from "@/components/jeu/EnLigne";
import { fichePage } from "@/lib/jeu/seo";

export const metadata = fichePage(
  "Quiz géographie à plusieurs : défie tes amis sur Vexi",
  "Défie tes amis sur les drapeaux, les départements ou les États américains. Mêmes questions pour tous, gratuit, sans inscription et sans pub.",
  "/vexi/en-ligne",
);

export default function PageEnLigne() {
  return (
    <main data-monde="neutre">
      <div className="vx-ecran"><EnLigne /></div>
    </main>
  );
}
