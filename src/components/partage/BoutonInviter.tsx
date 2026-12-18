import { adresseSite, codeQr } from "./qr";
import { IconeInviter, Inviter } from "./Inviter";

/** L'icône Inviter du haut du site, à côté de Réglages, pour les membres connectés (le PO, 18/12 : « les deux »). */
export function BoutonInviter() {
  const adresse = adresseSite();
  return (
    <Inviter adresse={adresse} qr={codeQr(adresse)} className="rond bouton-inviter" etiquette="Inviter des amis">
      <IconeInviter />
    </Inviter>
  );
}
