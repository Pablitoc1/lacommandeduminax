import Link from "next/link";
import { LogoBande } from "@/components/site/LogoBande";

/** Connexion, inscription, nouveau mot de passe : l'écran du comptoir, sans le haut du site. */
export default function LayoutCompte({ children }: LayoutProps<"/">) {
  return (
    <main className="page etroit ecran-compte">
      <Link href="/" aria-label="Accueil" className="self-start">
        <LogoBande className="grand-logo" />
      </Link>
      {children}
    </main>
  );
}
