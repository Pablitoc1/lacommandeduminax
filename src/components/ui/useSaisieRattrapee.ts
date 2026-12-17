"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";

/**
 * Un champ affiché par le serveur peut être tapé avant que React ne soit prêt (téléphone lent).
 * React garde alors son état vide et efface le texte au rendu suivant, ou ne l'enregistre jamais.
 * Ce crochet relit le champ dès que React prend la main et rattrape ce qui a été tapé.
 */
export function useSaisieRattrapee<T extends HTMLInputElement | HTMLTextAreaElement>(
  valeur: string,
  changer: (texte: string) => void,
): RefObject<T | null> {
  const ref = useRef<T>(null);
  const premiere = useRef({ valeur, changer });
  useLayoutEffect(() => {
    const tape = ref.current?.value;
    if (tape !== undefined && tape !== premiere.current.valeur) premiere.current.changer(tape);
  }, []);
  return ref;
}
