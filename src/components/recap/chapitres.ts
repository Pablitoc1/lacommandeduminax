import type { CandidatDTO, MediaRef, MembreDTO, RecapDTO, RecapReponseDTO } from "@/lib/types";
import { motDe, nomDe, noteDe, optionsDe, premierDe, reponseDe } from "./contenu";

/**
 * Le récap en chapitres (maquette v2 validée par le PO le 17/12, `docs/design/recap/v2/`) : un chapitre par thème
 * avec sa carte, plus le global. Avant la cérémonie, seulement mes choix ; après, la bande et les gagnants,
 * et le récap s'ouvre sur ce qui est nouveau. Données pures : la story (écran) et les images (serveur) s'en servent.
 * Chaque écran suit un des sept modèles, toujours sur trois étages : phrase, une seule grande chose, légende.
 */

export type Couleur = "jaune" | "nuit" | "creme" | "ocre";
export type Forme = "portrait" | "carre" | "cercle";

export type Ecran =
  | { m: "heros"; etiq: string; c: CandidatDTO; forme: Forme; titre: string; sous?: string; bande?: string }
  | { m: "trio"; etiq: string; items: CandidatDTO[]; forme: Forme; titre: string; sous?: string; bande?: string }
  /** Toutes les propositions, sans classement (l'archive 2025 n'en a pas). */
  | { m: "mur"; etiq: string; items: CandidatDTO[]; forme: Forme; titre: string; sous?: string }
  | { m: "duel"; etiq: string; a: { lib: string; c: CandidatDTO }; b: { lib: string; c: CandidatDTO }; titre: string; sous?: string }
  | { m: "chiffre"; etiq: string; n: string; sur?: string; titre: string; sous?: string; bande?: string }
  | { m: "mot"; etiq: string; mot: string; titre?: string; sous?: string; bande?: string }
  | { m: "barres"; etiq: string; items: { lib: string; pct: number; nb: number; moi: boolean }[]; titre: string; sous?: string; legende?: [string, string] }
  | { m: "tete"; etiq: string; membre: MembreDTO; titre: string; sous?: string }
  | { m: "photo"; etiq: string; media: MediaRef | null; texte: string | null };

export type LigneCarte = { lib: string; c?: CandidatDTO; texte?: string; gagnant?: boolean };

export type Chapitre = {
  id: string;
  nom: string;
  court: string;
  couleur: Couleur;
  ecrans: Ecran[];
  /** Les thèmes ont leur carte à télécharger (`titreCarte`) ; les autres chapitres vont dans la carte de l'année. */
  carte: LigneCarte[] | null;
  titreCarte: string | null;
  /** Ce qu'on entend pendant le chapitre (les sons de la personne) ; vide : la story pioche ailleurs. */
  musique: CandidatDTO[];
};

export const THEMES = [
  { id: "musique", theme: "Musique", court: "Musique", carte: "Ma musique", couleur: "nuit" },
  { id: "series", theme: "Séries", court: "Séries", carte: "Mes séries", couleur: "creme" },
  { id: "anime", theme: "Anime & manga", court: "Anime", carte: "Mes animes", couleur: "ocre" },
  { id: "cinema", theme: "Cinéma", court: "Cinéma", carte: "Mon cinéma", couleur: "nuit" },
  { id: "jeux", theme: "Jeux vidéo", court: "Jeux", carte: "Mes jeux", couleur: "creme" },
  { id: "culture", theme: "Culture & internet", court: "Culture", carte: "Ma culture", couleur: "ocre" },
] as const satisfies readonly { id: string; theme: string; court: string; carte: string; couleur: Couleur }[];

