import type {
  CandidatDTO,
  CarteDTO,
  CouleurCarte,
  DetailCarte,
  FormeCouverture,
  LigneCarte,
  LigneTicket,
  MarqueCarte,
  MembreDTO,
  OeuvreCarte,
  PaquetDTO,
  TypeOeuvre,
} from "../types";

/**
 * Des paquets d'exemple, pour construire l'écran et les images sans serveur (chantiers B, D, F).
 * Mêmes fausses données que la maquette validée (`docs/design/recap/v3/`), sans aucun nom réel :
 * les figurines portent leur rôle. Le vrai calcul est `paquetPerso` / `paquetTous` (chantier C).
 */

const MOI: MembreDTO = { compteId: "exemple-gorille", nomAffiche: "Gorille", figurine: "gorille" };
const JUMEAU: MembreDTO = { compteId: "exemple-chat", nomAffiche: "Chat", figurine: "chat" };

const FORME: Record<string, FormeCouverture> = { p: "portrait", c: "carre", r: "cercle" };
const TYPE: Record<string, TypeOeuvre> = { p: "film", c: "son", r: "artiste" };
const MARQUES: Record<string, MarqueCarte> = {
  G: { texte: "Gagnant", or: true },
  N: { texte: "Nommé", or: false },
  "2": { texte: "2e", or: false },
  "3": { texte: "3e", or: false },
};

