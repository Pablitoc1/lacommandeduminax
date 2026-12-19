import { dans, type WidgetContratDTO } from "@/lib/contrat";
import type { ResumeTierlistDTO } from "@/lib/tierlist";

/**
 * Les jeux du site, une carte chacun, au même format partout : sur l'accueil (le carrousel) et dans Jeux (la grille).
 * Le PO, 18/12 (docs/design/navigation/README.md). Un nouveau jeu = une entrée ici et son dessin dans CarteJeu.tsx :
 * ni l'accueil ni le menu ne changent.
 */
export type IdJeu = "contrat" | "balance" | "tierlist" | "file" | "nain" | "etage" | "course" | "lucarne";

export type CarteJeu = {
  id: IdJeu;
  nom: string;
  /** Une ligne, montrée sur la grande carte (écran Jeux). */
  accroche: string;
  /** Où mène la carte ; rien tant que le jeu n'existe pas encore. */
  href: string | null;
  /** Où on en est : ce qu'on peut faire, ou ce qui attend. */
  etat: string;
  /** Quelque chose attend d'être fait : la carte passe devant, avec un point jaune. */
  aToi: boolean;
};

const classements = (n: number) => (n === 1 ? "1 classement" : `${n} classements`);

/** Le contrat, selon ce qui presse : répondre, voter, sa mission et le temps qui reste, ou en écrire un. */
function etatContrat(d: WidgetContratDTO | null): Pick<CarteJeu, "etat" | "aToi"> {
  if (!d) return { etat: "Écrire un contrat", aToi: false };
  if (d.aReconnaitre) return { etat: "Un contrat sur toi", aToi: true };
  if (d.aTrancher) return { etat: "À toi de voter", aToi: true };
  const c = d.contrat;
  if (c?.etat === "propose") return { etat: "Un contrat t'attend", aToi: true };
  if (c?.etat === "en_cours") return { etat: c.echeance ? `Ta mission · ${dans(c.echeance)}` : "Ta mission", aToi: true };
  if (c?.etat === "preuve") return { etat: "Preuve envoyée", aToi: false };
  if (c?.etat === "vote") return { etat: "Au vote", aToi: false };
  if (d.eu) return { etat: `${d.eu.tueur?.nom ?? "Quelqu'un"} t'a eu`, aToi: false };
  return { etat: d.nbMissions > 0 ? "Demander un contrat" : "Écrire un contrat", aToi: false };
}

/**
 * Les cartes dans l'ordre où on les montre : ce qui t'attend d'abord, puis les autres jeux, puis ceux qui arrivent.
 * Le contrat est réservé aux membres : un visiteur ne le voit pas.
 */
export function cartesJeux({
  connecte,
  contrat,
  tierlists,
}: {
  connecte: boolean;
  contrat: WidgetContratDTO | null;
  tierlists: ResumeTierlistDTO[] | null;
}): CarteJeu[] {
  const membres = tierlists?.find((t) => t.famille === "Les membres") ?? null;
  const cartes: CarteJeu[] = [
    ...(connecte ? [{ id: "contrat", nom: "Le contrat", accroche: "Missions secrètes", href: "/contrat", ...etatContrat(contrat) } satisfies CarteJeu] : []),
    { id: "balance", nom: "La balance", accroche: "En direct, à distance", href: "/jouer", etat: "Créer un salon", aToi: false },
    {
      id: "tierlist",
      nom: "Tierlist",
      accroche: "Classe tout, de S à D",
      href: "/tierlist",
      etat: membres && membres.nbClassements > 0 ? classements(membres.nbClassements) : "Créer",
      aToi: false,
    },
    { id: "file", nom: "La file", accroche: "En équipe, en direct", href: "/jouer/file", etat: "Créer un salon", aToi: false },
    { id: "nain", nom: "Le nain et les 5 questions", accroche: "Quiz en duel, en direct", href: "/jouer/nain", etat: "Défier", aToi: false },
    { id: "etage", nom: "Dernier étage", accroche: "Quiz à paliers, ensemble", href: "/jouer/etage", etat: "Monter", aToi: false },
    { id: "course", nom: "La course du rat", accroche: "En solo, fuis le fisc", href: "/jeux/course-du-rat", etat: "Courir", aToi: false },
    { id: "lucarne", nom: "La lucarne", accroche: "Foot à grosses têtes", href: "/jeux/lucarne", etat: "Jouer", aToi: false },
  ];
  const rang = (c: CarteJeu) => (c.aToi ? 0 : c.href ? 1 : 2);
  return cartes.map((c, i) => ({ c, i })).sort((a, b) => rang(a.c) - rang(b.c) || a.i - b.i).map(({ c }) => c);
}
