import type { CarteDTO, DetailCarte, HerosCarte, LigneCarte, LigneTicket, PaquetDTO, RecapDTO, RecapReponseDTO } from "../types";
import { LIBELLES, THEMES, carte, estSecrete, marqueDuRang, nb, nomDe, oeuvreCarte, sousTitreDe, themeDuCode, type IdTheme } from "./commun";

/**
 * Mon paquet (maquette validée le 18/12, `docs/design/recap/v3/`) : une carte par thème, l'année, et la carte de l'année
 * avec son ticket. Avant la cérémonie, seulement mes choix et une carte « La suite » fermée ; après, les marques du
 * palmarès, combien d'autres ont proposé la même chose, et la carte « Toi et les autres », qui arrive face cachée.
 * Jamais un vote. Fonction pure : l'écran, les images et l'export s'en servent.
 */

const libelle = (rep: RecapReponseDTO) => LIBELLES[rep.question.code] ?? rep.question.titre;

/** Une réponse qui n'est pas une œuvre, en texte (null : rien à écrire). */
function texteDe(rep: RecapReponseDTO): string | null {
  const v = rep.valeur;
  if (!v) return null;
  switch (v.type) {
    case "note":
      return `${v.note}/10`;
    case "mot":
      return v.texte;
    case "choix":
      return v.option;
    case "choix_multiple":
      return v.options.join(", ");
    case "moment":
      return v.texte || (v.media ? "Une photo" : null);
    case "membre":
      return nomDe(rep.candidats[0]) || v.texte || null;
    default:
      return null;
  }
}

function oeuvres(rep: RecapReponseDTO, apres: boolean) {
  return rep.candidats.map((c, i) => oeuvreCarte(c, apres && i === 0 ? marqueDuRang(rep.palmares?.rang) : null, apres ? (rep.autres?.[i] ?? null) : null));
}

/** Après la cérémonie, mon choix d'une question à options est-il celui de tout le monde (le pire take élu, par exemple) ? */
function elu(rep: RecapReponseDTO, apres: boolean) {
  return apres && rep.valeur?.type === "choix" && rep.totaux?.[0]?.option === rep.valeur.option ? { texte: "Élu", or: true } : null;
}

function ligne(rep: RecapReponseDTO, apres: boolean): LigneCarte | null {
  const secret = estSecrete(rep.question.code);
  if (rep.candidats.length && rep.valeur?.type !== "membre") {
    const o = oeuvres(rep, apres)[0];
    return { libelle: libelle(rep), oeuvre: o, texte: null, marque: o.marque, secret };
  }
  const texte = texteDe(rep);
  return texte ? { libelle: libelle(rep), oeuvre: null, texte, marque: elu(rep, apres), secret } : null;
}

function detail(rep: RecapReponseDTO, apres: boolean): DetailCarte {
  const v = rep.valeur;
  const avecOeuvres = rep.candidats.length > 0 && v?.type !== "membre";
  return {
    libelle: rep.question.titre,
    secret: estSecrete(rep.question.code),
    oeuvres: avecOeuvres ? oeuvres(rep, apres) : [],
    puces: v?.type === "choix_multiple" ? v.options : [],
    texte: avecOeuvres || v?.type === "choix_multiple" ? null : texteDe(rep),
  };
}

function lignesTicket(rep: RecapReponseDTO, apres: boolean): LigneTicket[] {
  const secret = estSecrete(rep.question.code);
  if (rep.candidats.length && rep.valeur?.type !== "membre")
    return oeuvres(rep, apres).map((o, i) => ({ libelle: i ? "" : libelle(rep), valeur: nomDe(o.candidat), sous: sousTitreDe(o.candidat), marque: o.marque, secret }));
  const texte = texteDe(rep);
  return texte ? [{ libelle: libelle(rep), valeur: texte, sous: null, marque: elu(rep, apres), secret }] : [];
}

