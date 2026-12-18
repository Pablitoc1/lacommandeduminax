"use client";

import { useEffect } from "react";
import { imposerAmbiance, type Ambiance } from "./musique";

/** La page impose sa musique tant qu'elle est affichée (un salon : La balance ou La file sous la même adresse). */
export function useAmbiance(ambiance: Ambiance) {
  useEffect(() => imposerAmbiance(ambiance), [ambiance]);
}
