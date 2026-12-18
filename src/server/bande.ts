import "server-only";
import { lirePrenoms, type Prenoms } from "@/lib/bande";

/** Les prénoms de la bande, lus dans la variable BANDE_PRENOMS du serveur (jamais dans le dépôt, jamais affichés : seulement pour reconnaître un pseudo, voir `src/lib/bande.ts`). */
export function prenomsBande(): Prenoms {
  return lirePrenoms(process.env.BANDE_PRENOMS);
}
