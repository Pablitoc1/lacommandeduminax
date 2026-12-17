"use client";

import { useRef, useState, useTransition, type FormEvent } from "react";
import { choisirFigurine, sInscrire } from "@/server/actions/comptes";
import { FIGURINE_BASE } from "@/lib/figurines";
import { ChoixFigurine } from "./ChoixFigurine";
import { rechargerVers } from "@/components/rechargerVers";
import { LienEntree } from "./LienEntree";
import { suiteDeLAdresse } from "./suite";
import { Champ } from "@/components/ui/Champ";
import { MessageErreur } from "@/components/ui/Erreur";
import { Icone } from "@/components/ui/Icone";
import { inscriptionPasskey, nomAppareil, usePasskeysDisponibles } from "./passkey";

export function FormulaireInscription() {
  // Lus dans la page au moment d'envoyer : un pseudo tapé (ou rempli par le téléphone) avant
  // que React ne soit prêt serait effacé s'il était gardé dans un état.
  const champPseudo = useRef<HTMLInputElement>(null);
  const champPiege = useRef<HTMLInputElement>(null);
  const pseudo = () => champPseudo.current?.value.trim() ?? "";
  const piege = () => champPiege.current?.value ?? "";
  const [erreur, setErreur] = useState<string | null>(null);
  const [erreurPseudo, setErreurPseudo] = useState<string | null>(null);
  const [avecMdp, setAvecMdp] = useState(false);
  const [figurine, setFigurine] = useState(FIGURINE_BASE);
  const [enCours, demarrer] = useTransition();
  // Sans passkey possible sur cet appareil, le mot de passe s'affiche d'emblée.
  const avecPasskeys = usePasskeysDisponibles();
  const montrerMdp = avecMdp || !avecPasskeys;

  function verifierPseudo(): boolean {
    const p = pseudo();
    if (p.length < 2 || p.length > 30) {
      setErreurPseudo("De 2 à 30 caractères.");
      return false;
    }
    setErreurPseudo(null);
    return true;
  }

  /** Le compte est créé et connecté : on enregistre sa figurine, puis on entre. Si elle échoue, il la changera dans son profil. */
  async function entrer() {
    await choisirFigurine(figurine);
    rechargerVers(suiteDeLAdresse());
  }

  /** Un pseudo déjà pris s'affiche sous le champ du pseudo, qui reprend la main. */
  function signalerPseudo(message: string) {
    setErreurPseudo(message);
    champPseudo.current?.focus();
    champPseudo.current?.select();
  }

  function avecPasskey() {
    setErreur(null);
    if (!verifierPseudo()) return;
    demarrer(async () => {
      const r = await inscriptionPasskey(pseudo(), piege(), nomAppareil());
      if (r.ok) await entrer();
      else if (r.erreur === "IDENTIFIANT_PRIS") signalerPseudo(r.message);
      else {
        setErreur(r.message);
        if (r.champs?.pseudo) setErreurPseudo(r.champs.pseudo);
      }
    });
  }

  // Envoi sans `action` : après une erreur, le mot de passe reste dans son champ.
  function avecMotDePasse(evenement: FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    const motDePasse = String(new FormData(evenement.currentTarget).get("motDePasse") ?? "");
    setErreur(null);
    if (!verifierPseudo()) return;
    demarrer(async () => {
      const r = await sInscrire({ pseudo: pseudo(), motDePasse, piege: piege() });
      if (r.ok) await entrer();
      else if (r.erreur === "IDENTIFIANT_PRIS") signalerPseudo(r.message);
      else setErreur(r.champs?.motDePasse && r.erreur === "INVALIDE" ? "Mot de passe : 8 caractères au moins." : r.message);
    });
  }

  return (
    <>
      <Champ
        id="pseudo"
        etiquette="Ton pseudo"
        ref={champPseudo}
        autoComplete="username"
        autoCapitalize="none"
        maxLength={30}
        required
        erreur={erreurPseudo}
        aide="Le nom que verront les autres."
      />

      <div className="pile-serree">
        <span className="fort">Ta figurine</span>
        <ChoixFigurine choisie={figurine} onChoisir={setFigurine} desactive={enCours} />
      </div>

      {/* Champ invisible contre les robots : un humain ne le voit pas et le laisse vide. */}
      <input
        ref={champPiege}
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="cache"
        name="site"
      />

      {avecPasskeys && (
        <div className="pile-serree">
          <button type="button" className={avecMdp ? "bouton second large" : "bouton large"} onClick={avecPasskey} disabled={enCours} aria-busy={enCours}>
            <Icone nom="cle" />
            Créer avec une passkey
          </button>
          <p className="petit doux text-center">Face ID, Touch ID, Windows Hello ou QR code</p>
        </div>
      )}

      {!montrerMdp ? (
        <button type="button" className="bouton texte self-center" onClick={() => setAvecMdp(true)}>
          Plutôt un mot de passe
        </button>
      ) : (
        <form onSubmit={avecMotDePasse} className="pile">
          <Champ
            id="motDePasse"
            name="motDePasse"
            etiquette="Mot de passe"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
            aide="8 caractères au moins."
          />
          <button type="submit" className="bouton large" disabled={enCours} aria-busy={enCours}>
            Créer mon compte
          </button>
        </form>
      )}

      <MessageErreur texte={erreur} />

      <div className="bas">
        <LienEntree vers="/connexion" className="bouton second large">
          J&apos;ai déjà un compte
        </LienEntree>
      </div>
    </>
  );
}
