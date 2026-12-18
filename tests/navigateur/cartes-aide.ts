/**
 * Mesures des cartes du récap (chantier F, `docs/design/recap/v3/parcours.md`) : rien ne déborde du pied,
 * l'en-tête « The Jungles + tampon + année » ne se chevauche pas, un seul en-tête d'édition par carte.
 *
 * Les repères sont posés par les composants de `src/components/cartes/` : `data-carte` (racine d'une carte),
 * `data-edition` (en-tête), `data-pied` (pied), `data-secret`, `data-cachee`, `data-fermee`. Les sélecteurs se changent en
 * paramètre (la maquette, par exemple, utilise ses classes).
 */
import { expect, type Page } from "@playwright/test";

export type Reperes = { carte: string; edition: string; pied: string };
export const REPERES: Reperes = { carte: "[data-carte]", edition: "[data-edition]", pied: "[data-pied]" };

type Boite = { g: number; h: number; d: number; b: number; nom: string; coupe: boolean; image: boolean; parent: number };
export type MesureCarte = { id: string; boite: Boite; editions: number; morceauxEdition: Boite[]; pied: Boite[]; fermee?: boolean };

/**
 * Mesure chaque carte visible sous `dans`, transformations neutralisées le temps de la mesure (les cartes en éventail
 * sont tournées : la rotation ne change pas la mise en page, mais fausserait les boîtes).
 */
export async function mesurerCartes(page: Page, dans = "body", r: Reperes = REPERES): Promise<MesureCarte[]> {
  return page.evaluate(
    ({ dans, r }) => {
      const neutre = document.createElement("style");
      neutre.textContent = `${dans} ${r.carte}, ${dans} ${r.carte} *, ${dans} ${r.carte}::before { transform: none !important; rotate: none !important; scale: none !important; translate: none !important; transition: none !important; animation: none !important; }`;
      document.head.append(neutre);
      const nom = (e: Element) => `${e.tagName.toLowerCase()}${e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\s+/).join(".") : ""} « ${(e.textContent ?? "").trim().slice(0, 30)} »`;
      const parents = new Map<Element, number>();
      const idParent = (e: Element) => {
        const p = e.parentElement!;
        if (!parents.has(p)) parents.set(p, parents.size);
        return parents.get(p)!;
      };
      const boite = (e: Element): Boite => {
        const b = e.getBoundingClientRect();
        const h = e as HTMLElement;
        // Un texte coupé : il dépasse de sa propre boîte sans défilement possible.
        const coupe = h.scrollWidth > h.clientWidth + 1 && getComputedStyle(h).overflowX !== "visible" && h.clientWidth > 0;
        return { g: b.left, h: b.top, d: b.right, b: b.bottom, nom: nom(e), coupe, image: e.tagName === "IMG", parent: idParent(e) };
      };
      const visible = (e: Element) => {
        const b = e.getBoundingClientRect();
        return b.width > 0 && b.height > 0 && getComputedStyle(e).visibility !== "hidden";
      };
      // Les plus petits morceaux : les éléments sans enfant élément (textes, images, pastilles).
      const feuilles = (e: Element) => [...e.querySelectorAll("*")].filter((x) => x.children.length === 0 && visible(x));
      const res = [...document.querySelectorAll(`${dans} ${r.carte}`)].filter(visible).map((c) => {
        const editions = [...c.querySelectorAll(r.edition)].filter(visible);
        const pied = c.querySelector(r.pied);
        return {
          id: c.getAttribute("data-carte") ?? nom(c),
          boite: boite(c),
          editions: editions.length,
          morceauxEdition: editions[0] ? feuilles(editions[0]).map(boite) : [],
          pied: pied ? [boite(pied), ...feuilles(pied).map(boite)] : [],
          fermee: c.hasAttribute("data-fermee"),
        };
      });
      neutre.remove();
      return res;
    },
    { dans, r },
  );
}

const chevauche = (a: Boite, b: Boite) => Math.min(a.d, b.d) - Math.max(a.g, b.g) > 1 && Math.min(a.b, b.b) - Math.max(a.h, b.h) > 1;
const dedans = (a: Boite, b: Boite) => a.g >= b.g - 1 && a.d <= b.d + 1 && a.h >= b.h - 1 && a.b <= b.b + 1;

