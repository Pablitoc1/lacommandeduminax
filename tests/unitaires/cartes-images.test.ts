import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { unzipSync } from "fflate";
import { PDFDocument } from "pdf-lib";
import { paquetExemple, sansSecrets, SECRET } from "@/lib/cartes";
import { cartesAExporter, pdfCartes, zipCartes } from "@/server/cartes/export";
import { HAUTEUR, hauteurTicket, imageCarte, imageTicket, LARGEUR } from "@/server/cartes/rendu";

/** Largeur et hauteur lues dans l'en-tête du PNG. */
function taille(png: Uint8Array): [number, number] {
  const v = new DataView(png.buffer, png.byteOffset);
  return [v.getUint32(16), v.getUint32(20)];
}

// Pour regarder les images : CARTES_SORTIE=/tmp/cartes npx vitest run tests/unitaires/cartes-images.test.ts
const sortie = process.env.CARTES_SORTIE;

describe("images des récaps en cartes", () => {
  it("chaque carte fait 1080 × 1350 et le ticket a la hauteur calculée", { timeout: 120_000 }, async () => {
    for (const quand of ["avant", "apres", "tous"] as const) {
      const p = sansSecrets(paquetExemple(quand));
      for (const c of cartesAExporter(p)) {
        const png = new Uint8Array(await (await imageCarte(p, c)).arrayBuffer());
        expect(taille(png)).toEqual([LARGEUR, HAUTEUR]);
        if (sortie) writeFileSync(`${sortie}/${quand}-${c.id}.png`, png);
      }
      const ticket = new Uint8Array(await (await imageTicket(p.ticket)).arrayBuffer());
      expect(taille(ticket)).toEqual([LARGEUR, hauteurTicket(p.ticket)]);
      if (sortie) writeFileSync(`${sortie}/${quand}-ticket.png`, ticket);
    }
  });

  it("le zip et le PDF contiennent toutes les cartes puis le ticket", { timeout: 120_000 }, async () => {
    const p = paquetExemple("avant");
    const n = cartesAExporter(p).length;
    expect(p.cartes.some((c) => c.fermee)).toBe(true);
    const noms = Object.keys(unzipSync(await zipCartes(p)));
    expect(noms).toHaveLength(n + 1);
    expect(noms.at(-1)).toMatch(/-ticket\.png$/);
    expect(noms.some((x) => x.includes("suite"))).toBe(false);
    const pdf = await PDFDocument.load(await pdfCartes(p));
    expect(pdf.getPageCount()).toBe(n + 1);
    const [l, h] = [pdf.getPage(0).getWidth(), pdf.getPage(0).getHeight()];
    expect(h / l).toBeCloseTo(1350 / 1080);
  });
});

describe("réponses secrètes à l'export", () => {
  const p = paquetExemple("apres");
  const masque = sansSecrets(p);

  it("le paquet d'exemple a des réponses secrètes", () => {
    expect(p.cartes.some((c) => c.lignes.some((l) => l.secret) || c.details.some((d) => d.secret) || c.resume?.mot?.secret)).toBe(true);
  });

  it("aucune réponse secrète ne reste visible sur les cartes ni sur le ticket", () => {
    for (const c of masque.cartes) {
      for (const l of c.lignes.filter((x) => x.secret)) expect([l.texte, l.oeuvre, l.marque]).toEqual([SECRET, null, null]);
      for (const d of c.details.filter((x) => x.secret)) expect([d.texte, d.oeuvres, d.puces]).toEqual([SECRET, [], []]);
      if (c.resume?.mot?.secret) expect(c.resume.mot.texte).toBe(SECRET);
    }
    const secretes = masque.ticket.sections.flatMap((s) => s.lignes).filter((l) => l.secret);
    expect(secretes.length).toBeGreaterThan(0);
    for (const l of secretes) expect([l.valeur, l.sous, l.marque, l.libelle === ""]).toEqual([SECRET, null, null, false]);
  });

  it("une œuvre donnée en réponse secrète n'apparaît nulle part sur l'image", () => {
    const cles = new Set(p.cartes.flatMap((c) => [...c.details.filter((d) => d.secret).flatMap((d) => d.oeuvres), ...c.lignes.filter((l) => l.secret && l.oeuvre).map((l) => l.oeuvre!)]).map((o) => o.candidat.cle));
    const visibles = masque.cartes.flatMap((c) => [
      ...(c.heros?.type === "oeuvre" ? [c.heros.oeuvre] : c.heros?.type === "eventail" ? c.heros.oeuvres : []),
      ...c.lignes.flatMap((l) => (l.oeuvre ? [l.oeuvre] : [])),
      ...(c.resume?.tuiles.map((t) => t.oeuvre) ?? []),
    ]);
    for (const o of visibles) expect(cles.has(o.candidat.cle)).toBe(false);
  });

  it("le reste ne change pas", () => {
    expect(masque.cartes.map((c) => c.id)).toEqual(p.cartes.map((c) => c.id));
    const publiques = (q: typeof p) => q.cartes.flatMap((c) => c.lignes.filter((l) => !l.secret));
    expect(publiques(masque).map((l) => l.libelle)).toEqual(publiques(p).map((l) => l.libelle));
  });
});
