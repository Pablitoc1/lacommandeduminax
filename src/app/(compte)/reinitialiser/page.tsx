import type { Metadata } from "next";
import { FormulaireReinitialisation } from "@/components/comptes/FormulaireReinitialisation";

export const metadata: Metadata = { title: "Nouveau mot de passe", referrer: "no-referrer" };

export default function PageReinitialiser() {
  return (
    <>
      <h1 className="titre">Nouveau mot de passe</h1>
      <FormulaireReinitialisation />
    </>
  );
}
