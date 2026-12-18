import "server-only";
import { zipSync } from "fflate";
import { PDFDocument } from "pdf-lib";
import type { PaquetDTO } from "@/lib/types";
import { images } from "./images";
import { HAUTEUR, imageCarte, imageTicket, LARGEUR, hauteurTicket } from "./rendu";

/** Les cartes qu'on peut exporter : toutes sauf « La suite » (fermée avant la cérémonie). */
export const cartesAExporter = (p: PaquetDTO) => p.cartes.filter((c) => !c.fermee);

/** Toutes les images du paquet, dans l'ordre : les cartes, puis le ticket. Une même affiche n'est préparée qu'une fois. */
async function pngs(p: PaquetDTO): Promise<{ nom: string; octets: Uint8Array; largeur: number; hauteur: number }[]> {
  const im = images();
  const sorties = [];
  const cartes = cartesAExporter(p);
  for (const [i, c] of cartes.entries()) {
    const png = await (await imageCarte(p, c, {}, im)).arrayBuffer();
    sorties.push({ nom: `${String(i + 1).padStart(2, "0")}-${c.id}.png`, octets: new Uint8Array(png), largeur: LARGEUR, hauteur: HAUTEUR });
  }
  const ticket = await (await imageTicket(p.ticket, {}, im)).arrayBuffer();
  sorties.push({ nom: `${String(cartes.length + 1).padStart(2, "0")}-ticket.png`, octets: new Uint8Array(ticket), largeur: LARGEUR, hauteur: hauteurTicket(p.ticket) });
  return sorties;
}

/** Un .zip de toutes les images (sans recompresser : un PNG l'est déjà). */
export async function zipCartes(p: PaquetDTO): Promise<Uint8Array> {
  const fichiers = Object.fromEntries((await pngs(p)).map((x) => [x.nom, [x.octets, { level: 0 }] as [Uint8Array, { level: 0 }]]));
  return zipSync(fichiers);
}

/** Un PDF : une page par carte (4:5), puis le ticket sur une page aussi longue que lui. 1 px = 0,4 pt (une carte fait 432 × 540 pt). */
export async function pdfCartes(p: PaquetDTO): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.setTitle(`${p.nomEdition} ${p.annee} · ${p.sousTitre}`);
  doc.setCreator("La Commande du Minax");
  doc.setProducer("La Commande du Minax");
  for (const x of await pngs(p)) {
    const image = await doc.embedPng(x.octets);
    const page = doc.addPage([x.largeur * 0.4, x.hauteur * 0.4]);
    page.drawImage(image, { x: 0, y: 0, width: x.largeur * 0.4, height: x.hauteur * 0.4 });
  }
  return doc.save();
}
