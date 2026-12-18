"use client";

import { useState } from "react";
import { dans, type AffaireDTO } from "@/lib/contrat";
import {
  reconnaitreContrat,
  refuserContrat,
  voterContrat,
} from "@/server/contrat/actions";
import { Avatar } from "@/components/ui/Avatar";
import { MessageErreur } from "@/components/ui/Erreur";
import { Mission } from "./Carte";
import { useAgir } from "./agir";

/** La preuve envoyée par le tueur : sa photo ou sa vidéo (servies par notre serveur, membres seulement), et sa phrase. */
export function Preuve({
  affaire,
  petite = false,
}: {
  affaire: AffaireDTO;
  petite?: boolean;
}) {
  const { preuve, preuveTexte } = affaire;
  if (!preuve && !preuveTexte)
    return <p className="petit doux">Sans preuve.</p>;
  return (
    <div className={`ct-preuve${petite ? " petite" : ""}`}>
      {preuve &&
        (preuve.type === "video" ? (
          preuve.pret ? (
            <video
              src={preuve.url}
              poster={preuve.vignette}
              controls
              playsInline
              preload="none"
            />
          ) : (
            <p className="petit doux">Vidéo en préparation.</p>
          )
        ) : (
          // eslint-disable-next-line @next/next/no-img-element -- photo réduite par notre serveur
          <img src={petite ? preuve.vignette : preuve.url} alt="La preuve" />
        ))}
      {preuveTexte && <p className="ct-citation">« {preuveTexte} »</p>}
    </div>
  );
}

/** La cible : quelqu'un dit l'avoir eue. Elle avoue, elle nie, ou elle refuse une mission qui la gêne vraiment. */
export function AReconnaitre({
  affaire,
  petite = false,
}: {
  affaire: AffaireDTO;
  petite?: boolean;
}) {
  const { agir, erreur, occupe, enCours } = useAgir();
  const [refus, setRefus] = useState(false);
  if (affaire.voteFinLe) {
    return (
      <article className="ct-affaire" aria-label="Contrat sur toi">
        <p className="ct-affaire-tete">
          <b>Tu as nié.</b> Les autres tranchent.
        </p>
        <p className="ct-affaire-mission">
          <Mission texte={affaire.mission} />
        </p>
        <p className="petit doux" suppressHydrationWarning>
          {affaire.votes.valide} validé · {affaire.votes.pasValide} pas validé ·
          fin dans {dans(affaire.voteFinLe)}
        </p>
      </article>
    );
  }
  return (
    <article className="ct-affaire" aria-label="Contrat sur toi">
      <p className="ct-affaire-tete">
        <b>Quelqu&apos;un dit t&apos;avoir eu.</b>
      </p>
      <p className="ct-affaire-mission">
        <Mission texte={affaire.mission} />
      </p>
      <Preuve affaire={affaire} petite={petite} />
      <MessageErreur texte={erreur} />
      <div className="ct-deux">
        <button
          type="button"
          className="bouton"
          disabled={enCours}
          aria-busy={occupe("avoue")}
          onClick={() =>
            agir("avoue", () => reconnaitreContrat(affaire.id, true))
          }
        >
          J&apos;avoue
        </button>
        <button
          type="button"
          className="bouton second"
          disabled={enCours}
          aria-busy={occupe("nie")}
          onClick={() =>
            agir("nie", () => reconnaitreContrat(affaire.id, false))
          }
        >
          Je nie
        </button>
      </div>
      {!petite &&
        (refus ? (
          <button
            type="button"
            className="bouton texte petit"
            aria-busy={occupe("refus")}
            onClick={() => agir("refus", () => refuserContrat(affaire.id))}
          >
            Confirmer : cette mission me gêne vraiment
          </button>
        ) : (
          <button
            type="button"
            className="bouton texte petit doux"
            onClick={() => setRefus(true)}
          >
            Cette mission me gêne vraiment
          </button>
        ))}
    </article>
  );
}

/** La bande tranche : validé ou pas validé, en un toucher. Modifiable jusqu'à la fin du vote. */
export function ATrancher({
  affaire,
  petite = false,
}: {
  affaire: AffaireDTO;
  petite?: boolean;
}) {
  const { agir, erreur, enCours } = useAgir();
  const choix = (valide: boolean, texte: string, n: number) => (
    <button
      type="button"
      className="ct-vote"
      aria-pressed={affaire.monVote === valide}
      disabled={enCours}
      onClick={() => agir(texte, () => voterContrat(affaire.id, valide))}
    >
      <b>{n}</b>
      {texte}
    </button>
  );
  return (
    <article className="ct-affaire" aria-label="Validé ?">
      <p className="ct-affaire-tete">
        {affaire.tueur && <Avatar membre={affaire.tueur} />}
        <span>
          <b>{affaire.tueur?.nom ?? "Quelqu'un"}</b> dit avoir eu{" "}
          <b>{affaire.cible.nom}</b>
        </span>
      </p>
      <p className="ct-affaire-mission">
        <Mission texte={affaire.mission} />
      </p>
      <Preuve affaire={affaire} petite={petite} />
      <MessageErreur texte={erreur} />
      <div className="ct-deux">
        {choix(true, "Validé", affaire.votes.valide)}
        {choix(false, "Pas validé", affaire.votes.pasValide)}
      </div>
      <p className="petit doux" suppressHydrationWarning>
        Fin du vote dans {dans(affaire.voteFinLe)}
      </p>
    </article>
  );
}
