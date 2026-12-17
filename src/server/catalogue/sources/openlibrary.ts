import "server-only";
import { annee, lireJson, texte } from "../http";
import type { Fiche, Source } from "../types";

/**
 * Open Library (livres) : API ouverte d'Internet Archive, sans compte.
 * Conditions : pas d'aspiration des couvertures, un lien vers Open Library en remerciement.
 */

const API = "https://openlibrary.org";
const couverture = (id: unknown) => (typeof id === "number" && id > 0 ? `https://covers.openlibrary.org/b/id/${id}-M.jpg` : null);
const idOeuvre = (cle: unknown) => (typeof cle === "string" ? /^\/works\/(OL\d+W)$/.exec(cle)?.[1] ?? null : null);

type Livre = { key?: string; title?: string; author_name?: string[]; first_publish_year?: number; cover_i?: number };

export function ficheLivre(x: Livre): Fiche | null {
  const id = idOeuvre(x.key);
  const titre = texte(x.title);
  if (!id || !titre) return null;
  return {
    cle: `openlibrary:livre:${id}`,
    source: "openlibrary",
    type: "livre",
    titre,
    sousTitre: texte(x.author_name?.[0]),
    annee: annee(x.first_publish_year),
    image: couverture(x.cover_i),
    url: `${API}/works/${id}`,
    aUnExtrait: false,
  };
}

export const openlibrary: Source = {
  nom: "openlibrary",
  libelle: "Open Library",
  site: API,
  mention: null,
  types: ["livre"],
  formeId: /^OL\d{1,12}W$/,
  actif: () => true,
  async chercher(type, recherche, limite) {
    if (type !== "livre") return [];
    const champs = "key,title,author_name,first_publish_year,cover_i";
    const r = await lireJson<{ docs?: Livre[] }>("openlibrary", `${API}/search.json?q=${encodeURIComponent(recherche)}&fields=${champs}&limit=${limite}&lang=fr`);
    return (r.docs ?? []).flatMap((x) => ficheLivre(x) ?? []);
  },
  async parId(type, id) {
    if (type !== "livre") return null;
    const o = await lireJson<{ title?: string; covers?: number[]; first_publish_date?: string; authors?: { author?: { key?: string } }[] }>("openlibrary", `${API}/works/${id}.json`);
    const cleAuteur = o.authors?.[0]?.author?.key;
    let auteur: string | null = null;
    if (cleAuteur && /^\/authors\/OL\d+A$/.test(cleAuteur)) {
      auteur = await lireJson<{ name?: string }>("openlibrary", `${API}${cleAuteur}.json`).then(
        (a) => texte(a.name),
        () => null,
      );
    }
    const fiche = ficheLivre({ key: `/works/${id}`, title: o.title, cover_i: o.covers?.find((c) => c > 0) });
    return fiche && { ...fiche, sousTitre: auteur, annee: annee(o.first_publish_date) };
  },
};
