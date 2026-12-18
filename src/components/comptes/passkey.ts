"use client";

import { useSyncExternalStore } from "react";
import { browserSupportsWebAuthn, startAuthentication, startRegistration, WebAuthnError } from "@simplewebauthn/browser";
import type { DebutConnexionPasskeyDTO, DebutInscriptionPasskeyDTO, Resultat } from "@/lib/types";

/**
 * Les passkeys côté navigateur : Face ID, Touch ID, Windows Hello, ou un téléphone par QR code
 * (le navigateur propose lui-même le QR quand l'appareil n'a pas de passkey).
 */
export function passkeysDisponibles(): boolean {
  return typeof window !== "undefined" && browserSupportsWebAuthn();
}

const sansAbonnement = () => () => {};

/** Pour l'affichage : true côté serveur, puis la vraie réponse dans le navigateur (sans écart d'hydratation). */
export function usePasskeysDisponibles(): boolean {
  return useSyncExternalStore(sansAbonnement, passkeysDisponibles, () => true);
}

async function etape<T>(nom: string, corps: unknown): Promise<Resultat<T>> {
  try {
    const reponse = await fetch(`/api/auth/passkey/${nom}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(corps ?? {}),
    });
    return (await reponse.json()) as Resultat<T>;
  } catch {
    return { ok: false, erreur: "INVALIDE", message: "Connexion au serveur impossible. Réessaie." };
  }
}

function erreurNavigateur(e: unknown): Resultat<never> {
  const annule =
    (e instanceof WebAuthnError && e.code === "ERROR_CEREMONY_ABORTED") ||
    (e instanceof Error && (e.name === "NotAllowedError" || e.name === "AbortError"));
  return {
    ok: false,
    erreur: "INVALIDE",
    message: annule ? "Passkey annulée." : "Ton appareil n'a pas pu utiliser de passkey.",
  };
}

// La passkey de cet appareil, retenue dans le navigateur : le profil la reconnaît (« Cet appareil »)
// et ne propose pas d'en ajouter une seconde. Aucune donnée secrète : seulement son identifiant public.
const CLE_LOCALE = "minax:passkey-appareil";

function retenirPasskey<T>(id: string, r: Resultat<T>): Resultat<T> {
  if (r.ok) {
    try {
      localStorage.setItem(CLE_LOCALE, id);
    } catch {
      // Navigation privée : rien à retenir.
    }
  }
  return r;
}

function passkeyRetenue(): string | null {
  try {
    return localStorage.getItem(CLE_LOCALE);
  } catch {
    return null;
  }
}

/** L'identifiant de la passkey créée ou utilisée sur cet appareil, ou null (et null côté serveur). */
export function usePasskeyDeCetAppareil(): string | null {
  return useSyncExternalStore(sansAbonnement, passkeyRetenue, () => null);
}

export async function inscriptionPasskey(pseudo: string, piege: string, nom: string): Promise<Resultat<null>> {
  const debut = await etape<DebutInscriptionPasskeyDTO>("inscription-options", { pseudo, piege });
  if (!debut.ok) return debut;
  try {
    const reponse = await startRegistration({ optionsJSON: debut.donnees.options });
    return retenirPasskey(reponse.id, await etape<null>("inscription", { defiId: debut.donnees.defiId, reponse, nom }));
  } catch (e) {
    return erreurNavigateur(e);
  }
}

export async function connexionPasskey(): Promise<Resultat<null>> {
  const debut = await etape<DebutConnexionPasskeyDTO>("connexion-options", {});
  if (!debut.ok) return debut;
  try {
    const reponse = await startAuthentication({ optionsJSON: debut.donnees.options });
    return retenirPasskey(reponse.id, await etape<null>("connexion", { defiId: debut.donnees.defiId, reponse }));
  } catch (e) {
    return erreurNavigateur(e);
  }
}

export async function ajoutPasskey(nom: string): Promise<Resultat<unknown>> {
  const debut = await etape<DebutInscriptionPasskeyDTO>("ajout-options", {});
  if (!debut.ok) return debut;
  try {
    const reponse = await startRegistration({ optionsJSON: debut.donnees.options });
    return retenirPasskey(reponse.id, await etape<unknown>("ajout", { defiId: debut.donnees.defiId, reponse, nom: nom || undefined }));
  } catch (e) {
    return erreurNavigateur(e);
  }
}

/** Nom proposé pour une nouvelle passkey, d'après l'appareil. */
export function nomAppareil(): string {
  if (typeof navigator === "undefined") return "Mon appareil";
  const ua = navigator.userAgent;
  if (/iPhone/.test(ua)) return "iPhone";
  if (/iPad/.test(ua)) return "iPad";
  if (/Android/.test(ua)) return "Android";
  if (/Macintosh/.test(ua)) return "Mac";
  if (/Windows/.test(ua)) return "PC Windows";
  return "Mon appareil";
}

/**
 * Ce que la passkey demandera sur cet appareil, pour le dire sur le bouton : « Créer avec Face ID ».
 * Un iPad avec un clavier se présente comme un Mac ; il a Touch ID ou Face ID, « Touch ID » reste juste pour la plupart.
 * Appareil inconnu : null, le bouton dit « une passkey ».
 */
export function nomDeLaCle(ua: string): string | null {
  if (/iPhone/.test(ua)) return "Face ID";
  if (/iPad|Macintosh/.test(ua)) return "Touch ID";
  if (/Android/.test(ua)) return "mon empreinte";
  if (/Windows/.test(ua)) return "Windows Hello";
  return null;
}

const lireNomDeLaCle = () => nomDeLaCle(navigator.userAgent);

/** Pour l'affichage : null côté serveur (« une passkey »), puis le nom de la clé de l'appareil. */
export function useNomDeLaCle(): string | null {
  return useSyncExternalStore(sansAbonnement, lireNomDeLaCle, () => null);
}