function carteTheme(t: (typeof THEMES)[number], reps: RecapReponseDTO[], apres: boolean): CarteDTO | null {
  if (!reps.length) return null;
  const phare = reps.find((r) => r.candidats.length && r.valeur?.type !== "membre");
  let heros: HerosCarte | null = null;
  if (phare) {
    const [o, ...suivants] = oeuvres(phare, apres);
    const sous =
      o.autres !== null
        ? o.autres
          ? `${nb(o.autres, "autre l'a", "autres l'ont")} aussi proposé`
          : "Personne d'autre ne l'a proposé"
        : suivants.length
          ? `Puis ${suivants.map((x) => nomDe(x.candidat)).join(", ")}`
          : sousTitreDe(o.candidat);
    heros = { type: "oeuvre", libelle: libelle(phare), oeuvre: o, sous };
  }
  const lignes = reps
    .filter((r) => r !== phare)
    .map((r) => ligne(r, apres))
    .filter((l): l is LigneCarte => l !== null)
    .slice(0, 3);
  return carte({ id: t.id, nom: t.nom, titre: t.moi, couleur: t.couleur, heros, lignes, details: reps.map((r) => detail(r, apres)) });
}

export function paquetPerso(r: RecapDTO): PaquetDTO {
  const apres = r.apres;
  const annee = r.edition.annee;
  const parTheme = new Map<IdTheme | null, RecapReponseDTO[]>();
  for (const rep of r.reponses) {
    const t = themeDuCode(rep.question.code);
    parTheme.set(t, [...(parTheme.get(t) ?? []), rep]);
  }
  const deLAnnee = parTheme.get(null) ?? [];
  const par = (code: string) => r.reponses.find((x) => x.question.code === code);
  const noteRep = par("note");
  const note = noteRep?.valeur?.type === "note" ? noteRep.valeur.note : null;
  const motRep = par("mot");
  const mot = motRep?.valeur?.type === "mot" ? motRep.valeur.texte : null;

  const cartes: CarteDTO[] = [];

  // L'année : la note en grand, puis le mot, le moment, le pire take.
  const autresAnnee = deLAnnee.filter((x) => x !== noteRep);
  if (deLAnnee.length)
    cartes.push(
      carte({
        id: "annee",
        nom: "L'année",
        titre: "Mon année",
        couleur: "jaune",
        heros:
          note !== null
            ? { type: "chiffre", libelle: `Ta note de ${annee}`, chiffre: String(note), sur: "/10", sous: apres && r.noteBande !== null ? `Tout le monde : ${r.noteBande.toLocaleString("fr-FR")} en moyenne` : null }
            : null,
        lignes: autresAnnee
          .map((x) => ligne(x, apres))
          .filter((l): l is LigneCarte => l !== null)
          .slice(0, 3),
        details: deLAnnee.map((x) => detail(x, apres)),
      }),
    );

  // Après la cérémonie : toi et les autres, face cachée la première fois.
  if (apres) {
    const lignes: LigneCarte[] = [];
    if (r.bande.enCommun !== null) lignes.push({ libelle: "Reprises par les autres", oeuvre: null, texte: `${r.bande.enCommun} % de tes propositions`, marque: null, secret: false });
    if (r.bande.rienQuaMoi) lignes.push({ libelle: "Rien qu'à toi", oeuvre: oeuvreCarte(r.bande.rienQuaMoi.candidat), texte: null, marque: null, secret: false });
    if (r.gagnants) lignes.push({ libelle: "Tes gagnants", oeuvre: null, texte: `${r.gagnants.vus} sur ${nb(r.gagnants.categories, "catégorie", "catégories")}`, marque: null, secret: false });
    const details: DetailCarte[] = [];
    if (r.jumeau) details.push({ libelle: "Ton jumeau de goûts", secret: false, oeuvres: [], puces: [], texte: `${r.jumeau.membre.nomAffiche} · ${nb(r.jumeau.communs, "proposition", "propositions")} en commun` });
    if (r.bande.plusPartage) details.push({ libelle: "Ta proposition la plus reprise", secret: false, oeuvres: [oeuvreCarte(r.bande.plusPartage.candidat, null, r.bande.plusPartage.autres)], puces: [], texte: null });
    if (r.bande.rienQuaMoi) details.push({ libelle: "Rien qu'à toi", secret: false, oeuvres: [oeuvreCarte(r.bande.rienQuaMoi.candidat, null, 0)], puces: [], texte: null });
    const chiffres = [
      r.bande.enCommun !== null ? `${r.bande.enCommun} % de tes propositions reprises` : null,
      r.gagnants ? `${r.gagnants.vus} gagnants sur ${r.gagnants.categories}` : null,
      r.nommes ? `${r.nommes.miens} choix nommés sur ${r.nommes.propositions}` : null,
    ].filter((x): x is string => x !== null);
    if (chiffres.length) details.push({ libelle: "Tes chiffres", secret: false, oeuvres: [], puces: [], texte: chiffres.join(" · ") });
    if (r.jumeau || lignes.length)
      cartes.push(
        carte({
          id: "autres",
          nom: "Toi et les autres",
          titre: "Toi et les autres",
          couleur: "ocre",
          nouvelle: true,
          heros: r.jumeau ? { type: "tete", libelle: "Ton jumeau de goûts", membre: r.jumeau.membre, titre: r.jumeau.membre.nomAffiche.split(/\s/)[0], sous: `${nb(r.jumeau.communs, "proposition", "propositions")} en commun` } : null,
          lignes: lignes.slice(0, 3),
          details,
        }),
      );
  }

  const themes: CarteDTO[] = [];
  for (const t of THEMES) {
    const c = carteTheme(t, parTheme.get(t.id) ?? [], apres);
    if (c) themes.push(c);
  }
  cartes.push(...themes);

  if (!apres) cartes.push(carte({ id: "suite", nom: "Après la cérémonie", titre: "La suite", couleur: "nuit", fermee: true }));

  const chiffres = apres
    ? [`${nb(r.compte.choix, "proposition", "propositions")}`, r.nommes ? `${r.nommes.miens} ${r.nommes.miens > 1 ? "nommées" : "nommée"}` : null, r.gagnants ? `${r.gagnants.vus} ${r.gagnants.vus > 1 ? "gagnantes" : "gagnante"}` : null]
    : [`${nb(r.compte.choix, "proposition", "propositions")}`, `${nb(themes.filter((c) => THEMES.slice(0, 6).some((t) => t.id === c.id)).length, "thème", "thèmes")}`, `${nb(r.compte.reponses, "réponse", "réponses")}`];
  cartes.push(
    carte({
      id: "global",
      nom: "Mon récap",
      titre: "Mon récap",
      couleur: "jaune",
      resume: {
        note: note !== null ? String(note) : null,
        sur: "/10",
        mot: mot ? { libelle: "En un mot", texte: mot, secret: true } : null,
        tuiles: themes.filter((c) => c.heros?.type === "oeuvre" && THEMES.slice(0, 6).some((t) => t.id === c.id)).map((c) => ({ nom: c.nom, oeuvre: (c.heros as Extract<HerosCarte, { type: "oeuvre" }>).oeuvre })),
        chiffres: chiffres.filter((x): x is string => x !== null),
      },
    }),
  );

  const sections = [
    { nom: "L'année", lignes: deLAnnee.flatMap((x) => lignesTicket(x, apres)) },
    ...THEMES.map((t) => ({ nom: t.nom, lignes: (parTheme.get(t.id) ?? []).flatMap((x) => lignesTicket(x, apres)) })),
  ].filter((s) => s.lignes.length);
  const totaux = [
    { libelle: "Propositions", valeur: String(r.compte.choix) },
    { libelle: "Réponses", valeur: `${r.compte.reponses} sur ${r.compte.questions}` },
    ...(apres && r.nommes ? [{ libelle: "Nommées", valeur: String(r.nommes.miens) }] : []),
    ...(apres && r.gagnants ? [{ libelle: "Gagnantes", valeur: `${r.gagnants.vus} sur ${r.gagnants.categories}` }] : []),
    ...(apres && r.jumeau ? [{ libelle: "Jumeau de goûts", valeur: r.jumeau.membre.nomAffiche }] : []),
  ];

  return {
    editionId: r.edition.id,
    nomEdition: r.edition.nom,
    annee,
    numero: r.edition.numero,
    source: "recap",
    membre: r.membre,
    sousTitre: apres ? "Mon récap, complété après la cérémonie" : "Mon récap",
    cartes,
    ticket: {
      titre: "Mon récap",
      infos: [
        { libelle: "Pour", valeur: r.membre.nomAffiche },
        { libelle: "Édition", valeur: `${r.edition.nom} ${annee}` },
      ],
      sections,
      totaux,
      grand: note !== null ? { libelle: "Note de l'année", valeur: `${note}/10` } : { libelle: "Propositions", valeur: String(r.compte.choix) },
    },
  };
}

