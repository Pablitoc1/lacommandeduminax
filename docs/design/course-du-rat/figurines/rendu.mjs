// node rendu.mjs travaux.json : rend des poses de figurines (moteur du comptoir, sans ombre au sol)
// CHEMIN_CHROMIUM=/chemin/vers/chromium pour utiliser un Chromium déjà installé.
import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const __dirname = import.meta.dirname;
{
  const travaux = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const nav = await chromium.launch({ executablePath: process.env.CHEMIN_CHROMIUM || undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await nav.newPage();
  page.on('pageerror', e => console.error(e.message));
  const moteur = fs.readFileSync(path.join(__dirname, '../../comptoir/figurines/moteur.html'), 'utf8').replace('sh=b[s]>0?', 'sh=0&&b[s]>0?');
  await page.setContent(moteur);
  for (const t of travaux) {
    if (fs.existsSync(t.sortie) && !t.refaire) continue;
    let src = fs.readFileSync(t.glsl, 'utf8');
    for (const [k, v] of Object.entries(t.poses || {})) src = src.replace(new RegExp(`const float ${k}=[^;]*;`), `const float ${k}=${Number(v).toFixed(4)};`);
    const t0 = Date.now();
    const url = await page.evaluate(o => globalThis.rendre(o), { nom: t.sortie, src, w: t.w, h: t.h, n: t.passes, angle: t.angle ?? Math.PI, zoom: t.zoom ?? 2.9, vue: t.vue ?? [0.55, 7.5, 1.13] });
    fs.writeFileSync(t.sortie, Buffer.from(url.split(',')[1], 'base64'));
    console.log(path.basename(t.sortie), Math.round((Date.now() - t0) / 1000) + 's');
  }
  await nav.close();
}
