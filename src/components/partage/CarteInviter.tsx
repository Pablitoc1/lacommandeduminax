import { adresseSite, codeQr } from "./qr";
import { IconeInviter, Inviter } from "./Inviter";

/** La carte « Fais venir tes potes » du bas de l'accueil : un bouton, qui ouvre le partage (src/components/partage/Inviter.tsx). */
export function CarteInviter() {
  const adresse = adresseSite();
  return (
    <section className="carte-inviter" aria-labelledby="carte-inviter-titre">
      <h2 id="carte-inviter-titre">Fais venir tes potes</h2>
      <Inviter adresse={adresse} qr={codeQr(adresse)} className="bouton second">
        <IconeInviter />
        Inviter
      </Inviter>
      {/* eslint-disable-next-line @next/next/no-img-element -- image fixe, déjà réduite */}
      <img className="carte-inviter-potes" src="/partage/potes.webp" width={362} height={300} alt="" loading="lazy" decoding="async" />
    </section>
  );
}
