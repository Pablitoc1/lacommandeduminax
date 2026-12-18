import type { CandidatDTO, CarteDTO, DetailCarte, HerosCarte, LigneCarte, LigneTicket, OeuvreCarte, PaquetDTO, PalmaresDTO, ResultatQuestionDTO } from "../types";
import { LIBELLES, THEMES, carte, carton, enBref, marqueDuRang, nb, nomDe, oeuvreCarte, sousTitreDe, themeDuCode, type IdTheme } from "./commun";

/**
 * Le paquet de tout le monde (maquette validée le 18/12) : le palmarès d'une édition publiée, archive comprise.
 * Avec un classement, la carte montre le gagnant ; sans classement (l'archive 2025), toutes les propositions en éventail.
 * Le ticket reprend tout, ligne par ligne. Fonction pure, partagée par l'écran, les images et l'export.
 */

/** Les titres des questions parlent à chacun (« Ta découverte ») : ici, c'est tout le monde qui répond. */
const pourTous = (titre: string) => titre.replace(/^Ta /, "La ").replace(/^Ton /, "Le ").replace(/^Tes /, "Les ").replace(/\s*\?$/, "");
const libelle = (r: ResultatQuestionDTO) => pourTous(r.question.titre) || LIBELLES[r.question.code];
const estOeuvre = (r: ResultatQuestionDTO) => r.question.type === "categorie" || r.question.type === "oeuvre" || r.question.type === "membre";

/** Un classement réel (votes comptés) ? L'archive 2025 n'a que la liste des propositions, sans ordre ni chiffres. */
const estClasse = (r: ResultatQuestionDTO) => Boolean(r.classement?.length) || (r.totaux ?? []).some((t) => t.nb > 0);

/** Les résultats d'une question, du premier au dernier, avec leur rang quand il y en a un. */
function rangees(r: ResultatQuestionDTO): { candidat: CandidatDTO; rang: number | null; nb: number | null }[] {
  if (r.classement?.length) return [...r.classement].sort((a, b) => a.rang - b.rang).map((l) => ({ candidat: l.candidat, rang: l.rang, nb: l.points }));
  const classe = estClasse(r);
  const totaux = [...(r.totaux ?? [])];
  if (classe) totaux.sort((a, b) => b.nb - a.nb);
  return totaux.map((t, i) => ({ candidat: t.candidat ?? carton(t.libelle), rang: classe ? i + 1 : null, nb: classe ? t.nb : null }));
}

const oeuvresDe = (r: ResultatQuestionDTO): OeuvreCarte[] => rangees(r).map((x) => oeuvreCarte(x.candidat, marqueDuRang(x.rang)));

/** Les réponses écrites (mots, prédictions) ou les options choisies, en texte. */
function textes(r: ResultatQuestionDTO | undefined): string[] {
  if (!r) return [];
  if (r.reponses?.length) return r.reponses.flatMap((x) => (x.valeur.type === "mot" ? [x.valeur.texte] : x.valeur.type === "moment" && x.valeur.texte ? [x.valeur.texte] : []));
  return rangees(r).map((x) => (estClasse(r) && x.nb !== null && !estOeuvre(r) ? `${nomDe(x.candidat)} · ${x.nb}` : nomDe(x.candidat)));
}

function ligne(r: ResultatQuestionDTO): LigneCarte | null {
  const liste = rangees(r);
  if (!liste.length && !r.reponses?.length) return null;
  if (estOeuvre(r)) {
    const noms = liste.map((x) => nomDe(x.candidat));
    return { libelle: libelle(r), oeuvre: oeuvreCarte(liste[0].candidat), texte: estClasse(r) || noms.length < 2 ? null : enBref(noms), marque: null, secret: false };
  }
  const t = estClasse(r) ? liste.map((x) => nomDe(x.candidat)) : textes(r);
  return t.length ? { libelle: libelle(r), oeuvre: null, texte: estClasse(r) ? t[0] : enBref(t), marque: null, secret: false } : null;
}

function detail(r: ResultatQuestionDTO): DetailCarte {
  if (estOeuvre(r)) {
    const o = oeuvresDe(r);
    return { libelle: `${libelle(r)} · ${o.length}`, secret: false, oeuvres: o, puces: [], texte: null };
  }
  if (r.question.type === "note") return { libelle: libelle(r), secret: false, oeuvres: [], puces: [], texte: r.moyenne ? `${r.moyenne.toLocaleString("fr-FR")} sur 10` : (textes(r)[0] ?? null) };
  return { libelle: libelle(r), secret: false, oeuvres: [], puces: textes(r), texte: null };
}

function lignesTicket(r: ResultatQuestionDTO): LigneTicket[] {
  if (r.question.type === "note") {
    const v = r.moyenne ? `${r.moyenne.toLocaleString("fr-FR")}/10` : textes(r)[0];
    return v ? [{ libelle: libelle(r), valeur: v, sous: null, marque: null, secret: false }] : [];
  }
  if (estOeuvre(r)) return rangees(r).map((x, i) => ({ libelle: i ? "" : libelle(r), valeur: nomDe(x.candidat), sous: sousTitreDe(x.candidat), marque: marqueDuRang(x.rang), secret: false }));
  return textes(r).map((t, i) => ({ libelle: i ? "" : libelle(r), valeur: t, sous: null, marque: null, secret: false }));
}