/** Ce qui cloche dans les cartes mesurées ; vide si tout va bien. */
export function problemesCartes(cartes: MesureCarte[], { piedObligatoire = true } = {}): string[] {
  const pb: string[] = [];
  for (const c of cartes) {
    if (c.editions !== 1) pb.push(`carte ${c.id} : ${c.editions} en-têtes d'édition (un seul attendu)`);
    // L'en-tête : « The Jungles », le tampon et l'année ne se marchent pas dessus (le bug de l'éventail du 18/12).
    const m = c.morceauxEdition;
    for (let i = 0; i < m.length; i++) {
      if (m[i].coupe) pb.push(`carte ${c.id} : en-tête coupé, ${m[i].nom}`);
      if (!dedans(m[i], c.boite)) pb.push(`carte ${c.id} : l'en-tête sort de la carte, ${m[i].nom}`);
      for (let j = i + 1; j < m.length; j++)
        // Le tampon est posé sur « Jungles » exprès : seuls les morceaux qui ne se contiennent pas comptent.
        if (chevauche(m[i], m[j]) && !dedans(m[i], m[j]) && !dedans(m[j], m[i]) && !/tampon/.test(m[i].nom + m[j].nom))
          pb.push(`carte ${c.id} : dans l'en-tête, ${m[i].nom} chevauche ${m[j].nom}`);
    }
    if (!c.pied.length) {
      // « La suite » (fermée avant la cérémonie) n'a pas de pied, comme dans la maquette validée.
      if (piedObligatoire && !c.fermee) pb.push(`carte ${c.id} : pas de pied`);
      continue;
    }
    // Le pied (figurine, pseudo, La Commande du Minax) reste dans la carte, sans texte coupé ni chevauchement.
    const [pied, ...morceaux] = c.pied;
    if (!dedans(pied, c.boite)) pb.push(`carte ${c.id} : le pied déborde de la carte`);
    for (let i = 0; i < morceaux.length; i++) {
      if (!dedans(morceaux[i], pied)) pb.push(`carte ${c.id} : ${morceaux[i].nom} déborde du pied`);
      if (morceaux[i].coupe) pb.push(`carte ${c.id} : ${morceaux[i].nom} est coupé`);
      for (let j = i + 1; j < morceaux.length; j++)
        // Les têtes de tout le monde se superposent exprès (une pile d'images dans le même bloc).
        if (chevauche(morceaux[i], morceaux[j]) && !(morceaux[i].image && morceaux[j].image && morceaux[i].parent === morceaux[j].parent)) pb.push(`carte ${c.id} : dans le pied, ${morceaux[i].nom} chevauche ${morceaux[j].nom}`);
    }
  }
  return pb;
}

/** Les cartes visibles sous `dans` sont propres : pied, en-tête, une seule édition. */
export async function cartesPropres(page: Page, dans = "body", options?: { piedObligatoire?: boolean }) {
  const cartes = await mesurerCartes(page, dans);
  expect(cartes.length, `aucune carte sous ${dans}`).toBeGreaterThan(0);
  expect(problemesCartes(cartes, options)).toEqual([]);
}

/** Largeur et hauteur d'un PNG, lues dans son en-tête. */
export function taillePng(b: Buffer): { largeur: number; hauteur: number } {
  expect(b.subarray(1, 4).toString("ascii"), "un PNG").toBe("PNG");
  return { largeur: b.readUInt32BE(16), hauteur: b.readUInt32BE(20) };
}

/** Les noms des fichiers d'un .zip, lus dans son répertoire central (sans bibliothèque). */
export function fichiersZip(b: Buffer): string[] {
  const noms: string[] = [];
  for (let i = b.indexOf("PK\x01\x02", 0, "binary"); i >= 0; i = b.indexOf("PK\x01\x02", i + 46, "binary")) {
    const n = b.readUInt16LE(i + 28);
    noms.push(b.subarray(i + 46, i + 46 + n).toString("utf8"));
  }
  return noms;
}
