/** Créée sans compte : la clé qui permet à cet appareil de changer les cartes, gardée dans le navigateur. */
const nom = (id: string) => `tierlist:cle:${id}`;

export function garderCle(id: string, cle: string) {
  try {
    localStorage.setItem(nom(id), cle);
  } catch {
    /* navigation privée : la tierlist ne pourra pas être modifiée */
  }
}

export function lireCle(id: string): string | null {
  try {
    return localStorage.getItem(nom(id));
  } catch {
    return null;
  }
}
