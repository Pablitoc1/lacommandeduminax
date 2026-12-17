import type { Metadata } from "next";
import { FormulaireConnexion } from "@/components/comptes/FormulaireConnexion";

export const metadata: Metadata = { title: "Connexion" };

export default function PageConnexion() {
  return (
    <>
      <h1 className="titre">La Commande du Minax</h1>
      <FormulaireConnexion />
    </>
  );
}
