/* eslint-disable @next/next/no-img-element -- petite image fixe, comme les dessins des cartes de jeux */
import { adresseSite, codeQr } from "./qr";
import { Inviter } from "./Inviter";

/**
 * Inviter, dans le carrousel de l'accueil : une carte au format des jeux (src/components/jeux/CarteJeu.tsx), juste avant « Tous les jeux ».
 * Elle ouvre le partage (src/components/partage/Inviter.tsx). L'accueil tient ainsi dans l'écran, au téléphone comme sur ordinateur.
 */
export function CarteInviter() {
  const adresse = adresseSite();
  return (
    <Inviter adresse={adresse} qr={codeQr(adresse)} className="carte-jeu" data-jeu="inviter" data-taille="petite">
      <span className="carte-jeu-dessin" aria-hidden="true">
        <img className="cj-potes" src="/partage/potes.webp" alt="" width={362} height={300} loading="lazy" />
      </span>
      <b className="carte-jeu-nom">Inviter</b>
      <span className="carte-jeu-etat">Partager le site</span>
    </Inviter>
  );
}
