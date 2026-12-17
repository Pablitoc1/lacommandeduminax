import type { CandidatDTO, PalmaresDTO, ResultatQuestionDTO } from "@/lib/types";
import { LIBELLES, THEMES, type Chapitre, type Couleur, type Ecran, type LigneCarte, type Recit } from "./chapitres";
import { nomDe } from "./contenu";

/**
 * La story de la bande (maquette v2, onglet « La bande 2025 ») : le palmarès d'une édition publiée, archive comprise,
 * un chapitre par thème avec ses gagnants et leurs affiches quand le catalogue les a, une carte par thème.
 * Données pures, partagées par la story et les images.
 */

/** Un résultat sans œuvre (texte de l'archive) s'affiche sur un carton à son titre. */
function carton(libelle: string): CandidatDTO {
  const cle = `texte:${libelle}`;
  return { genre: "oeuvre", cle, oeuvre: { cle, type: "libre", titre: libelle, sousTitre: null, annee: null, affiche: null, aUnExtrait: false, url: null } };
}

/** Les résultats d'une question, du premier au dernier : œuvres (ou cartons) et options. */
function classes(r: ResultatQuestionDTO | undefined): CandidatDTO[] {
  if (!r) return [];
  if (r.classement?.length) return [...r.classement].sort((a, b) => a.rang - b.rang).map((l) => l.candidat);
  return (r.totaux ?? []).map((t) => t.candidat ?? carton(t.libelle));
}

/** Les titres des questions parlent à chacun (« Ta découverte ») : ici, c'est la bande qui répond. */
const pourLaBande = (titre: string) => titre.replace(/^Ta /, "La ").replace(/^Ton /, "Le ").replace(/^Tes /, "Les ");

const devant = (liste: CandidatDTO[]) => (liste.length > 1 ? `Devant ${liste.slice(1, 3).map((c) => nomDe(c)).join(" et ")}.` : undefined);
const forme = (code: string) => (/artiste/.test(code) ? "cercle" : /son|album|brainrot/.test(code) ? "carre" : "portrait");

/** Un classement réel (votes comptés) ? L'archive 2025 n'a que la liste des propositions, sans ordre ni chiffres. */
const classe = (r: ResultatQuestionDTO) => Boolean(r.classement?.length) || (r.totaux ?? []).some((t) => t.nb > 0);

function ecransQuestion(r: ResultatQuestionDTO, premier: boolean): Ecran | null {
  const q = { ...r.question, titre: pourLaBande(r.question.titre) };
  const rangs = classe(r);
  if (q.type === "categorie" || q.type === "oeuvre") {
    const liste = classes(r);
    if (!liste.length) return null;
    const f = forme(q.code);
    const titre = nomDe(liste[0]) ?? "";
    if (!rangs) return liste.length > 1 ? { m: "mur", etiq: q.titre, items: liste, forme: f, titre: `${liste.length} propositions` } : { m: "heros", etiq: q.titre, c: liste[0], forme: f, titre };
    if (premier && liste.length >= 3) return { m: "trio", etiq: q.titre, items: liste.slice(0, 3), forme: f, titre, sous: liste.length > 3 ? `Puis ${liste.slice(3, 5).map((c) => nomDe(c)).join(", ")}.` : undefined };
    return { m: "heros", etiq: q.titre, c: liste[0], forme: f, titre, sous: devant(liste) };
  }
  if ((q.type === "choix" || q.type === "choix_multiple") && r.totaux?.length) {
    const totaux = [...r.totaux];
    if (rangs) {
      totaux.sort((a, b) => b.nb - a.nb);
      const max = Math.max(...totaux.map((t) => t.nb), 1);
      return { m: "barres", etiq: q.titre, items: totaux.slice(0, 4).map((t, i) => ({ lib: t.libelle, pct: Math.round((t.nb / max) * 100), nb: t.nb, moi: i === 0 })), titre: `${totaux[0].libelle}.`, legende: ["en tête", "réponses de la bande"] };
    }
    return totaux.length > 1
      ? { m: "mur", etiq: q.titre, items: totaux.map((t) => carton(t.libelle)), forme: "carre", titre: `${totaux.length} réponses` }
      : { m: "mot", etiq: q.titre, mot: totaux[0].libelle };
  }
  return null;
}

function texteDe(r: ResultatQuestionDTO | undefined): string[] {
  if (!r) return [];
  if (r.reponses?.length) return r.reponses.flatMap((x) => (x.valeur.type === "mot" ? [x.valeur.texte] : []));
  return (r.totaux ?? []).map((t) => t.libelle);
}

