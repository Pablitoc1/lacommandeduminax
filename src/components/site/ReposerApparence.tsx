"use client";

import { useLayoutEffect } from "react";
import { appliquer } from "./apparence";

/** En développement, React remet <html> à zéro en remontant la page : on repose le thème avant l'affichage.
 *  Sans effet en production, où le script du <head> l'a déjà posé. */
export function ReposerApparence() {
  useLayoutEffect(() => appliquer(), []);
  return null;
}
