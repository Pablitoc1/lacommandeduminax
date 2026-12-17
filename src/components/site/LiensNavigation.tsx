"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icone, type NomIcone } from "@/components/ui/Icone";

/** Le menu : en texte dans le haut sur ordinateur, en icônes en bas au téléphone (un seul des deux est affiché, même nom pour les lecteurs d’écran). */
export function LiensNavigation({ admin }: { admin: boolean }) {
  const chemin = usePathname();
  // La Tierlist a son propre style et son propre code : préchargés sur chaque page, ils dépasseraient le poids permis (docs/qualite/budgets.md).
  // Elle se charge donc au toucher (ou au survol sur ordinateur).
  const liens: { href: string; texte: string; icone: NomIcone; prechargement?: false }[] = [
    { href: "/", texte: "Accueil", icone: "maison" },
    { href: "/jungles", texte: "Awards", icone: "trophee" },
    { href: "/tierlist", texte: "Tierlist", icone: "liste", prechargement: false },
    { href: "/historique", texte: "Historique", icone: "horloge" },
    ...(admin ? [{ href: "/admin", texte: "Admin", icone: "reglages" as const }] : []),
  ];
  const actif = (href: string) => (href === "/" ? chemin === "/" : chemin.startsWith(href));
  return (
    <>
      <nav aria-label="Navigation principale" className="menu">
        {liens.map((l) => (
          <Link key={l.href} href={l.href} prefetch={l.prechargement} aria-current={actif(l.href) ? "page" : undefined}>
            {l.texte}
          </Link>
        ))}
      </nav>
      <nav aria-label="Navigation principale" className="barre onglets fixe">
        {liens.map((l) => (
          <Link key={l.href} href={l.href} prefetch={l.prechargement} aria-current={actif(l.href) ? "page" : undefined}>
            <Icone nom={l.icone} />
            {l.texte}
          </Link>
        ))}
      </nav>
    </>
  );
}