function candidat(titre: string, sousTitre: string | null, f: string): CandidatDTO {
  const cle = `exemple:${titre.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return { genre: "oeuvre", cle, oeuvre: { cle, type: TYPE[f], titre, sousTitre, annee: null, affiche: null, aUnExtrait: false, url: null } };
}

/** « Titre|sous-titre|forme|marque|autres », court à écrire. */
function o(spec: string, apres: boolean): OeuvreCarte {
  const [titre, sous = "", f = "p", m = "", autres = ""] = spec.split("|");
  return {
    candidat: candidat(titre, sous || null, f),
    forme: FORME[f],
    marque: apres && m ? MARQUES[m] : null,
    autres: apres && autres !== "" ? Number(autres) : null,
  };
}

type Question = { libelle: string; items?: string[]; texte?: string };
type Theme = { id: string; nom: string; titre: string; couleur: CouleurCarte; secret?: boolean; q: Question[] };

const THEMES: Theme[] = [
  { id: "musique", nom: "Musique", titre: "Ma musique", couleur: "nuit", q: [
    { libelle: "Son de l'année", items: ["Dai Dai|Shakira & Burna Boy|c|G|4", "Tant pis pour elle|Charlotte Cardin|c|N", "Digital Love|Daft Punk|c"] },
    { libelle: "Artiste de l'année", items: ["Gazo||r|G|5", "Charlotte Cardin||r|N"] },
    { libelle: "Album de l'année", items: ["Le Nord se souvient|Gims|c|2|2"] },
    { libelle: "En boucle", items: ["What You Want|Angèle & Justice|c||1"] },
    { libelle: "Découverte", items: ["Memoria|Toco|c||0"] },
    { libelle: "Pire son", items: ["APT.|Rosé & Bruno Mars|c|N|3"] },
  ] },
  { id: "series", nom: "Séries", titre: "Mes séries", couleur: "creme", q: [
    { libelle: "Série de l'année", items: ["The Boys|Saison 5|p|3|3", "Silo|Saison 3|p|N", "Fallout|Saison 2|p"] },
    { libelle: "Pire série", items: ["Wednesday|Saison 2|p|N|2"] },
    { libelle: "Lâchée", items: ["The Last of Us|Saison 2|p||1"] },
    { libelle: "Découverte", items: ["Twin Peaks|1990|p||0"] },
  ] },
  { id: "anime", nom: "Anime", titre: "Mes animes", couleur: "ocre", q: [
    { libelle: "Anime / manga de l'année", items: ["Oshi no Ko S3||p|G|4", "Kaiju n°8 S2||p|N"] },
    { libelle: "Pire anime / manga", items: ["Solo Leveling S2||p|2|2"] },
    { libelle: "Découverte", items: ["Vinland Saga||p||1"] },
  ] },
  { id: "cinema", nom: "Cinéma", titre: "Mon cinéma", couleur: "nuit", q: [
    { libelle: "Film de l'année", items: ["Supergirl||p|N|2", "Project Hail Mary||p|2", "The Odyssey||p|N"] },
    { libelle: "Pire film", items: ["Tron: Ares||p|N|1"] },
    { libelle: "Le plus revu", items: ["Interstellar||p||2"] },
    { libelle: "Films vus", texte: "Entre 20 et 50" },
  ] },
  { id: "jeux", nom: "Jeux", titre: "Mes jeux", couleur: "creme", q: [
    { libelle: "Jeu de l'année", items: ["Crimson Desert||p|N|2", "Hollow Knight: Silksong||p|G"] },
    { libelle: "Pire jeu", items: ["Borderlands 4||p||1"] },
    { libelle: "Le plus poncé", items: ["EA FC 26||p||4"] },
    { libelle: "Heures de jeu", texte: "Plus de 500 h" },
  ] },
  { id: "culture", nom: "Culture", titre: "Ma culture", couleur: "ocre", q: [
    { libelle: "Lecture de l'année", items: ["Dune|Frank Herbert|p|N|1"] },
    { libelle: "Meme de l'année", items: ["Tung Tung Sahur||c|G|5"] },
    { libelle: "Créateur de l'année", items: ["Kurzgesagt||r||0"] },
    { libelle: "Vidéo de l'année", items: ["Kaizen|Documentaire|c|N|3"] },
  ] },
  { id: "top", nom: "Top", titre: "Mon top", couleur: "jaune", q: [
    { libelle: "Œuvre de l'année", items: ["Hollow Knight: Silksong||p|2|3"] },
    { libelle: "Personnage de l'année", items: ["Homelander|The Boys|r|G|4"] },
  ] },
  { id: "predictions", nom: "Prédictions", titre: "Mes prédictions", couleur: "creme", secret: true, q: [
    { libelle: "Film le plus attendu", items: ["Avengers: Secret Wars||p"] },
    { libelle: "Jeu le plus attendu", items: ["The Witcher 4||p"] },
    { libelle: "Série ou anime", items: ["Frieren S3||p"] },
    { libelle: "Ta prédiction", texte: "GTA VI repoussé encore" },
  ] },
];

const carte = (c: Partial<CarteDTO> & Pick<CarteDTO, "id" | "nom" | "titre" | "couleur">): CarteDTO => ({
  nouvelle: false,
  fermee: false,
  heros: null,
  mots: null,
  lignes: [],
  details: [],
  resume: null,
  ...c,
});
const ligneTexte = (libelle: string, texte: string, secret = false, marque: MarqueCarte | null = null): LigneCarte => ({ libelle, oeuvre: null, texte, marque, secret });
const detailTexte = (libelle: string, texte: string, secret = false): DetailCarte => ({ libelle, secret, oeuvres: [], puces: [], texte });

function paquetPersoExemple(apres: boolean): PaquetDTO {
  const cartes: CarteDTO[] = [];
  cartes.push(
    carte({
      id: "annee",
      nom: "L'année",
      titre: "Mon année",
      couleur: "jaune",
      heros: { type: "chiffre", libelle: "Ta note de 2026", chiffre: "6", sur: "/10", sous: apres ? "Tout le monde : 6,4 en moyenne" : null },
      lignes: [
        ligneTexte("En un mot", "Résilience", true),
        ligneTexte("Ton moment", "Le concert sous la pluie"),
        ligneTexte("Pire take de 2025", "« Le cinéma est mort »", false, apres ? { texte: "Élu", or: true } : null),
      ],
      details: [
        detailTexte("Ta note", apres ? "6 sur 10 · tout le monde : 6,4" : "6 sur 10"),
        detailTexte("En un mot", "Résilience", true),
        detailTexte("Ton moment de l'année", "Le concert sous la pluie"),
        detailTexte("Pire take de 2025", "« Le cinéma est mort »"),
      ],
    }),
  );
  if (apres)
    cartes.push(
      carte({
        id: "autres",
        nom: "Toi et les autres",
        titre: "Toi et les autres",
        couleur: "ocre",
        nouvelle: true,
        heros: { type: "tete", libelle: "Ton jumeau de goûts", membre: JUMEAU, titre: JUMEAU.nomAffiche, sous: "12 propositions en commun" },
        lignes: [
          ligneTexte("Reprises par les autres", "83 % de tes propositions"),
          { libelle: "Rien qu'à toi", oeuvre: o("Twin Peaks|1990|p", true), texte: null, marque: null, secret: false },
          ligneTexte("Tes gagnants", "6 sur 19 catégories"),
        ],
        details: [
          detailTexte("Ton jumeau de goûts", "Chat · 12 propositions en commun"),
          { libelle: "En commun avec Chat", secret: false, oeuvres: ["Dai Dai||c", "Gazo||r", "The Boys||p", "Oshi no Ko S3||p"].map((s) => o(s, true)), puces: [], texte: null },
          { libelle: "Rien qu'à toi", secret: false, oeuvres: ["Twin Peaks|1990|p", "Memoria|Toco|c", "Kurzgesagt||r"].map((s) => o(s, true)), puces: [], texte: null },
        ],
      }),
    );
  for (const t of THEMES) {
    const [q0, ...reste] = t.q;
    const h = o(q0.items![0], apres);
    const suivants = q0.items!.slice(1).map((s) => s.split("|")[0]);
    cartes.push(
      carte({
        id: t.id,
        nom: t.nom,
        titre: t.titre,
        couleur: t.couleur,
        heros: {
          type: "oeuvre",
          libelle: q0.libelle,
          oeuvre: h,
          sous: h.autres !== null ? (h.autres ? `${h.autres} autres l'ont aussi proposé` : "Personne d'autre ne l'a proposé") : suivants.length ? `Puis ${suivants.join(", ")}` : null,
        },
        lignes: reste.slice(0, 3).map((q) => (q.texte ? ligneTexte(q.libelle, q.texte, !!t.secret) : { libelle: q.libelle, oeuvre: o(q.items![0], apres), texte: null, marque: null, secret: !!t.secret })),
        details: t.q.map((q) => ({ libelle: q.libelle, secret: !!t.secret, oeuvres: (q.items ?? []).map((s) => o(s, apres)), puces: [], texte: q.texte ?? null })),
      }),
    );
  }
  if (!apres) cartes.push(carte({ id: "suite", nom: "Après la cérémonie", titre: "La suite", couleur: "nuit", fermee: true }));
  cartes.push(
    carte({
      id: "global",
      nom: "Mon récap",
      titre: "Mon récap",
      couleur: "jaune",
      resume: {
        note: "6",
        sur: "/10",
        mot: { libelle: "En un mot", texte: "Résilience", secret: true },
        tuiles: THEMES.slice(0, 6).map((t) => ({ nom: t.nom, oeuvre: o(t.q[0].items![0], apres) })),
        chiffres: apres ? ["38 propositions", "21 nommées", "6 gagnantes"] : ["38 propositions", "6 thèmes", "19 catégories"],
      },
    }),
  );
  const lignes = (t: Theme): LigneTicket[] =>
    t.q.flatMap((q) =>
      q.texte
        ? [{ libelle: q.libelle, valeur: q.texte, sous: null, marque: null, secret: !!t.secret }]
        : q.items!.map((s, i) => {
            const x = o(s, apres);
            const c = x.candidat;
            return { libelle: i ? "" : q.libelle, valeur: c.genre === "oeuvre" ? c.oeuvre.titre : c.membre.nomAffiche, sous: c.genre === "oeuvre" ? c.oeuvre.sousTitre : null, marque: x.marque, secret: !!t.secret };
          }),
    );
  return {
    editionId: "exemple-2026",
    nomEdition: "The Jungles",
    annee: 2026,
    numero: 2,
    source: "recap",
    membre: MOI,
    sousTitre: apres ? "Mon récap, complété après la cérémonie" : "Mon récap",
    cartes,
    ticket: {
      titre: "Mon récap",
      infos: [
        { libelle: "Pour", valeur: MOI.nomAffiche },
        { libelle: "Édition", valeur: "The Jungles 2026" },
      ],
      sections: [
        {
          nom: "L'année",
          lignes: [
            { libelle: "Note", valeur: "6/10", sous: null, marque: null, secret: false },
            { libelle: "En un mot", valeur: "Résilience", sous: null, marque: null, secret: true },
          ],
        },
        ...THEMES.map((t) => ({ nom: t.nom, lignes: lignes(t) })),
      ],
      totaux: apres
        ? [
            { libelle: "Propositions", valeur: "38" },
            { libelle: "Nommées", valeur: "21" },
            { libelle: "Gagnantes", valeur: "6" },
          ]
        : [{ libelle: "Propositions", valeur: "38" }],
      grand: { libelle: "Note de l'année", valeur: "6/10" },
    },
  };
}