function carteTheme(t: (typeof THEMES)[number], resultats: ResultatQuestionDTO[]): CarteDTO | null {
  const utiles = resultats.filter((r) => rangees(r).length || r.reponses?.length);
  if (!utiles.length) return null;
  const phare = utiles.find((r) => estOeuvre(r) && rangees(r).length);
  let heros: HerosCarte | null = null;
  if (phare) {
    const o = oeuvresDe(phare);
    if (estClasse(phare)) {
      const devant = o.slice(1, 3).map((x) => nomDe(x.candidat));
      heros = { type: "oeuvre", libelle: libelle(phare), oeuvre: o[0], sous: devant.length ? `Devant ${devant.join(" et ")}` : null };
    } else heros = o.length > 1 ? { type: "eventail", libelle: libelle(phare), oeuvres: o } : { type: "oeuvre", libelle: libelle(phare), oeuvre: o[0], sous: null };
  }
  const lignes = utiles
    .filter((r) => r !== phare)
    .map(ligne)
    .filter((l): l is LigneCarte => l !== null)
    .slice(0, 3);
  return carte({ id: t.id, nom: t.nom, titre: t.tous, couleur: t.couleur, heros, lignes, details: utiles.map(detail) });
}

export function paquetTous(p: PalmaresDTO): PaquetDTO {
  const e = p.edition;
  const parTheme = new Map<IdTheme | null, ResultatQuestionDTO[]>();
  for (const r of p.resultats) {
    const t = themeDuCode(r.question.code);
    parTheme.set(t, [...(parTheme.get(t) ?? []), r]);
  }
  const par = (code: string) => p.resultats.find((r) => r.question.code === code);
  const noteR = par("note");
  const note = noteR?.moyenne ? noteR.moyenne.toLocaleString("fr-FR") : (noteR?.totaux?.[0]?.libelle.match(/^[\d,.]+/)?.[0] ?? null);
  const mots = textes(par("mot"));
  const classe = p.resultats.some(estClasse);

  const cartes: CarteDTO[] = [];
  const deLAnnee = (parTheme.get(null) ?? []).filter((r) => r !== noteR && r.question.code !== "mot");
  if (note || mots.length)
    cartes.push(
      carte({
        id: "annee",
        nom: "L'année",
        titre: "Notre année",
        couleur: "jaune",
        heros: note ? { type: "chiffre", libelle: `Tout le monde a noté ${e.annee}`, chiffre: note, sur: "/10", sous: null } : null,
        mots: mots.length ? { libelle: `Vos mots de l'année · ${mots.length}`, mots } : null,
        lignes: deLAnnee
          .map(ligne)
          .filter((l): l is LigneCarte => l !== null)
          .slice(0, 2),
        details: (parTheme.get(null) ?? []).map(detail),
      }),
    );

  const themes: CarteDTO[] = [];
  for (const t of THEMES) {
    const c = carteTheme(t, parTheme.get(t.id) ?? []);
    if (c) themes.push(c);
  }
  cartes.push(...themes);

  const propositions = p.resultats.filter(estOeuvre).reduce((n, r) => n + rangees(r).length, 0);
  const questions = p.resultats.filter((r) => rangees(r).length || r.reponses?.length).length;
  const categories = p.resultats.filter((r) => r.question.type === "categorie" && r.classement?.length).length;
  const phare = (c: CarteDTO) => (c.heros?.type === "oeuvre" ? c.heros.oeuvre : c.heros?.type === "eventail" ? c.heros.oeuvres[0] : null);
  cartes.push(
    carte({
      id: "global",
      nom: "Le récap",
      titre: "Notre récap",
      couleur: "jaune",
      resume: {
        note,
        sur: "/10",
        mot: mots[0] ? { libelle: mots.length > 1 ? "Le premier mot" : "Le mot", texte: mots[0], secret: false } : null,
        tuiles: themes.filter((c) => THEMES.slice(0, 6).some((t) => t.id === c.id) && phare(c)).map((c) => ({ nom: c.nom, oeuvre: phare(c)! })),
        chiffres: classe ? [nb(categories, "catégorie", "catégories"), nb(propositions, "nommé", "nommés")] : [nb(propositions, "proposition", "propositions"), nb(questions, "question", "questions")],
      },
    }),
  );

  const sections = [
    { nom: "L'année", lignes: (parTheme.get(null) ?? []).flatMap(lignesTicket) },
    ...THEMES.map((t) => ({ nom: t.tous, lignes: (parTheme.get(t.id) ?? []).flatMap(lignesTicket) })),
  ].filter((s) => s.lignes.length);

  return {
    editionId: e.id,
    nomEdition: e.nom,
    annee: e.annee,
    numero: e.numero,
    source: "tous",
    membre: null,
    sousTitre: "Le récap de tout le monde",
    cartes,
    ticket: {
      titre: "Notre récap",
      infos: [
        { libelle: "Pour", valeur: "Tout le monde" },
        { libelle: "Édition", valeur: `${e.nom} ${e.annee}` },
      ],
      sections,
      totaux: classe
        ? [
            { libelle: "Catégories", valeur: String(categories) },
            { libelle: "Nommés", valeur: String(propositions) },
          ]
        : [
            { libelle: "Propositions", valeur: String(propositions) },
            { libelle: "Questions", valeur: String(questions) },
          ],
      grand: note ? { libelle: "Note de l'année", valeur: `${note}/10` } : { libelle: "Propositions", valeur: String(propositions) },
    },
  };
}
