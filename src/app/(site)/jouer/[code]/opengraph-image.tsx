import { connection } from "next/server";
import { lireCode } from "@/lib/balance";
import { imagePartie, TAILLE, TYPE } from "@/server/apercu/rendu";
import * as file from "@/server/salons/file/service";

/** L'image d'aperçu d'une invitation à une partie : le jeu et le code en grand. */
export const alt = "Rejoins ma partie";
export const size = TAILLE;
export const contentType = TYPE;

export default async function Image({ params }: { params: Promise<{ code: string }> }) {
  await connection();
  const code = lireCode((await params).code);
  return imagePartie(code && file.existe(code) ? "La file" : "La balance", code);
}
