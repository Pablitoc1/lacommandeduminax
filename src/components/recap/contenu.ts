import type { CandidatDTO, MembreDTO, RecapDTO, RecapReponseDTO } from "@/lib/types";
import { figurineDuNom, type Prenoms } from "@/lib/bande";

/**
 * Ce que montre le récap, tiré de RecapDTO : partagé par la story (écran) et l'image téléchargée (serveur).
 * Les codes de question sont stables d'une édition à l'autre (`db/editions/`).
 */

/** La tête de la bande d'un membre (d'après son nom affiché : prénom ou rôle), ou null : on montre alors sa photo ou son initiale. */
export function teteDe(nomAffiche: string, prenoms: Prenoms): string | null {
  return figurineDuNom(prenoms, nomAffiche);
}

/**
 * La figurine d'un membre, chemin dans `public/` : celle qu'il a prise comme photo de profil,
 * sinon la tête de la bande qui porte son prénom. null : on montre sa photo ou son initiale.
 * `prenoms` : lus sur le serveur (`src/lib/bande.ts`).
 */
export function figurineDe(m: Pick<MembreDTO, "nomAffiche" | "photo">, prenoms: Prenoms): string | null {
  if (m.photo?.url.startsWith("/bande/figurines/")) return m.photo.url;
  const id = teteDe(m.nomAffiche, prenoms);
  return id ? `/bande/tetes/${id}.webp` : null;
}

export const reponseDe = (r: RecapDTO, code: string): RecapReponseDTO | undefined => r.reponses.find((x) => x.question.code === code);
export const premierDe = (r: RecapDTO, code: string): CandidatDTO | undefined => reponseDe(r, code)?.candidats[0];

export function nomDe(c: CandidatDTO | undefined): string | null {
  if (!c) return null;
  return c.genre === "membre" ? c.membre.nomAffiche : c.oeuvre.titre;
}

export function noteDe(r: RecapDTO): number | null {
  const v = reponseDe(r, "note")?.valeur;
  return v?.type === "note" ? v.note : null;
}

export function motDe(r: RecapDTO, code = "mot"): string | null {
  const v = reponseDe(r, code)?.valeur;
  return v?.type === "mot" ? v.texte : null;
}

export function optionsDe(r: RecapDTO, code: string): string[] {
  const v = reponseDe(r, code)?.valeur;
  return v?.type === "choix" ? [v.option] : v?.type === "choix_multiple" ? v.options : [];
}

export function editionNumero(numero: number): string {
  return numero === 1 ? "1re édition" : `${numero}e édition`;
}