/** Les noms courts des cartes, par code de question (les anciens codes servent encore à l'archive 2025). */
export const LIBELLES: Record<string, string> = {
  "m-son": "Son",
  "m-artiste": "Artiste",
  "m-album": "Album",
  "m-pire": "Pire son",
  "m-boucle": "En boucle",
  "m-decouverte": "Découverte",
  "m-saoule": "Saoulé",
  "s-top": "Série",
  "s-pire": "Pire série",
  "s-lachee": "Lâchée",
  "s-decouverte": "Découverte",
  "s-surcotee": "Surcotée",
  "s-souscotee": "Sous-cotée",
  "s-fin": "Meilleure fin",
  "a-top": "Anime",
  "a-pire": "Pire anime",
  "a-decouverte": "Découverte",
  "f-top": "Film",
  "f-pire": "Pire film",
  "f-revu": "Le plus revu",
  "f-classique": "Découverte",
  "f-nombre": "Films vus",
  "j-top": "Jeu",
  "j-pire": "Pire jeu",
  "j-temps": "Le plus poncé",
  "j-decouverte": "Découverte",
  "j-heures": "Heures de jeu",
  "l-top": "Lecture",
  "c-meme": "Meme",
  "c-createur": "Créateur",
  "c-video": "Vidéo",
  "c-brainrot": "Brainrot",
  "c-decouverte": "Découverte",
  cine: "Cinéma ou streaming",
  multisolo: "Multi ou solo",
};

export const nb = (n: number, un: string, plusieurs: string) => `${n} ${n > 1 ? plusieurs : un}`;

/** La pastille « la bande » d'une proposition, après la cérémonie seulement. */
function bandeDe(rep: RecapReponseDTO | undefined, i = 0): string | undefined {
  const n = rep?.autres?.[i];
  if (n === undefined) return undefined;
  return n === 0 ? "Personne d'autre ne l'a proposé" : `${nb(n, "autre l'a", "autres l'ont")} aussi proposé`;
}

const sous = (r: RecapDTO, code: string, prefixe: string): string | undefined => {
  const nom = nomDe(premierDe(r, code));
  return nom ? `${prefixe} : ${nom}` : undefined;
};

/** Une proposition en grand (ou les trois premières sur un podium), avec sa légende. */
function vedette(r: RecapDTO, code: string, etiq: string, forme: Forme, legende?: string): Ecran | null {
  const rep = reponseDe(r, code);
  const liste = rep?.candidats ?? [];
  if (!liste.length) return null;
  const titre = nomDe(liste[0]) ?? "";
  const bande = bandeDe(rep);
  if (liste.length >= 2 && rep?.question.type === "categorie") return { m: "trio", etiq, items: liste.slice(0, 3), forme, titre, sous: legende, bande };
  return { m: "heros", etiq, c: liste[0], forme, titre, sous: legende, bande };
}

/** Une question à options : ma réponse ; après la cérémonie, face aux totaux de la bande. */
function options(r: RecapDTO, code: string, etiq: string): Ecran | null {
  const miennes = optionsDe(r, code);
  if (!miennes.length) return null;
  const totaux = reponseDe(r, code)?.totaux;
  if (!totaux?.length) return { m: "mot", etiq, mot: miennes.join(", ") };
  const max = Math.max(...totaux.map((t) => t.nb), 1);
  const garder = totaux.filter((t, i) => i < 4 || miennes.includes(t.option)).slice(0, 5);
  const enTete = totaux[0].option;
  return {
    m: "barres",
    etiq,
    items: garder.map((t) => ({ lib: t.option, pct: Math.round((t.nb / max) * 100), nb: t.nb, moi: miennes.includes(t.option) })),
    titre: `${miennes[0]}${miennes.length > 1 ? " avant tout" : ""}.`,
    sous: miennes.includes(enTete) ? "Comme tout le monde." : `Tout le monde : ${enTete}.`,
  };
}

/** Où mes choix du thème ont fini au palmarès (après la cérémonie) : le meilleur classé. */
function verdict(r: RecapDTO, theme: string): Ecran | null {
  const classes = r.reponses.filter((x) => x.question.theme === theme && x.palmares?.rang != null);
  if (!classes.length) return null;
  const meilleur = classes.reduce((m, x) => (x.palmares!.rang! < m.palmares!.rang! ? x : m));
  const c = meilleur.candidats[0];
  const rang = meilleur.palmares!.rang!;
  const gagnant = nomDe(meilleur.palmares!.gagnant ?? undefined);
  return {
    m: "chiffre",
    etiq: `${meilleur.question.titre} : ton choix chez les gagnants`,
    n: rang === 1 ? "1er" : `${rang}e`,
    titre: nomDe(c) ?? "",
    sous: rang === 1 ? "Il a gagné. Tu l'avais vu venir." : gagnant ? `Le gagnant : ${gagnant}.` : undefined,
  };
}

