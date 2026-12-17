import type { TypeOeuvre } from "@/lib/types";

/** Les catalogues externes validés par le PO (16/12 ; YouTube le 17/12). TMDB et YouTube : allumés quand leur clé existe. */
export type NomSource = "deezer" | "anilist" | "steam" | "openlibrary" | "tmdb" | "youtube";

/** Une œuvre telle qu'un catalogue la décrit, avant d'entrer (ou non) dans notre table `oeuvre`. */
export type Fiche = {
  /** `<source>:<type>:<id>`, par exemple « deezer:album:302127 ». */
  cle: string;
  source: NomSource;
  type: TypeOeuvre;
  titre: string;
  sousTitre: string | null;
  annee: string | null;
  /** Adresse de l'image chez le catalogue ; le navigateur la reçoit par /api/catalogue/image. */
  image: string | null;
  url: string | null;
  aUnExtrait: boolean;
};

export type Source = {
  nom: NomSource;
  /** Nom affiché pour l'attribution. */
  libelle: string;
  site: string;
  /** Phrase imposée par les conditions du catalogue, s'il y en a une. */
  mention: string | null;
  types: readonly TypeOeuvre[];
  actif(): boolean;
  chercher(type: TypeOeuvre, texte: string, limite: number): Promise<Fiche[]>;
  /** Relit une œuvre par son identifiant (quand elle n'est plus dans le cache des recherches). */
  parId(type: TypeOeuvre, id: string): Promise<Fiche | null>;
  /** Forme attendue de l'identifiant, pour refuser tout le reste avant d'appeler le catalogue. */
  formeId: RegExp;
};

export class ErreurCatalogue extends Error {}