export function recitBande(p: PalmaresDTO): Recit {
  const e = p.edition;
  const archive = !p.resultats.some(classe);
  const parCode = new Map(p.resultats.map((r) => [r.question.code, r]));
  const chapitres: Chapitre[] = [];
  const ajouter = (id: string, nom: string, court: string, couleur: Couleur, ecrans: (Ecran | null)[], extra: Partial<Chapitre> = {}) => {
    const garde = ecrans.filter((x): x is Ecran => x !== null);
    if (garde.length) chapitres.push({ id, nom, court, couleur, ecrans: garde, carte: null, titreCarte: null, musique: [], ...extra });
  };

  // L'année : la note moyenne et le mot qui revient.
  const noteR = parCode.get("note");
  const note = noteR?.moyenne !== undefined && noteR.moyenne > 0 ? noteR.moyenne.toLocaleString("fr-FR") : (noteR?.totaux?.[0]?.libelle.match(/^[\d,.]+/)?.[0] ?? null);
  const mots = texteDe(parCode.get("mot"));
  ajouter("annee", "L'année de la bande", "L'année", "jaune", [
    note ? { m: "chiffre", etiq: `La bande a noté ${e.annee}`, n: note, sur: "/10", titre: Number(note.replace(",", ".")) >= 7 ? "Une belle année." : "Une année correcte." } : null,
    archive && mots.length > 1
      ? { m: "mur", etiq: "Vos mots de l'année", items: mots.map(carton), forme: "carre", titre: `${mots.length} mots` }
      : mots.length
        ? { m: "mot", etiq: "Le mot qui revient", mot: mots[0], sous: mots.length > 1 ? `Puis ${mots.slice(1, 4).join(", ")}.` : undefined }
        : null,
  ]);

  for (const t of THEMES) {
    const resultats = p.resultats.filter((r) => r.question.theme === t.theme);
    const ecrans: Ecran[] = [];
    for (const r of resultats) {
      const ec = ecransQuestion(r, ecrans.length === 0);
      // Classé : les 3 moments forts du thème. Sans classement : toutes les questions, avec toutes leurs propositions.
      if (ec && (ecrans.length < 3 || !classe(r))) ecrans.push(ec);
    }
    if (!ecrans.length) continue;
    const carte: LigneCarte[] = resultats.flatMap((r) => {
      const c = classes(r)[0];
      return c && (r.question.type === "categorie" || r.question.type === "oeuvre") ? [{ lib: LIBELLES[r.question.code] ?? pourLaBande(r.question.titre), c }] : [];
    });
    const musique = t.id === "musique" ? resultats.flatMap((r) => classes(r).slice(0, 2)) : [];
    ajouter(t.id, t.theme, t.court, t.couleur, ecrans, carte.length ? { carte: carte.slice(0, 5), titreCarte: `${t.theme} ${e.annee}`, musique } : { musique });
  }

  const top = p.resultats.filter((r) => r.question.code.startsWith("b-"));
  ajouter(
    "top",
    `Top ${e.annee}`,
    "Top",
    "jaune",
    top.map((r) => ecransQuestion(r, false)),
  );

  const codesParis = ["p-film", "p-jeu", "p-serie", "p-album", "p-flop"];
  const paris = codesParis.flatMap((c) => (archive ? classes(parCode.get(c)) : (classes(parCode.get(c))[0] ?? [])));
  const predictions = texteDe(parCode.get("pred"));
  ajouter("paris", `Les paris pour ${e.annee + 1}`, String(e.annee + 1), "creme", [
    archive && paris.length >= 2
      ? { m: "mur", etiq: "Les sorties attendues", items: paris, forme: "portrait", titre: `${paris.length} paris` }
      : paris.length >= 2
        ? { m: "trio", etiq: "Les sorties attendues", items: paris.slice(0, 3), forme: "portrait", titre: nomDe(paris[0]) ?? "" }
        : null,
    archive && predictions.length > 1
      ? { m: "mur", etiq: "Vos prédictions", items: predictions.map(carton), forme: "carre", titre: "Rendez-vous l'an prochain." }
      : predictions.length
        ? { m: "mot", etiq: "La prédiction de la bande", mot: `« ${predictions[0]} »`, sous: "Rendez-vous l'an prochain." }
        : null,
  ]);

  const sons = ["m-son", "m-decouverte", "m-artiste"].flatMap((c) => classes(parCode.get(c)).slice(0, 3));
  return {
    editionId: e.id,
    annee: e.annee,
    nomEdition: e.nom,
    titre: `${e.nom} ${e.annee}`,
    auteur: "La bande",
    membre: null,
    couverture: {
      surtitre: `${e.nom} · ${e.numero === 1 ? "1re" : `${e.numero}e`} édition`,
      titre: `La bande\nen ${e.annee}.`,
      accroche: archive ? "Toutes vos propositions, thème par thème" : "Les gagnants, thème par thème",
      lancer: `Revoir ${e.annee}`,
    },
    chapitres,
    annuel: { chiffre: note ? `${note}/10` : null, mot: mots[0] ?? null, ligne: null },
    sons,
    images: "palmares",
  };
}
