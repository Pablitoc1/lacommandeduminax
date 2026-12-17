"use client";

/**
 * Rechargement complet après une connexion, une inscription ou une déconnexion :
 * aucun état gardé à l'écran (Next.js garde les pages précédentes en mémoire) ne passe d'un compte à l'autre.
 * C'est la méthode conseillée par le guide « Preserving UI state » de Next.js 16.5.
 */
export function rechargerVers(chemin: string) {
  window.location.assign(chemin);
}
