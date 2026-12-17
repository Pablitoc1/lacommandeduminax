"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icone, type NomIcone } from "@/components/ui/Icone";

/** Le menu : en texte dans le haut sur ordinateur, en icônes en bas au téléphone (un seul des deux est affiché, même nom pour les lecteurs d’écran). */
export function LiensNavigation({ admin }: { admin: boolean }) {
  const chemin = usePathname();
  // La Tierlist a son propre style et son propre code : préchargés sur chaque page, ils dépasseraient le poids permis (docs/qualite/budgets.md).
  // Elle se charge donc au toucher (ou au survol sur ordinateur). Même chose pour le contrat.
  // Les éditions passées sont rangées dans les Jungles (le PO, 17/12) : pas d'onglet à part, l'onglet Jungles reste allumé.
  const liens: { href: string; texte: string; icone: NomIcone; aussi?: string[]; prechargement?: false }[] = [
    { href: "/", texte: "Accueil", icone: "maison" },
    { href: "/jungles", texte: "Jungles", icone: "trophee", aussi: ["/historique", "/recap/bande"] },
    { href: "/tierlist", texte: "Tierlist", icone: "liste", prechargement: false },
    { href: "/contrat", texte: "Contrat", icone: "contrat", prechargement: false },
    ...(admin ? [{ href: "/admin", texte: "Admin", icone: "reglages" as const }] : []),
  ];
  const actif = (l: (typeof liens)[number]) => (l.href === "/" ? chemin === "/" : [l.href, ...(l.aussi ?? [])].some((h) => chemin.startsWith(h)));
  return (
    <>
      <nav aria-label="Navigation principale" className="menu">
        {liens.map((l) => (
          <Link key={l.href} href={l.href} prefetch={l.prechargement} aria-current={actif(l) ? "page" : undefined}>
            {l.texte}
          </Link>
        ))}
      </nav>
      <nav aria-label="Navigation principale" className="barre onglets fixe">
        {liens.map((l) => (
          <Link key={l.href} href={l.href} prefetch={l.prechargement} aria-current={actif(l) ? "page" : undefined}>
            <Icone nom={l.icone} />
            {l.texte}
          </Link>
        ))}
      </nav>
    </>
  );
}
