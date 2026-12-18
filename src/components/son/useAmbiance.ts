"use client";

import { useEffect } from "react";
import { imposerAmbiance, type Ambiance } from "./musique";

/** La page impose sa musique (null : aucune) tant qu'elle est affichée (un salon : La balance ou La file sous la même adresse). */
export function useAmbiance(ambiance: Ambiance | null) {
  useEffect(() => imposerAmbiance(ambiance), [ambiance]);
}