/** Une réponse à plusieurs œuvres sans classement (ex. mon mood) : les noms à la suite. */
function enMots(r: RecapDTO, code: string, etiq: string): Ecran | null {
  const noms = (reponseDe(r, code)?.candidats ?? []).flatMap((c) => nomDe(c) ?? []);
  return noms.length ? { m: "mot", etiq, mot: noms.join(", ") } : null;
}

function photo(r: RecapDTO, code: string, etiq: string): Ecran | null {
  const v = reponseDe(r, code)?.valeur;
  if (v?.type !== "moment") return null;
  const media = v.media?.type === "image" && v.media.pret ? v.media : null;
  if (!media && !v.texte) return null;
  return { m: "photo", etiq, media, texte: v.texte ?? null };
}

function carteDe(r: RecapDTO, theme: string): LigneCarte[] {
  const lignes: LigneCarte[] = [];
  for (const rep of r.reponses) {
    if (rep.question.theme !== theme) continue;
    const lib = LIBELLES[rep.question.code] ?? rep.question.titre;
    if (rep.candidats[0]?.genre === "oeuvre") lignes.push({ lib, c: rep.candidats[0], gagnant: rep.palmares?.rang === 1 });
    else if (rep.valeur?.type === "choix") lignes.push({ lib, texte: rep.valeur.option });
  }
  return lignes.slice(0, 5);
}

const garder = (e: (Ecran | null)[]): Ecran[] => e.filter((x): x is Ecran => x !== null);

function ecransDuTheme(r: RecapDTO, id: (typeof THEMES)[number]["id"]): Ecran[] {
  const a = (code: string) => (reponseDe(r, code)?.candidats.length ?? 0) > 0;
  switch (id) {
    case "musique":
      return garder([
        vedette(r, "m-son", "Ton son de l'année", "carre", sous(r, "m-decouverte", "Ta découverte")),
        vedette(r, "m-artiste", "Ton artiste de l'année", "cercle", sous(r, "m-album", "Et ton album")),
        a("m-son") ? null : vedette(r, "m-album", "Ton album de l'année", "carre"),
        vedette(r, "m-boucle", "Ton son en boucle", "carre", sous(r, "m-pire", "Ton pire son")),
        a("m-boucle") ? null : vedette(r, "m-pire", "Ton pire son", "carre"),
        options(r, "mood", "Ton mood") ?? enMots(r, "mood", "Ton mood"),
        photo(r, "m-concert", "Ton concert"),
      ]);
    case "series":
      return garder([
        vedette(r, "s-top", "Ta série de l'année", "portrait", sous(r, "s-decouverte", "Ta découverte")),
        vedette(r, "s-pire", "Ta pire série", "portrait", sous(r, "s-lachee", "Lâchée en cours")),
        a("s-pire") ? null : vedette(r, "s-lachee", "Série lâchée", "portrait"),
      ]);
    case "anime":
      return garder([vedette(r, "a-top", "Ton anime de l'année", "portrait", sous(r, "a-decouverte", "Ta découverte")), vedette(r, "a-pire", "Ton pire anime", "portrait")]);
    case "cinema":
      return garder([
        vedette(r, "f-top", "Ton film de l'année", "portrait", sous(r, "f-revu", "Le plus revu")),
        a("f-top") ? null : vedette(r, "f-classique", "Ta découverte", "portrait"),
        vedette(r, "f-pire", "Ton pire film", "portrait"),
        options(r, "f-nombre", "Films vus"),
      ]);
    case "jeux":
      return garder([
        vedette(r, "j-top", "Ton jeu de l'année", "portrait", sous(r, "j-temps", "Le plus poncé")),
        a("j-top") ? null : vedette(r, "j-decouverte", "Ta découverte", "portrait"),
        vedette(r, "j-pire", "Ton pire jeu", "portrait"),
        options(r, "j-heures", "Heures de jeu"),
      ]);
    case "culture":
      return garder([
        vedette(r, "l-top", "Ta lecture de l'année", "portrait", sous(r, "c-decouverte", "Ta découverte")),
        vedette(r, "c-meme", "Ton meme de l'année", "carre"),
        vedette(r, "c-createur", "Ton créateur de l'année", "cercle"),
        vedette(r, "c-video", "Ta vidéo de l'année", "carre"),
      ]);
  }
}