/** Tout le monde en 2025 (extrait de la vraie archive, sans classement). */
function paquetTousExemple(): PaquetDTO {
  const ev = (libelle: string, f: string, titres: string[]) => ({ type: "eventail" as const, libelle, oeuvres: titres.map((t) => o(`${t}||${f}`, false)) });
  const series = ["Severance", "MobLand", "Pluribus"];
  const sons = ["La Rvfleuze", "Kanye West", "Hans Zimmer", "Bad Bunny", "Ino Casablanca", "Ziak", "Plastiboo"];
  const mots = ["Transition", "Résilience", "Adaptation", "CHARGEZZZ", "Coolmaispaslebest"];
  const cartes: CarteDTO[] = [
    carte({ id: "annee", nom: "L'année", titre: "Notre année", couleur: "jaune", heros: { type: "chiffre", libelle: "Tout le monde a noté 2025", chiffre: "6,8", sur: "/10", sous: null }, mots: { libelle: `Vos mots de l'année · ${mots.length}`, mots }, details: [detailTexte("La note de l'année", "6,8 sur 10"), { libelle: "Vos mots de l'année", secret: false, oeuvres: [], puces: mots, texte: null }] }),
    carte({
      id: "musique",
      nom: "Musique",
      titre: "Musique",
      couleur: "nuit",
      heros: ev("Artiste de l'année", "r", sons),
      lignes: [
        { libelle: "Son de l'année", oeuvre: o("GAZO – KAT ft. La Rvfleuze||c", false), texte: "GAZO – KAT ft. La Rvfleuze, Kanye West – I Wonder +4", marque: null, secret: false },
        ligneTexte("Le mood musical", "Mélancolique, Chill +4"),
      ],
      details: [{ libelle: `Artiste de l'année · ${sons.length}`, secret: false, oeuvres: sons.map((t) => o(`${t}||r`, false)), puces: [], texte: null }],
    }),
    carte({ id: "series", nom: "Séries", titre: "Séries", couleur: "creme", heros: ev("Série de l'année", "p", series), details: [{ libelle: `Série de l'année · ${series.length}`, secret: false, oeuvres: series.map((t) => o(t, false)), puces: [], texte: null }] }),
    carte({
      id: "global",
      nom: "Le récap",
      titre: "Notre récap",
      couleur: "jaune",
      resume: { note: "6,8", sur: "/10", mot: { libelle: "Le premier mot", texte: "Transition", secret: false }, tuiles: [o("La Rvfleuze||r", false), o("Severance", false)].map((x, i) => ({ nom: ["Musique", "Séries"][i], oeuvre: x })), chiffres: ["115 propositions", "27 questions"] },
    }),
  ];
  return {
    editionId: "exemple-2025",
    nomEdition: "The Jungles",
    annee: 2025,
    numero: 1,
    source: "tous",
    membre: null,
    sousTitre: "Le récap de tout le monde",
    cartes,
    ticket: {
      titre: "Notre récap",
      infos: [
        { libelle: "Pour", valeur: "Tout le monde" },
        { libelle: "Édition", valeur: "The Jungles 2025" },
      ],
      sections: [
        { nom: "Musique", lignes: sons.map((v, i) => ({ libelle: i ? "" : "Artiste de l'année", valeur: v, sous: null, marque: null, secret: false })) },
        { nom: "Séries", lignes: series.map((v, i) => ({ libelle: i ? "" : "Série de l'année", valeur: v, sous: null, marque: null, secret: false })) },
      ],
      totaux: [{ libelle: "Propositions", valeur: "115" }],
      grand: { libelle: "Note de l'année", valeur: "6,8/10" },
    },
  };
}

export function paquetExemple(quoi: "avant" | "apres" | "tous"): PaquetDTO {
  return quoi === "tous" ? paquetTousExemple() : paquetPersoExemple(quoi === "apres");
}
