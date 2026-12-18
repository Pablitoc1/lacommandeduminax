import Link from "next/link";
import { Suspense } from "react";
import { monTampon } from "@/server/contrat/lecture";
import { moi } from "@/server/lecture/comptes";
import { LienEntree } from "@/components/comptes/LienEntree";
import { BoutonSon } from "@/components/son/BoutonSon";
import { Avatar } from "@/components/ui/Avatar";
import { BoutonApparence } from "./BoutonApparence";
import { LiensNavigation } from "./LiensNavigation";
import { LogoBande } from "./LogoBande";

/** Le haut du site : la tête qui tourne et le nom, le menu (sur ordinateur), le compte. Au téléphone, le menu est en bas. Visiteurs compris : les jeux sans compte sont dans Jeux. */
export function EnTete() {
  return (
    <header className="haut w-full">
      <Link href="/" className="logo">
        <LogoBande />
        <span>
          La Commande
          <br />
          du Minax
        </span>
      </Link>
      <Suspense fallback={<span className="tete grande" aria-hidden="true" />}>
        <Compte />
      </Suspense>
    </header>
  );
}

async function Compte() {
  const m = await moi();
  const tampon = m ? await monTampon(m.compteId) : false;
  if (!m) {
    return (
      <>
        <LiensNavigation />
        <BoutonApparence />
        <BoutonSon />
        <LienEntree vers="/connexion" className="bouton second">
          Connexion
        </LienEntree>
      </>
    );
  }
  return (
    <>
      <LiensNavigation />
      <BoutonSon />
      <Link href="/profil" className="rond" aria-label={`Mon profil (${m.nomAffiche})`}>
        <Avatar membre={m} grande tampon={tampon} />
      </Link>
    </>
  );
}
