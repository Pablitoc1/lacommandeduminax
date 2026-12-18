import type { PaquetDTO } from "@/lib/types";
import { Carte } from "./Carte";

const PAR_DEFAUT = ["musique", "global", "series"];

/**
 * Trois cartes du paquet en éventail, pour l'écran de fin des nominations (maquette du 18/12) : celle du milieu devant.
 * `ids` : les cartes voulues, dans l'ordre gauche, milieu, droite (par défaut Musique, la carte de l'année, Séries ;
 * les premières cartes ouvertes du paquet complètent s'il en manque). Décor : le texte autour dit ce que c'est.
 * Les cartes gardent leur propre taille de texte : un style de la page sur `.kc-jungles` ou un titre ne les change pas.
 */
export function EventailCartes({ paquet, ids = PAR_DEFAUT }: { paquet: PaquetDTO; ids?: string[] }) {
  const ouvertes = paquet.cartes.filter((c) => !c.fermee && !c.nouvelle);
  const choisies = ids.map((id) => ouvertes.find((c) => c.id === id)).filter((c) => c !== undefined);
  for (const c of ouvertes) if (choisies.length < 3 && !choisies.includes(c)) choisies.push(c);
  if (!choisies.length) return null;
  // Le milieu se dessine en dernier, devant les deux autres.
  const [gauche, milieu, droite] = choisies;
  const ordre = [gauche, droite, milieu].filter((c) => c !== undefined);
  const edition = { nomEdition: paquet.nomEdition, annee: paquet.annee, numero: paquet.numero, membre: paquet.membre };
  return (
    <div className="kc-eventail-fin" aria-hidden="true">
      {ordre.map((c) => (
        <Carte key={c.id} carte={c} edition={edition} />
      ))}
    </div>
  );
}
