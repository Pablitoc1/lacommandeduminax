"use client";

import { useId, useRef, useSyncExternalStore } from "react";
import { Icone } from "@/components/ui/Icone";
import { reglages, suivreReglages, toutCoupe } from "./reglages";
import { ReglageSon } from "./ReglageSon";

/** Le réglage du son, toujours à portée : en haut du site, et dans le coin des jeux en plein écran. */
export function BoutonSon({ className = "rond bouton-son" }: { className?: string }) {
  const feuille = useRef<HTMLDialogElement>(null);
  const titre = useId();
  const coupe = useSyncExternalStore(suivreReglages, () => toutCoupe(reglages()), () => false);
  return (
    <>
      <button type="button" className={className} aria-label="Son" aria-haspopup="dialog" data-son="aucun" onClick={() => feuille.current?.showModal()}>
        <Icone nom={coupe ? "muet" : "son"} />
      </button>
      <dialog ref={feuille} className="feuille feuille-son" aria-labelledby={titre}>
        <header>
          <h2 id={titre} className="section">
            Son
          </h2>
          <button type="button" className="rond" aria-label="Fermer" onClick={() => feuille.current?.close()}>
            <Icone nom="croix" />
          </button>
        </header>
        <ReglageSon />
      </dialog>
    </>
  );
}
