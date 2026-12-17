import type { CandidatDTO, LigneClassementDTO, PalmaresDTO, ResultatQuestionDTO } from "@/lib/types";
import { nomCandidat } from "@/components/libelles";
import { parTheme, regrouperReponses, totauxUtiles, type ReponseRegroupee } from "@/components/palmares/resultats";

/** Une marche du podium : une place, et ceux qui la partagent (ex æquo). */
export type Marche = { rang: 1 | 2 | 3; lignes: LigneClassementDTO[] };

/** Une diapo de la cérémonie. Une catégorie tient sur une seule diapo, découverte en plusieurs étapes. */
export type Diapo =
  | { type: "couverture"; titre: string; sousTitre: string }
  | { type: "theme"; titre: string; numero: number; total: number }
  | { type: "categorie"; theme: string; titre: string; nommes: CandidatDTO[]; marches: Marche[] }
  | { type: "totaux"; theme: string; titre: string; lignes: { libelle: string; candidat?: CandidatDTO; nb: number }[]; reponses: number }
  | { type: "moyenne"; theme: string; titre: string; moyenne: number; reponses: number }
  | { type: "nuage"; theme: string; titre: string; mots: { texte: string; nb: number }[] }
  | { type: "reponses"; theme: string; titre: string; reponses: ReponseRegroupee[]; avecImages: boolean }
  | { type: "liste"; titre: string; lignes: string[] }
  | { type: "fin"; titre: string };

/**
 * Ce que montre une étape d'une diapo de catégorie.
 * `nommes` : le mur d'affiches. `podium` : les trois cloches ; `ouvertes` dit quelles places sont découvertes,
 * `decompte` que le gagnant arrive après un compte à rebours.
 */
export type Etape = { vue: "nommes" } | { vue: "podium"; ouvertes: number[]; decompte: boolean } | { vue: "simple" };

/** Un pas du diaporama : une diapo, à une de ses étapes. */
export type Pas = { diapo: number; etape: number };

/** Le déroulé : couverture, puis par thème ; chaque catégorie sur une diapo, avec son podium. */
export function construireDiapos(p: PalmaresDTO): Diapo[] {
  const diapos: Diapo[] = [{ type: "couverture", titre: `${p.edition.nom} ${p.edition.annee}`, sousTitre: "La cérémonie" }];
  const groupes = parTheme(p);
  groupes.forEach((g, i) => {
    diapos.push({ type: "theme", titre: g.theme, numero: i + 1, total: groupes.length });
    for (const r of g.resultats) diapos.push(...diaposResultat(r));
  });
  if (p.predictionsPrecedentes?.length) {
    diapos.push({ type: "liste", titre: "Les prédictions de l'an dernier", lignes: p.predictionsPrecedentes });
  }
  diapos.push({ type: "fin", titre: `Fin de ${p.edition.nom} ${p.edition.annee}` });
  return diapos;
}

function diaposResultat(r: ResultatQuestionDTO): Diapo[] {
  const { titre, theme } = r.question;
  if (r.classement?.length) {
    // Les nommés dans l'ordre alphabétique : l'ordre ne trahit pas le gagnant.
    const nommes = r.classement.map((l) => l.candidat).sort((a, b) => nomCandidat(a).localeCompare(nomCandidat(b), "fr"));
    const marches = ([1, 2, 3] as const)
      .map((rang) => ({ rang, lignes: r.classement!.filter((l) => l.rang === rang) }))
      .filter((m) => m.lignes.length > 0);
    return [{ type: "categorie", theme, titre, nommes, marches }];
  }
  if (r.moyenne !== undefined) return [{ type: "moyenne", theme, titre, moyenne: r.moyenne, reponses: r.nbReponses }];
  if (r.totaux?.length && r.totaux.every((t) => t.nb === 0)) {
    return [{ type: "liste", titre, lignes: r.totaux.slice(0, 8).map((t) => t.libelle) }];
  }
  if (totauxUtiles(r)) return [{ type: "totaux", theme, titre, lignes: r.totaux!.slice(0, 6), reponses: r.nbReponses }];
  if (r.reponses?.length) {
    const reponses = regrouperReponses(r.reponses);
    // Des mots anonymes : un nuage, la taille dit combien de fois.
    if (reponses.every((x) => x.valeur.type === "mot" && x.membre === null)) {
      const mots = reponses.map((x) => ({ texte: x.valeur.type === "mot" ? x.valeur.texte : "", nb: x.nb }));
      return [{ type: "nuage", theme, titre, mots: mots.slice(0, 24) }];
    }
    const avecImages = reponses.some((x) => x.valeur.type === "moment" && x.valeur.media?.pret);
    // Neuf réponses par diapo, six avec des photos ou des vidéos.
    const parDiapo = avecImages ? 6 : 9;
    const diapos: Diapo[] = [];
    for (let i = 0; i < reponses.length; i += parDiapo) {
      diapos.push({ type: "reponses", theme, titre, reponses: reponses.slice(i, i + parDiapo), avecImages });
    }
    return diapos;
  }
  return [];
}

/** Les étapes d'une diapo. Une catégorie : les nommés, les cloches fermées, puis les places du 3e au 1er. */
export function etapesDe(d: Diapo): Etape[] {
  if (d.type !== "categorie") return [{ vue: "simple" }];
  const rangs = d.marches.map((m) => m.rang);
  const etapes: Etape[] = [{ vue: "nommes" }, { vue: "podium", ouvertes: [], decompte: false }];
  const ouvertes: number[] = [];
  for (const r of rangs.filter((x) => x !== 1).sort((a, b) => b - a)) {
    ouvertes.push(r);
    etapes.push({ vue: "podium", ouvertes: [...ouvertes], decompte: false });
  }
  if (rangs.includes(1)) etapes.push({ vue: "podium", ouvertes: [...ouvertes, 1], decompte: true });
  return etapes;
}

/** Tous les pas du diaporama, dans l'ordre. */
export function construirePas(diapos: Diapo[]): Pas[] {
  return diapos.flatMap((d, i) => etapesDe(d).map((_, etape) => ({ diapo: i, etape })));
}

/** Le libellé d'une place, pour l'écran et les lecteurs d'écran. */
export function nomPlace(rang: number, exAequo: boolean): string {
  const nom = rang === 1 ? "Premier" : rang === 2 ? "Deuxième" : "Troisième";
  return exAequo ? `${nom}s ex æquo` : nom;
}
