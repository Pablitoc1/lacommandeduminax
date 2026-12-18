"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useRef, useState, useTransition, type ReactNode, type RefObject } from "react";
import type { MoiDTO } from "@/lib/types";
import { changerMotDePasse, choisirFigurine, modifierProfil, seDeconnecter, supprimerPasskey } from "@/server/actions/comptes";
import { ChoixApparence } from "@/components/site/ChoixApparence";
import { ReglageSon } from "@/components/son/ReglageSon";
import { rechargerVers } from "@/components/rechargerVers";
import { Champ } from "@/components/ui/Champ";
import { Icone, type NomIcone } from "@/components/ui/Icone";
import { ajoutPasskey, nomAppareil, usePasskeyDeCetAppareil, usePasskeysDisponibles } from "./passkey";
import { Vitrine } from "./Vitrine";

type Message = { texte: string; ok: boolean } | null;

function Retour({ message }: { message: Message }) {
  if (!message) return <p role="status" className="cache" />;
  return message.ok ? (
    <p role="status" className="petit doux">
      {message.texte}
    </p>
  ) : (
    <p role="alert" className="erreur">
      <Icone nom="alerte" />
      {message.texte}
    </p>
  );
}

/**
 * Le profil (maquette validée par le PO le 18/12, docs/design/profil/) : la vitrine avec la figurine en 3D,
 * puis ce que la page serveur passe en `children` (récaps, tierlists), puis « Mon compte » regroupé.
 * `noms` : rôle de chaque figurine → surnom affiché. `tampon` : le contrat sur moi a été rempli il y a moins de 7 jours.
 */
