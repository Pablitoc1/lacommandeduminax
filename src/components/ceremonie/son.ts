/**
 * Les sons de la cérémonie, fabriqués dans le navigateur (aucun fichier, aucun service) :
 * un tic par chiffre du compte à rebours, la sonnette de service quand une cloche se lève.
 * Ils passent par le moteur du site (src/components/son/) : le réglage « Effets » s'applique aussi ici.
 */
import { jouerEffet } from "@/components/son/effets";

export type Son = "tic" | "place" | "gagnant";

export function jouer(son: Son) {
  if (son === "tic") jouerEffet("compte");
  else if (son === "place") jouerEffet("cloche");
  else jouerEffet("victoire");
}
