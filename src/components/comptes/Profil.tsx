"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition, type ReactNode, type RefObject } from "react";
import type { MoiDTO } from "@/lib/types";
import { changerFigurine, changerMotDePasse, changerPhoto, modifierProfil, seDeconnecter, supprimerPasskey } from "@/server/actions/comptes";
import { FIGURINES, imageFigurine } from "@/lib/figurines";
import { rechargerVers } from "@/components/rechargerVers";
import { envoyerFichier } from "@/components/envoiFichier";
import { Avatar } from "@/components/ui/Avatar";
import { Champ } from "@/components/ui/Champ";
import { Danse } from "@/components/ui/Danse";
import { Icone } from "@/components/ui/Icone";
import { ajoutPasskey, nomAppareil, usePasskeyDeCetAppareil, usePasskeysDisponibles } from "./passkey";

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

export function Profil({ moi }: { moi: MoiDTO }) {
  const router = useRouter();
  const [enCours, demarrer] = useTransition();
  const avecPasskeys = usePasskeysDisponibles();
  const passkeyIci = usePasskeyDeCetAppareil();
  const dejaIci = passkeyIci !== null && moi.passkeys.some((p) => p.id === passkeyIci);
  const [msgNom, setMsgNom] = useState<Message>(null);
  const [msgPhoto, setMsgPhoto] = useState<Message>(null);
  const [msgPasskey, setMsgPasskey] = useState<Message>(null);
  const [msgMdp, setMsgMdp] = useState<Message>(null);
  const feuilleNom = useRef<HTMLDialogElement>(null);
  const feuilleMdp = useRef<HTMLDialogElement>(null);
  const feuillePhoto = useRef<HTMLDialogElement>(null);
  const figurineActuelle = FIGURINES.find((f) => moi.photo?.url === imageFigurine(f).url) ?? null;

  function enregistrerNom(f: FormData) {
    demarrer(async () => {
      const r = await modifierProfil({ nomAffiche: String(f.get("nomAffiche") ?? "") });
      setMsgNom(r.ok ? null : { texte: r.message, ok: false });
      if (r.ok) feuilleNom.current?.close();
    });
  }

  function choisirPhoto(fichier: File | undefined) {
    if (!fichier) return;
    demarrer(async () => {
      setMsgPhoto({ texte: "Envoi…", ok: true });
      const envoi = await envoyerFichier(fichier);
      if (!envoi.ok) return setMsgPhoto({ texte: envoi.message, ok: false });
      const r = await changerPhoto(envoi.donnees.id);
      setMsgPhoto(r.ok ? null : { texte: r.message, ok: false });
      if (r.ok) feuillePhoto.current?.close();
    });
  }

  function choisirFigurine(id: string) {
    demarrer(async () => {
      const r = await changerFigurine(id);
      setMsgPhoto(r.ok ? null : { texte: r.message, ok: false });
      if (r.ok) feuillePhoto.current?.close();
    });
  }

  function retirerPhoto() {
    demarrer(async () => {
      const r = await changerPhoto(null);
      setMsgPhoto(r.ok ? null : { texte: r.message, ok: false });
      if (r.ok) feuillePhoto.current?.close();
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

  function enregistrerMotDePasse(f: FormData) {
    demarrer(async () => {
      const actuel = moi.aMotDePasse ? String(f.get("actuel") ?? "") : undefined;
      const r = await changerMotDePasse({ actuel, nouveau: String(f.get("nouveau") ?? "") });
      setMsgMdp(r.ok ? null : { texte: r.message, ok: false });
      if (r.ok) {
        feuilleMdp.current?.close();
        setMsgPasskey({ texte: "Mot de passe enregistré.", ok: true });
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

  return (
    <div className="pile">
      <div className="flex items-center gap-4">
        <button type="button" className="relative rounded-full" aria-label="Changer la photo" onClick={() => feuillePhoto.current?.showModal()}>
          <Avatar membre={moi} taille="xl" />
          <span className="pastille-photo" aria-hidden="true">
            <Icone nom="crayon" className="ic h-4 w-4" />
          </span>
        </button>
        <div className="grid min-w-0">
          <span className="section truncate">{moi.nomAffiche}</span>
          <span className="petit doux truncate">Pseudo de connexion : {moi.identifiant}</span>
        </div>
      </div>

      {moi.derniereReinitialisation && (
        <p className="petit doux">
          Mot de passe réinitialisé le {new Date(moi.derniereReinitialisation.le).toLocaleDateString("fr-FR")} avec un lien de{" "}
          {moi.derniereReinitialisation.par}.
        </p>
      )}

      <ul className="lignes">
        <li>
          <button type="button" className="ligne" onClick={() => feuilleNom.current?.showModal()}>
            <span>
              <b>Nom affiché</b>
              <span className="doux truncate">{moi.nomAffiche}</span>
            </span>
            <Icone nom="crayon" />
          </button>
        </li>
      </ul>

      <section className="pile-serree" aria-labelledby="titre-connexion">
        <h2 id="titre-connexion" className="fort">
          Connexion
        </h2>
        {sansMoyen && (
          <p className="erreur">
            <Icone nom="alerte" />
            Ajoute une passkey ou un mot de passe pour pouvoir revenir.
          </p>
        )}
        <ul className="lignes">
          {moi.passkeys.map((p) => (
            <li key={p.id} className="ligne">
              <Icone nom="cle" />
              <span>
                <b>{p.id === passkeyIci ? `${p.nom} · cet appareil` : p.nom}</b>
                <span className="petit doux">Ajoutée le {dateCourte(p.creeLe)}</span>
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
                <Icone nom="plus" />
                <span>
                  <b>Ajouter cet appareil</b>
                  <span className="petit doux">Face ID, Touch ID, Windows Hello</span>
                </span>
              </button>
            </li>
          )}
          <li>
            <button type="button" className="ligne" onClick={() => feuilleMdp.current?.showModal()}>
              <Icone nom="cadenas" />
              <span>
                <b>Mot de passe</b>
                <span className="petit doux">{moi.aMotDePasse ? "Défini" : "Aucun"}</span>
              </span>
              <Icone nom="droite" />
            </button>
          </li>
        </ul>
        <Retour message={msgPasskey} />
      </section>

      <ul className="lignes">
        <li>
          <button type="button" className="ligne" onClick={deconnecter} disabled={enCours}>
            <Icone nom="sortie" />
            <span>
              <b>Se déconnecter</b>
            </span>
          </button>
        </li>
      </ul>

      <Feuille refFeuille={feuillePhoto} titre="Ta photo">
        <div className="pile">
          <ul className="figurines" aria-label="Les figurines de la bande">
            {FIGURINES.map((f) => (
              <li key={f}>
                <button
                  type="button"
                  className="figurine"
                  aria-pressed={figurineActuelle === f}
                  aria-label={f.charAt(0).toUpperCase() + f.slice(1)}
                  onClick={() => choisirFigurine(f)}
                  disabled={enCours}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- petite image fixe servie par notre serveur */}
                  <img src={imageFigurine(f).url} alt="" width={88} height={88} loading="lazy" />
                </button>
              </li>
            ))}
          </ul>
          <label className="bouton second large cursor-pointer">
            <Icone nom="photo" />
            Envoyer une photo
            <input type="file" accept="image/*" className="cache" onChange={(e) => choisirPhoto(e.target.files?.[0])} disabled={enCours} />
          </label>
          {moi.photo && (
            <button type="button" className="bouton texte self-center" onClick={retirerPhoto} disabled={enCours}>
              Retirer
            </button>
          )}
          {msgPhoto?.texte === "Envoi…" ? <Danse petite delai={0} libelle="Envoi en cours" /> : <Retour message={msgPhoto} />}
        </div>
      </Feuille>

      <Feuille refFeuille={feuilleNom} titre="Nom affiché">
        <form action={enregistrerNom} className="pile">
          <Champ id="nomAffiche" name="nomAffiche" etiquette="Le nom que voit la bande" defaultValue={moi.nomAffiche} maxLength={40} required />
          <button type="submit" className="bouton large" disabled={enCours} aria-busy={enCours}>
            Enregistrer
          </button>
          <Retour message={msgNom} />
        </form>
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
    </div>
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
