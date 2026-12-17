import type { CandidatDTO, RecapDTO, RecapReponseDTO } from "@/lib/types";

/**
 * Ce que montre le récap, tiré de RecapDTO : partagé par la story (écran) et l'image téléchargée (serveur).
 * Les codes de question sont stables d'une édition à l'autre (`db/editions/`).
 */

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