export function Profil({ moi, noms, tampon, admin, children }: { moi: MoiDTO; noms: Record<string, string>; tampon: boolean; admin: boolean; children?: ReactNode }) {
  const router = useRouter();
  const [enCours, demarrer] = useTransition();
  const avecPasskeys = usePasskeysDisponibles();
  const passkeyIci = usePasskeyDeCetAppareil();
  const dejaIci = passkeyIci !== null && moi.passkeys.some((p) => p.id === passkeyIci);
  const [msgNom, setMsgNom] = useState<Message>(null);
  const [msgPasskey, setMsgPasskey] = useState<Message>(null);
  const [msgMdp, setMsgMdp] = useState<Message>(null);
  const [msgCompte, setMsgCompte] = useState<Message>(null);
  const feuilleNom = useRef<HTMLDialogElement>(null);
  const feuilleConnexion = useRef<HTMLDialogElement>(null);
  const feuilleMdp = useRef<HTMLDialogElement>(null);
  const feuilleReglages = useRef<HTMLDialogElement>(null);
  const titreApparence = useId();

  function enregistrerNom(f: FormData) {
    demarrer(async () => {
      const r = await modifierProfil({ nomAffiche: String(f.get("nomAffiche") ?? "") });
      setMsgNom(r.ok ? null : { texte: r.message, ok: false });
      if (r.ok) feuilleNom.current?.close();
    });
  }

  function changerFigurine(figurine: string) {
    demarrer(async () => {
      const r = await choisirFigurine(figurine);
      setMsgCompte(r.ok ? null : { texte: r.message, ok: false });
    });
  }

  function ajouterPasskey() {
    demarrer(async () => {
      const r = await ajoutPasskey(nomAppareil());
      if (r.ok) {
        setMsgPasskey({ texte: "Passkey ajoutée.", ok: true });
        router.refresh();
      } else setMsgPasskey({ texte: r.message, ok: false });
    });
  }

  function retirerPasskey(id: string) {
    demarrer(async () => {
      const r = await supprimerPasskey(id);
      setMsgPasskey(r.ok ? { texte: "Passkey retirée.", ok: true } : { texte: r.message, ok: false });
    });
  }

  function ouvrirMotDePasse() {
    feuilleConnexion.current?.close();
    feuilleMdp.current?.showModal();
  }

  function enregistrerMotDePasse(f: FormData) {
    demarrer(async () => {
      const actuel = moi.aMotDePasse ? String(f.get("actuel") ?? "") : undefined;
      const r = await changerMotDePasse({ actuel, nouveau: String(f.get("nouveau") ?? "") });
      setMsgMdp(r.ok ? null : { texte: r.message, ok: false });
      if (r.ok) {
        feuilleMdp.current?.close();
        setMsgCompte({ texte: "Mot de passe enregistré.", ok: true });
      }
    });
  }

  function deconnecter() {
    demarrer(async () => {
      await seDeconnecter();
      rechargerVers("/");
    });
  }

  const sansMoyen = moi.passkeys.length === 0 && !moi.aMotDePasse;
  const n = moi.passkeys.length;
  const moyens = [n === 0 ? null : n === 1 ? "1 passkey" : `${n} passkeys`, moi.aMotDePasse ? "mot de passe" : null].filter(Boolean).join(" · ").replace(/^./, (c) => c.toUpperCase());

  return (
    <div className="pf-page">
      <Vitrine
        figurine={moi.figurine}
        nom={moi.nomAffiche}
        identifiant={moi.identifiant}
        tampon={tampon}
        noms={noms}
        enCours={enCours}
        onPrendre={changerFigurine}
        onModifierNom={() => feuilleNom.current?.showModal()}
      />

      <div className="pf-suite">
        {children}

        <section className="pf-partie" aria-labelledby="titre-compte">
          <h2 id="titre-compte" className="section">
            Mon compte
          </h2>
          {sansMoyen && (
            <p className="erreur">
              <Icone nom="alerte" />
              Ajoute une passkey ou un mot de passe pour pouvoir revenir.
            </p>
          )}
          {moi.derniereReinitialisation && (
            <p className="petit doux">
              Mot de passe réinitialisé le {new Date(moi.derniereReinitialisation.le).toLocaleDateString("fr-FR")} avec un lien de{" "}
              {moi.derniereReinitialisation.par}.
            </p>
          )}
          <ul className="pf-lignes">
            <li>
              <button type="button" className="ligne" onClick={() => feuilleConnexion.current?.showModal()}>
                <Pastille nom="cle" />
                <span>
                  <b>Connexion</b>
                  <small>{moyens || "Aucun moyen de revenir"}</small>
                </span>
                <Icone nom="droite" className="ic pf-chevron" />
              </button>
            </li>
            <li>
              <button type="button" className="ligne" onClick={() => feuilleReglages.current?.showModal()}>
                <Pastille nom="reglages" />
                <span>
                  <b>Réglages</b>
                  <small>Son, clair ou sombre</small>
                </span>
                <Icone nom="droite" className="ic pf-chevron" />
              </button>
            </li>
            {admin && (
              <li>
                <Link href="/admin" className="ligne">
                  <Pastille nom="grille" />
                  <span>
                    <b>Admin</b>
                    <small>Étapes, comptes, modération</small>
                  </span>
                  <Icone nom="droite" className="ic pf-chevron" />
                </Link>
              </li>
            )}
            <li>
              <button type="button" className="ligne" onClick={deconnecter} disabled={enCours}>
                <Pastille nom="sortie" />
                <span>
                  <b>Se déconnecter</b>
                </span>
              </button>
            </li>
          </ul>
          <Retour message={msgCompte} />
        </section>
      </div>

      <Feuille refFeuille={feuilleNom} titre="Mon nom">
        <form action={enregistrerNom} className="pile">
          <Champ id="nomAffiche" name="nomAffiche" etiquette="Le nom que voient les autres" defaultValue={moi.nomAffiche} maxLength={40} required />
          <button type="submit" className="bouton large" disabled={enCours} aria-busy={enCours}>
            Enregistrer
          </button>
          <Retour message={msgNom} />
        </form>
      </Feuille>

      <Feuille refFeuille={feuilleConnexion} titre="Connexion">
        <div className="pile">
          <ul className="pf-lignes">
            {moi.passkeys.map((p) => (
              <li key={p.id} className="ligne">
                <Pastille nom="cle" />
                <span>
                  <b>{p.id === passkeyIci ? `${p.nom} · cet appareil` : p.nom}</b>
                  <small>Ajoutée le {dateCourte(p.creeLe)}</small>
                </span>
                <button
                  type="button"
                  className="rond"
                  onClick={() => retirerPasskey(p.id)}
                  disabled={enCours || (moi.passkeys.length === 1 && !moi.aMotDePasse)}
                  aria-label={`Retirer la passkey ${p.nom}`}
                >
                  <Icone nom="poubelle" />
                </button>
              </li>
            ))}
            {avecPasskeys && !dejaIci && (
              <li>
                <button type="button" className="ligne" onClick={ajouterPasskey} disabled={enCours}>
                  <Pastille nom="plus" />
                  <span>
                    <b>Ajouter cet appareil</b>
                    <small>Face ID, Touch ID, Windows Hello</small>
                  </span>
                </button>
              </li>
            )}
            <li>
              <button type="button" className="ligne" onClick={ouvrirMotDePasse}>
                <Pastille nom="cadenas" />
                <span>
                  <b>Mot de passe</b>
                  <small>{moi.aMotDePasse ? "Défini" : "Aucun"}</small>
                </span>
                <Icone nom="droite" className="ic pf-chevron" />
              </button>
            </li>
          </ul>
          <Retour message={msgPasskey} />
        </div>
      </Feuille>

      <Feuille refFeuille={feuilleMdp} titre={moi.aMotDePasse ? "Changer le mot de passe" : "Mot de passe de secours"}>
        <form action={enregistrerMotDePasse} className="pile">
          {moi.aMotDePasse && (
            <Champ id="actuel" name="actuel" type="password" etiquette="Mot de passe actuel" autoComplete="current-password" required />
          )}
          <Champ
            id="nouveau"
            name="nouveau"
            type="password"
            etiquette={moi.aMotDePasse ? "Nouveau mot de passe" : "Mot de passe"}
            autoComplete="new-password"
            minLength={8}
            required
            aide="8 caractères au moins."
          />
          <button type="submit" className="bouton large" disabled={enCours} aria-busy={enCours}>
            Enregistrer
          </button>
          <Retour message={msgMdp} />
        </form>
      </Feuille>

      <Feuille refFeuille={feuilleReglages} titre="Réglages">
        <div className="pile">
          <section className="pile-serree" aria-labelledby={titreApparence}>
            <h3 id={titreApparence} className="fort">
              Apparence
            </h3>
            <ChoixApparence idTitre={titreApparence} />
          </section>
          <section className="pile-serree" aria-label="Son">
            <h3 className="fort">Son</h3>
            <ReglageSon />
          </section>
        </div>
      </Feuille>
    </div>
  );
}

/** L'icône d'une ligne du compte, dans son rond. */
function Pastille({ nom }: { nom: NomIcone }) {
  return (
    <span className="pf-pic" aria-hidden="true">
      <Icone nom={nom} />
    </span>
  );
}

function dateCourte(iso: string): string {
  return new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" });
}

/** La feuille du comptoir : monte du bas au téléphone, au centre sur ordinateur. */
function Feuille({ refFeuille, titre, children }: { refFeuille: RefObject<HTMLDialogElement | null>; titre: string; children: ReactNode }) {
  return (
    <dialog ref={refFeuille} className="feuille" aria-label={titre}>
      <header>
        <h2 className="section">{titre}</h2>
        <button type="button" className="rond" aria-label="Fermer" onClick={() => refFeuille.current?.close()}>
          <Icone nom="croix" />
        </button>
      </header>
      {children}
    </dialog>
  );
}
