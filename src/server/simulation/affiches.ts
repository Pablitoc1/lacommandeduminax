import type { ImageRef, TypeOeuvre } from "@/lib/types";

/**
 * Fausse affiche en SVG, générée ici (rien n'est chargé chez un tiers).
 * Sert seulement à la simulation, pour que les écrans aient des visuels.
 */
const ETIQUETTE: Partial<Record<TypeOeuvre, string>> = {
  artiste: "ARTISTE",
  son: "SON",
  album: "ALBUM",
  film: "FILM",
  serie: "SÉRIE",
  anime: "ANIME",
  jeu: "JEU",
  livre: "LIVRE",
  personnage: "PERSO",
  video: "VIDÉO",
  chaine: "CHAÎNE",
};

function empreinte(texte: string): number {
  let h = 0;
  for (const c of texte) h = (h * 31 + c.charCodeAt(0)) | 0;
  return Math.abs(h);
}

function echapper(texte: string): string {
  return texte.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

export function afficheSimulee(titre: string, type: TypeOeuvre): ImageRef | null {
  if (type === "libre" || type === "lien") return null;
  const carre = type === "son" || type === "album" || type === "artiste" || type === "video" || type === "chaine";
  const largeur = 400;
  const hauteur = carre ? 400 : 600;
  const h = empreinte(titre);
  const teinte = h % 360;
  const teinte2 = (teinte + 40 + (h % 80)) % 360;
  const mots = titre.toUpperCase().split(" ");
  const lignes: string[] = [];
  let ligne = "";
  for (const mot of mots) {
    if ((ligne + " " + mot).trim().length > 11 && ligne) {
      lignes.push(ligne);
      ligne = mot;
    } else ligne = (ligne + " " + mot).trim();
  }
  if (ligne) lignes.push(ligne);
  const texte = lignes
    .slice(0, 4)
    .map((l, i) => `<text x="24" y="${hauteur - 60 - (lignes.length - 1 - i) * 46}" font-family="sans-serif" font-size="42" font-weight="900" fill="#fff">${echapper(l)}</text>`)
    .join("");
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${largeur} ${hauteur}">` +
    `<defs><linearGradient id="g" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="hsl(${teinte},55%,28%)"/><stop offset="1" stop-color="hsl(${teinte2},45%,8%)"/></linearGradient></defs>` +
    `<rect width="${largeur}" height="${hauteur}" fill="url(#g)"/>` +
    `<circle cx="${60 + (h % 280)}" cy="${80 + ((h >> 3) % (hauteur / 2))}" r="${largeur * 0.3}" fill="hsl(${teinte2},90%,60%)" fill-opacity=".35"/>` +
    `<text x="24" y="44" font-family="sans-serif" font-size="15" font-weight="700" letter-spacing="4" fill="#fff" opacity=".75">${ETIQUETTE[type] ?? ""}</text>` +
    texte +
    `</svg>`;
  const url = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  return { url, urlVignette: url, largeur, hauteur };
}
