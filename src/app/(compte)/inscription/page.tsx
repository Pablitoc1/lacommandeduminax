import type { Metadata } from "next";
import { FormulaireInscription } from "@/components/comptes/FormulaireInscription";

export const metadata: Metadata = { title: "Créer un compte" };

/** Le titre de la page (« Prends ta place », puis « Bienvenue ») est dans le formulaire : il change quand le compte est créé. */
export default function PageInscription() {
  return <FormulaireInscription />;
}
