// Les portraits ronds de la bande (Tierlist), nets sur écran Retina. Voir LISEZMOI.md.
// node portraits.mjs  →  public/bande/portraits/<id>-<taille>.webp, depuis images/<id>.webp (720 × 960).
//
// Le portrait est un carré. Le rond est centré à 50 % / 57 % et son rayon fait 43 % du côté : il touche le bas.
// L'image est coupée par le rond, sauf au-dessus de son centre : la couronne, le chat, les oreilles ou le haut
// du crâne peuvent dépasser par le haut : c'est voulu, la figurine sort de son cadre.
// Le site dessine le rond derrière (src/styles/tierlist.css, mêmes mesures).
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const ici = import.meta.dirname;
const images = path.join(ici, "..", "images");
const sortie = path.join(ici, "..", "..", "..", "..", "public", "bande", "portraits");
const bande = JSON.parse(fs.readFileSync(path.join(ici, "bande.json"), "utf8"));

export const ROND = { x: 0.5, y: 0.57, r: 0.43 };
const TAILLES = [128, 256, 512];
/** Largeur de la tête dans le portrait (part du côté). */
const TETE = 0.66;

// Pour chaque membre, la tête seule (sans couronne ni chat) dans images/<id>.webp : centre x, centre y, largeur,
// et, si besoin, la largeur de ce qui peut dépasser par le haut (part du rayon, 1 par défaut) : moins pour
// couper un objet tenu à côté de la tête (sceptre du gobelin, compagnon du randonneur).
const CADRES = {
  nain: [363, 500, 300],
  gobelin: [335, 420, 330, 0.88],
  chat: [360, 395, 400],
  parrain: [360, 400, 400],
  randonneur: [350, 350, 360, 0.85],
  coureur: [375, 360, 360],
  gorille: [345, 350, 310],
  ours: [360, 380, 400],
  durag: [365, 380, 390],
};

/** Coupe par le rond ; au-dessus du centre, laisse dépasser une bande verticale aux bords adoucis. */
function decouper(data, s, libre) {
  const cx = ROND.x * s, cy = ROND.y * s, r = ROND.r * s, doux = s * 0.015;
  for (let y = 0; y < s; y++)
    for (let x = 0; x < s; x++) {
      let a;
      const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      if (y + 0.5 >= cy) a = Math.min(1, Math.max(0, r - d + 0.5));
      else {
        const cote = Math.min(1, Math.max(0, (libre * r - Math.abs(x + 0.5 - cx)) / doux));
        const haut = Math.min(1, (y + 0.5) / doux);
        a = Math.max(Math.min(1, Math.max(0, r - d + 0.5)), cote * haut);
      }
      data[(y * s + x) * 4 + 3] = Math.round(data[(y * s + x) * 4 + 3] * a);
    }
}

async function portrait(id) {
  const [cx, cy, l, libre = 1] = CADRES[id];
  const s = 768; // calcul à une taille plus grande, réduit ensuite
  const echelle = (TETE * s) / l;
  const source = sharp(path.join(images, `${id}.webp`));
  const { width, height } = await source.metadata();
  const L = Math.round(width * echelle), H = Math.round(height * echelle);
  const agrandie = await source.resize(L, H, { kernel: "lanczos3" }).ensureAlpha().raw().toBuffer();
  // Place le centre de la tête au centre du rond, sur un carré transparent.
  const gauche = Math.round(ROND.x * s - cx * echelle), haut = Math.round(ROND.y * s - cy * echelle);
  const carre = Buffer.alloc(s * s * 4);
  for (let y = 0; y < s; y++) {
    const sy = y - haut;
    if (sy < 0 || sy >= H) continue;
    for (let x = 0; x < s; x++) {
      const sx = x - gauche;
      if (sx < 0 || sx >= L) continue;
      agrandie.copy(carre, (y * s + x) * 4, (sy * L + sx) * 4, (sy * L + sx) * 4 + 4);
    }
  }
  decouper(carre, s, libre);
  const brut = sharp(carre, { raw: { width: s, height: s, channels: 4 } });
  for (const t of TAILLES) {
    await brut.clone().resize(t, t, { kernel: "lanczos3" }).webp({ quality: t > 200 ? 84 : 88, alphaQuality: 90, effort: 6 }).toFile(path.join(sortie, `${id}-${t}.webp`));
  }
}

fs.mkdirSync(sortie, { recursive: true });
for (const { id } of bande) {
  if (!CADRES[id]) {
    console.warn(`${id} : pas de cadre dans portraits.mjs, portrait non fait.`);
    continue;
  }
  await portrait(id);
  console.log("Portrait :", id);
}
