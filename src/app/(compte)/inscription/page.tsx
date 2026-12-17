import type { Metadata } from "next";
import { FormulaireInscription } from "@/components/comptes/FormulaireInscription";

export const metadata: Metadata = { title: "Créer un compte" };

export default function PageInscription() {
  return (
    <>
      <h1 className="titre">Créer un compte</h1>
      <FormulaireInscription />
    </>
  );
}