export function chapitres(r: RecapDTO): Chapitre[] {
  const annee = r.edition.annee;
  const liste: Chapitre[] = [];
  const chapitre = (id: string, nom: string, court: string, couleur: Couleur, ecrans: Ecran[], extra: Partial<Chapitre> = {}) => {
    if (ecrans.length) liste.push({ id, nom, court, couleur, ecrans, carte: null, titreCarte: null, musique: [], ...extra });
  };

  // Après la cérémonie, le récap s'ouvre sur ce qui est nouveau (choix du PO du 17/12).
  if (r.apres) {
    const v: Ecran[] = [];
    if (r.gagnants && r.nommes?.propositions)
      v.push({
        m: "chiffre",
        etiq: "Les gagnants que tu avais proposés",
        n: String(r.gagnants.vus),
        sur: `/${r.gagnants.categories}`,
        titre: r.gagnants.vus ? "Tu avais l'œil." : "Pas cette fois.",
        sous: r.nommes ? `${nb(r.nommes.miens, "de tes choix était nommé", "de tes choix étaient nommés")}.` : undefined,
      });
    chapitre("verdict", "Le verdict", "Verdict", "nuit", v);
    const b: Ecran[] = [];
    if (r.jumeau) b.push({ m: "tete", etiq: "Ton jumeau de goûts", membre: r.jumeau.membre, titre: `${r.jumeau.membre.nomAffiche.split(/\s/)[0]}, ton jumeau.`, sous: `${nb(r.jumeau.communs, "proposition", "propositions")} en commun.` });
    if (r.bande.enCommun !== null)
      b.push({
        m: "chiffre",
        etiq: "Tes propositions reprises par les autres",
        n: String(r.bande.enCommun),
        sur: "%",
        titre: r.bande.enCommun >= 50 ? "Dans le mouv." : "Le défricheur.",
        sous: r.bande.rienQuaMoi ? `Rien qu'à toi : ${nomDe(r.bande.rienQuaMoi.candidat)}.` : undefined,
      });
    chapitre("bande", "Toi et les autres", "Les autres", "ocre", b);
  }

  const note = noteDe(r);
  const mot = motDe(r);
  chapitre(
    "annee",
    "Ton année",
    "L'année",
    "jaune",
    garder([
      note !== null
        ? { m: "chiffre", etiq: `Ton année ${annee}, sur 10`, n: String(note), sur: "/10", titre: note >= 7 ? "Une belle année." : note >= 5 ? "Une année correcte." : "Une année à oublier.", bande: r.noteBande !== null ? `Tout le monde : ${r.noteBande.toLocaleString("fr-FR")} en moyenne` : undefined }
        : null,
      mot ? { m: "mot", etiq: "En un mot", mot, sous: r.apres ? undefined : "Gardé pour toi seul." } : null,
      photo(r, "moment", "Ton moment de l'année"),
    ]),
  );

  for (const t of THEMES) {
    const ecrans = ecransDuTheme(r, t.id);
    if (!ecrans.length) continue;
    const v = r.apres ? verdict(r, t.theme) : null;
    if (v) ecrans.push(v);
    const musique = t.id === "musique" ? ["m-son", "m-boucle", "m-artiste", "m-album", "m-decouverte"].flatMap((c) => premierDe(r, c) ?? []) : [];
    chapitre(t.id, t.theme, t.court, t.couleur, ecrans, { carte: carteDe(r, t.theme), titreCarte: `${t.carte} ${annee}`, musique });
  }

  chapitre(
    "top",
    `Ton top ${annee}`,
    "Top",
    "jaune",
    garder([
      vedette(r, "b-oeuvre", "L'œuvre de ton année", "portrait", sous(r, "b-perso", "Personnage de l'année")),
    ]),
  );

  const paris = ["p-film", "p-jeu", "p-serie", "p-album", "p-flop"].flatMap((c) => premierDe(r, c) ?? []);
  const prediction = motDe(r, "pred");
  chapitre(
    "paris",
    String(annee + 1),
    String(annee + 1),
    "creme",
    garder([
      paris.length ? { m: paris.length >= 2 ? "trio" : "heros", etiq: "Tes paris pour l'an prochain", items: paris.slice(0, 3), c: paris[0], forme: "portrait", titre: nomDe(paris[0]) ?? "" } as Ecran : null,
      prediction ? { m: "mot", etiq: "Ta prédiction", mot: `« ${prediction} »`, sous: "Rendez-vous l'an prochain." } : null,
    ]),
  );

  if (!r.apres) {
    chapitre("suite", "La suite", "La suite", "nuit", [
      r.nommes
        ? { m: "chiffre", etiq: "Tes choix nommés", n: String(r.nommes.miens), sur: `/${r.nommes.propositions}`, titre: "La suite après la cérémonie.", sous: "Tes points communs avec les autres et les gagnants s'ajouteront ici." }
        : { m: "mot", etiq: "Après la cérémonie", mot: "La suite arrive", sous: "Tes points communs avec les autres et les gagnants s'ajouteront ici." },
    ]);
  }
  return liste;
}

