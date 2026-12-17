import "server-only";
import { assurerCommunaute } from "../../db/communaute";
import { db } from "./db";

let enCache: string | null = null;

/** Id de la communauté unique de la V1, créée au besoin. */
export async function idCommunaute(): Promise<string> {
  enCache ??= await assurerCommunaute(db());
  return enCache;
}
