"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icone, type NomIcone } from "@/components/ui/Icone";

/**
 * Le menu, trois onglets pour tout le monde (le PO, 18/12, docs/design/navigation/README.md) : Accueil, The Jungles, Jeux.
 * En texte dans le haut sur ordinateur, en icônes en bas au téléphone (un seul des deux est affiché, même nom pour les lecteurs d’écran).
 * Un nouveau jeu ne change pas le menu : il a sa carte dans Jeux. L'administration est dans le profil.
 */
export function LiensNavigation() {
  const chemin = usePathname();
  // Les jeux (Tierlist, contrat, La balance) ont leur propre style et leur propre code : ils se chargent au toucher.
  const liens: { href: string; texte: string; icone: NomIcone; aussi?: string[] }[] = [
    { href: "/", texte: "Accueil", icone: "maison" },
    { href: "/jungles", texte: "The Jungles", icone: "trophee", aussi: ["/historique", "/recap/bande"] },
    { href: "/jeux", texte: "Jeux", icone: "manette", aussi: ["/tierlist", "/contrat", "/jouer"] },
  ];
  const actif = (l: (typeof liens)[number]) => (l.href === "/" ? chemin === "/" : [l.href, ...(l.aussi ?? [])].some((h) => chemin.startsWith(h)));
  return (
    <>
      <nav aria-label="Navigation principale" className="menu">
        {liens.map((l) => (
          <Link key={l.href} href={l.href} aria-current={actif(l) ? "page" : undefined}>
            {l.texte}
          </Link>
        ))}
      </nav>
      <nav aria-label="Navigation principale" className="barre onglets fixe">
        {liens.map((l) => (
          <Link key={l.href} href={l.href} aria-current={actif(l) ? "page" : undefined}>
            <Icone nom={l.icone} />
            {l.texte}
          </Link>
        ))}
      </nav>
    </>
  );
}