/**
 * Ce que montre une story : la mienne (« Mon année ») ou celle de la bande (le palmarès d'une édition publiée).
 * La story, ses cartes et leurs images ne lisent que ceci.
 */
export type Recit = {
  editionId: string;
  annee: number;
  nomEdition: string;
  /** « Mon année 2026 », « The Jungles 2025 » : le titre de la carte de l'année. */
  titre: string;
  /** Qui signe les cartes : le prénom, ou « La bande ». */
  auteur: string;
  /** La tête sur la couverture et les cartes ; null : les têtes de la bande. */
  membre: Pick<MembreDTO, "nomAffiche" | "figurine"> | null;
  couverture: { surtitre: string; titre: string; accroche: string; lancer: string };
  chapitres: Chapitre[];
  /** La carte de l'année : un chiffre, un mot, une ligne. */
  annuel: { chiffre: string | null; mot: string | null; ligne: string | null };
  /** Les sons qui accompagnent les chapitres sans musique à eux. */
  sons: CandidatDTO[];
  /** Où se téléchargent les cartes : mon récap, ou le palmarès. */
  images: "recap" | "palmares";
};

export function recitPerso(r: RecapDTO): Recit {
  const prenom = r.membre.nomAffiche.trim().split(/\s/)[0] || r.membre.nomAffiche;
  const note = noteDe(r);
  return {
    editionId: r.edition.id,
    annee: r.edition.annee,
    nomEdition: r.edition.nom,
    titre: `Mon année ${r.edition.annee}`,
    auteur: r.membre.nomAffiche,
    membre: r.membre,
    couverture: {
      surtitre: r.apres ? "Après la cérémonie" : `${r.edition.nom} · ${r.edition.annee}`,
      titre: `Ton année,\n${prenom}.`,
      accroche: r.apres ? "Tes choix, les autres, les gagnants" : "Tes choix, thème par thème",
      lancer: "Lancer mon année",
    },
    chapitres: chapitres(r),
    annuel: { chiffre: note !== null ? `${note}/10` : null, mot: motDe(r), ligne: r.profil.titre },
    sons: r.sonsBande,
    images: "recap",
  };
}

/** Les thèmes de la carte de l'année, avec la vedette de chacun. */
export function themesAnnee(chs: Chapitre[]) {
  return chs.filter((c) => c.carte?.length).map((c) => ({ id: c.id, court: c.court, ligne: c.carte![0] }));
}
