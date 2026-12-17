"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { lienAvecSuite } from "./suite";

type Proprietes = { vers: "/connexion" | "/inscription"; className?: string; children: ReactNode };

/** Lien vers la connexion ou l'inscription qui ramène ensuite à la page où l'on était. */
export function LienEntree(p: Proprietes) {
  return (
    <Suspense fallback={<Link href={p.vers} className={p.className}>{p.children}</Link>}>
      <AvecSuite {...p} />
    </Suspense>
  );
}

function AvecSuite({ vers, className, children }: Proprietes) {
  const chemin = usePathname();
  const parametres = useSearchParams();
  // Entre la connexion et l'inscription, la page où revenir suit ; ailleurs, c'est la page actuelle.
  const surUnePageDeCompte = chemin === "/connexion" || chemin === "/inscription";
  const recherche = parametres.toString();
  const suite = surUnePageDeCompte ? (parametres.get("suite") ?? "/") : recherche ? `${chemin}?${recherche}` : chemin;
  return (
    <Link href={lienAvecSuite(vers, suite)} className={className}>
      {children}
    </Link>
  );
}
