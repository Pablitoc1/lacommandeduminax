import type { Metadata } from "next";
import { Entree } from "@/components/balance/Entree";

export const metadata: Metadata = { title: "La balance" };

/** Créer un salon de La balance, ou en rejoindre un avec son code. Sans compte aussi. */
export default function PageJouer() {
  return <Entree />;
}
