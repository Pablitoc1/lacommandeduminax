import type { CandidatDTO, CarteDTO, CouleurCarte, FormeCouverture, MarqueCarte, OeuvreCarte } from "../types";

/**
 * Ce que partagent mon paquet (`perso.ts`) et celui de tout le monde (`tous.ts`) : les thèmes, les noms courts,
 * la forme des couvertures, les réponses secrètes. Contrat : `docs/architecture/recap-cartes.md`.
 */

export type IdTheme = "musique" | "series" | "anime" | "cinema" | "jeux" | "culture" | "top" | "predictions";

/** Les cartes de thème, dans l'ordre du paquet. `moi` : le titre de mon paquet ; `tous` : celui de tout le monde. */
export const THEMES: readonly { id: IdTheme; nom: string; moi: string; tous: string; couleur: CouleurCarte }[] = [
  { id: "musique", nom: "Musique", moi: "Ma musique", tous: "Musique", couleur: "nuit" },
  { id: "series", nom: "Séries", moi: "Mes séries", tous: "Séries", couleur: "creme" },
  { id: "anime", nom: "Anime", moi: "Mes animes", tous: "Anime & manga", couleur: "ocre" },
  { id: "cinema", nom: "Cinéma", moi: "Mon cinéma", tous: "Cinéma", couleur: "nuit" },
  { id: "jeux", nom: "Jeux", moi: "Mes jeux", tous: "Jeux vidéo", couleur: "creme" },
  { id: "culture", nom: "Culture", moi: "Ma culture", tous: "Culture & internet", couleur: "ocre" },
  { id: "top", nom: "Top", moi: "Mon top", tous: "Top", couleur: "jaune" },
  { id: "predictions", nom: "Prédictions", moi: "Mes prédictions", tous: "Prédictions", couleur: "creme" },
];

/** Le thème d'une question, par son code (stable d'une édition à l'autre, `db/editions/`) ; null : l'année. */
export function themeDuCode(code: string): IdTheme | null {
  if (/^m-|^mood$/.test(code)) return "musique";
  if (/^s-/.test(code)) return "series";
  if (/^a-/.test(code)) return "anime";
  if (/^f-|^cine$/.test(code)) return "cinema";
  if (/^j-|^multisolo$/.test(code)) return "jeux";
  if (/^[lc]-/.test(code)) return "culture";
  if (/^b-/.test(code)) return "top";
  if (/^p-|^pred$/.test(code)) return "predictions";
  return null;
}

/**
 * Les réponses gardées secrètes (copie privée décidée par le PO le 17/12) : le mot, le mood, les prédictions.
 * Elles portent un cadenas et sont cachées sur les images, sauf si la personne choisit de les montrer.
 */
export const estSecrete = (code: string) => code === "mot" || code === "mood" || themeDuCode(code) === "predictions";

/** Les noms courts des lignes, par code de question (les anciens codes servent encore à l'archive 2025). */
export const LIBELLES: Record<string, string> = {
  "m-son": "Son de l'année",
  "m-artiste": "Artiste de l'année",
  "m-album": "Album de l'année",
  "m-pire": "Pire son",
  "m-boucle": "En boucle",
  "m-decouverte": "Découverte",
  mood: "Mood",
  "s-top": "Série de l'année",
  "s-pire": "Pire série",
  "s-lachee": "Lâchée",
  "s-decouverte": "Découverte",
  "a-top": "Anime / manga de l'année",
  "a-pire": "Pire anime / manga",
  "a-decouverte": "Découverte",
  "f-top": "Film de l'année",
  "f-pire": "Pire film",
  "f-revu": "Le plus revu",
  "f-classique": "Découverte",
  "f-nombre": "Films vus",
  "j-top": "Jeu de l'année",
  "j-pire": "Pire jeu",
  "j-temps": "Le plus poncé",
  "j-decouverte": "Découverte",
  "j-heures": "Heures de jeu",
  "l-top": "Lecture de l'année",
  "c-meme": "Meme de l'année",
  "c-createur": "Créateur de l'année",
  "c-video": "Vidéo de l'année",
  "c-decouverte": "Découverte",
  "b-oeuvre": "Œuvre de l'année",
  "b-perso": "Personnage de l'année",
  "p-film": "Film attendu",
  "p-jeu": "Jeu attendu",
  "p-serie": "Série ou anime attendu",
  "p-album": "Album attendu",
  "p-flop": "Flop annoncé",
  pred: "Prédiction",
};

export function nomDe(c: CandidatDTO | null | undefined): string {
  if (!c) return "";
  return c.genre === "membre" ? c.membre.nomAffiche : c.oeuvre.titre;
}

export function sousTitreDe(c: CandidatDTO): string | null {
  return c.genre === "oeuvre" ? c.oeuvre.sousTitre : null;
}

/** La forme de la couverture : ronde pour une personne, carrée pour un son, un album ou une vidéo, en affiche sinon. */
export function formeDe(c: CandidatDTO): FormeCouverture {
  if (c.genre === "membre") return "cercle";
  const t = c.oeuvre.type;
  if (t === "artiste" || t === "chaine" || t === "personnage") return "cercle";
  if (t === "son" || t === "album" || t === "video" || t === "lien" || t === "libre") return "carre";
  return "portrait";
}

/** La marque d'un rang au palmarès : « Gagnant » au premier, « 2e », « 3e »… ensuite. */
export function marqueDuRang(rang: number | null | undefined): MarqueCarte | null {
  if (!rang) return null;
  return rang === 1 ? { texte: "Gagnant", or: true } : { texte: `${rang}e`, or: false };
}

export function oeuvreCarte(c: CandidatDTO, marque: MarqueCarte | null = null, autres: number | null = null): OeuvreCarte {
  return { candidat: c, forme: formeDe(c), marque, autres };
}

/** Une proposition sans œuvre (texte de l'archive) devient une œuvre libre, pour la couverture au titre en gros. */
export function carton(libelle: string): CandidatDTO {
  const cle = `texte:${libelle}`;
  return { genre: "oeuvre", cle, oeuvre: { cle, type: "libre", titre: libelle, sousTitre: null, annee: null, affiche: null, aUnExtrait: false, url: null } };
}

export const nb = (n: number, un: string, plusieurs: string) => `${n} ${n > 1 ? plusieurs : un}`;

/** « A, B +3 » : les premiers noms d'une liste, et combien d'autres. */
export function enBref(noms: string[], combien = 2): string {
  const vus = noms.slice(0, combien).join(", ");
  return noms.length > combien ? `${vus} +${noms.length - combien}` : vus;
}

/** Une carte vide de ce qui est facultatif. */
export function carte(c: Partial<CarteDTO> & Pick<CarteDTO, "id" | "nom" | "titre" | "couleur">): CarteDTO {
  return { nouvelle: false, fermee: false, heros: null, mots: null, lignes: [], details: [], resume: null, ...c };
}
