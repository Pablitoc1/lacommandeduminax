import type { Metadata } from "next";
import { EntreeEtage } from "@/components/etage/EntreeEtage";

export const metadata: Metadata = { title: "Dernier étage" };

/** L'accueil de Dernier étage : les règles en images, puis ouvrir une cabine et envoyer le lien. Avec ou sans compte. */
export default function PageEtage() {
  return <EntreeEtage />;
}
