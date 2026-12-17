"use client";

import { useRef } from "react";
import { Icone } from "@/components/ui/Icone";
import { ChoixApparence } from "./ChoixApparence";

/** Sans compte, l'apparence se règle depuis le haut du site (avec un compte, elle est dans le profil). */
export function BoutonApparence() {
  const feuille = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className="rond bouton-apparence" aria-label="Apparence" onClick={() => feuille.current?.showModal()}>
        <Icone nom="lune" />
      </button>
      <dialog ref={feuille} className="feuille" aria-labelledby="titre-apparence-visiteur">
        <header>
          <h2 id="titre-apparence-visiteur" className="section">
            Apparence
          </h2>
          <button type="button" className="rond" aria-label="Fermer" onClick={() => feuille.current?.close()}>
            <Icone nom="croix" />
          </button>
        </header>
        <ChoixApparence idTitre="titre-apparence-visiteur" />
      </dialog>
    </>
  );
}
