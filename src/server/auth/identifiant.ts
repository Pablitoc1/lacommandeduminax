/** Identifiant de connexion tiré du pseudo : minuscules, sans accents, lettres, chiffres, - et _. */
export function identifiantDepuisPseudo(pseudo: string): string {
  return pseudo
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^[-_]+|-+$/g, "")
    .slice(0, 30);
}

export const FORMAT_IDENTIFIANT = /^[a-z0-9][a-z0-9_-]{1,29}$/;

export function identifiantValide(identifiant: string): boolean {
  return FORMAT_IDENTIFIANT.test(identifiant);
}
