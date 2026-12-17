/** Photos et vidéos (B7) : format, réduction, file des vidéos, accès, sur une vraie base et un dossier temporaire. */
import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import sharp from "sharp";
import { afterAll, describe, expect, it, vi } from "vitest";
import { reconnaitreFormat } from "@/server/fichiers/format";
import { avecBase } from "./outils-base";

const cookie = vi.hoisted(() => ({ jeton: undefined as string | undefined }));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: (nom: string) => (cookie.jeton ? { name: nom, value: cookie.jeton } : undefined) }),
  headers: async () => new Headers(),
}));

const avecFfmpeg = spawnSync("ffmpeg", ["-version"]).status === 0;
if (!avecFfmpeg && process.env.CI) throw new Error("ffmpeg est obligatoire en vérification automatique.");

const octets = (...x: (number | string)[]) =>
  Uint8Array.from(x.flatMap((v) => (typeof v === "number" ? [v] : [...v].map((c) => c.charCodeAt(0)))));

describe("reconnaître un format à ses premiers octets", () => {
  it("photos et vidéos acceptées, le reste refusé", () => {
    expect(reconnaitreFormat(octets(0xff, 0xd8, 0xff, 0xe0))).toBe("jpeg");
    expect(reconnaitreFormat(octets(0x89, "PNG\r\n", 0x1a, "\n"))).toBe("png");
    expect(reconnaitreFormat(octets("RIFF", 0, 0, 0, 0, "WEBPVP8 "))).toBe("webp");
    expect(reconnaitreFormat(octets(0, 0, 0, 0x1c, "ftypavif", 0, 0, 0, 0, "mif1"))).toBe("avif");
    expect(reconnaitreFormat(octets(0, 0, 0, 0x18, "ftypheic", 0, 0, 0, 0, "mif1heic"))).toBe("heic");
    expect(reconnaitreFormat(octets(0, 0, 0, 0x18, "ftypisom", 0, 0, 2, 0, "isomiso2"))).toBe("video");
    expect(reconnaitreFormat(octets(0, 0, 0, 0x14, "ftypqt  ", 0, 0, 0, 0, "qt  "))).toBe("video");
    expect(reconnaitreFormat(octets("<svg xmlns"))).toBeNull();
    expect(reconnaitreFormat(octets("GIF89a"))).toBeNull();
  });
});

describe.skipIf(!avecBase)("photos et vidéos (base réelle)", async () => {
  const dossier = mkdtempSync(path.join(tmpdir(), "minax-fichiers-"));
  process.env.DOSSIER_FICHIERS = dossier;
  process.env.DONNEES = "base";

  const { eq, like } = await import("drizzle-orm");
  const schema = await import("../../../db/schema");
  const { db, fermerBase } = await import("@/server/db");
  const { creerSession } = await import("@/server/auth/sessions");
  const { compteDepuisJeton } = await import("@/server/session");
  const comptes = await import("@/server/auth/comptes");
  const { envoyer, aServir, fichierDe } = await import("@/server/fichiers/service");
  const { relancerVideos } = await import("@/server/fichiers/videos");
  const { registre } = await import("@/server/fichiers/registre");
  const routeEnvoi = await import("@/app/api/fichiers/route");
  const routeLecture = await import("@/app/api/fichiers/[id]/route");

  const s = randomBytes(3).toString("hex");
  async function compteDeTest(nom: string) {
    const r = await comptes.creerCompte({ identifiant: `tf${nom}${s}`, nomAffiche: `${nom}${s}` });
    if (!r.ok) throw new Error(r.message);
    return r.donnees.compteId;
  }
  const ana = await compteDeTest("ana");
  const ben = await compteDeTest("ben");

  const flux = (b: Uint8Array) => new Blob([b as Uint8Array<ArrayBuffer>]).stream();
  const fiche = async (id: string) => (await registre().lire([id]))[0];
  const fichiersDans = (sous: string) => readdirSync(path.join(dossier, sous));

  async function grandePhoto(orientation?: number) {
    const image = sharp({ create: { width: 4000, height: 3000, channels: 3, background: { r: 200, g: 80, b: 40 } } })
      .jpeg({ quality: 90 })
      .withExif({ IFD0: { Make: "Appareil secret" }, IFD3: { GPSLatitudeRef: "N", GPSLatitude: "48/1 51/1 0/1" } });
    return (orientation ? image.withMetadata({ orientation }) : image).toBuffer();
  }
  function video(args: string[]): Buffer {
    const sortie = path.join(dossier, `source-${randomBytes(3).toString("hex")}.mp4`);
    const r = spawnSync("ffmpeg", ["-loglevel", "error", ...args, "-c:v", "libx264", "-preset", "ultrafast", "-pix_fmt", "yuv420p", "-y", sortie]);
    if (r.status !== 0) throw new Error(r.stderr.toString());
    const contenu = spawnSync("cat", [sortie], { maxBuffer: 200 * 1024 * 1024 }).stdout;
    rmSync(sortie);
    return contenu;
  }

  afterAll(async () => {
    await db().delete(schema.fichier).where(eq(schema.fichier.proprietaireId, ana));
    await db().delete(schema.compte).where(like(schema.compte.identifiant, `%${s}`));
    await fermerBase();
    rmSync(dossier, { recursive: true, force: true });
    delete process.env.DONNEES;
  });

  it("réduit une grosse photo en WebP 1600 px, sans données cachées, sans la refuser", async () => {
    const source = await grandePhoto();
    expect((await sharp(source).metadata()).exif).toBeDefined();
    const r = await envoyer(ana, flux(source));
    if (!r.ok) throw new Error(r.message);
    expect(r.donnees).toMatchObject({ type: "image", pret: true, url: `/api/fichiers/${r.donnees.id}` });
    const f = await fiche(r.donnees.id);
    expect(f).toMatchObject({ largeur: 1600, hauteur: 1200, mime: "image/webp" });
    const meta = await sharp(path.join(dossier, f.chemin)).metadata();
    expect(meta.format).toBe("webp");
    expect(meta.exif).toBeUndefined();
    const vignette = await sharp(path.join(dossier, f.cheminVignette!)).metadata();
    expect(Math.max(vignette.width, vignette.height)).toBe(480);
    expect(fichiersDans("envois")).toEqual([]);
  });

  it("remet droite une photo prise téléphone tourné", async () => {
    const source = await grandePhoto(6);
    expect((await sharp(source).metadata()).orientation).toBe(6);
    const r = await envoyer(ana, flux(source));
    if (!r.ok) throw new Error(r.message);
    expect(await fiche(r.donnees.id)).toMatchObject({ largeur: 1200, hauteur: 1600 });
  });

  it("refuse ce qui n'est ni une photo ni une vidéo, et le fichier vide", async () => {
    const svg = await envoyer(ana, flux(new TextEncoder().encode("<svg xmlns='http://www.w3.org/2000/svg'></svg>")));
    expect(svg.ok || svg.erreur).toBe("FICHIER_REFUSE");
    const jpegCasse = await envoyer(ana, flux(octets(0xff, 0xd8, 0xff, 0xe0, "pas une vraie image")));
    expect(jpegCasse.ok || jpegCasse.erreur).toBe("FICHIER_REFUSE");
    const vide = await envoyer(ana, flux(new Uint8Array()));
    expect(vide.ok || vide.erreur).toBe("INVALIDE");
    expect(fichiersDans("envois")).toEqual([]);
    expect(fichiersDans("images").length).toBe(4); // les deux photos précédentes, en deux tailles
  });

  it("s'arrête au-delà de 100 Mo sans garder le morceau reçu", async () => {
    const morceau = new Uint8Array(1024 * 1024);
    let n = 0;
    const gros = new ReadableStream<Uint8Array>({
      pull(c) {
        if (n++ > 101) c.close();
        else c.enqueue(morceau);
      },
    });
    const r = await envoyer(ana, gros);
    expect(r.ok || r.erreur).toBe("FICHIER_REFUSE");
    expect(fichiersDans("envois")).toEqual([]);
  });

  it.skipIf(!avecFfmpeg)("réduit une vidéo en 720p MP4, sans métadonnées, après une attente", async () => {
    const source = video(["-f", "lavfi", "-i", "testsrc=size=1920x1080:rate=25:duration=1", "-f", "lavfi", "-i", "sine=duration=1", "-shortest", "-metadata", "location=+48.85+002.35/", "-c:a", "aac"]);
    const r = await envoyer(ana, flux(source));
    if (!r.ok) throw new Error(r.message);
    expect(r.donnees).toMatchObject({ type: "video", pret: false });
    expect(await aServir(r.donnees.id, false)).toBeNull();
    await relancerVideos();
    const f = await fiche(r.donnees.id);
    expect(f).toMatchObject({ pret: true, echoue: false, largeur: 1280, hauteur: 720, mime: "video/mp4" });
    const tags = spawnSync("ffprobe", ["-v", "error", "-show_entries", "format_tags", "-of", "json", path.join(dossier, f.chemin)]).stdout.toString();
    expect(tags).not.toContain("location");
    expect(existsSync(path.join(dossier, f.cheminVignette!))).toBe(true);
    expect(fichiersDans("attente")).toEqual([]);
  });

  it.skipIf(!avecFfmpeg)("coupe une vidéo trop longue à 60 secondes au lieu de la refuser", async () => {
    const source = video(["-f", "lavfi", "-i", "testsrc=size=320x240:rate=5:duration=62"]);
    const r = await envoyer(ana, flux(source));
    if (!r.ok) throw new Error(r.message);
    await relancerVideos();
    const f = await fiche(r.donnees.id);
    expect(f.pret).toBe(true);
    const duree = Number(spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path.join(dossier, f.chemin)]).stdout.toString());
    expect(duree).toBeLessThanOrEqual(60.5);
    expect(f).toMatchObject({ largeur: 320, hauteur: 240 }); // jamais agrandie
  }, 60_000);

  it.skipIf(!avecFfmpeg)("marque en échec une vidéo illisible et n'en garde rien", async () => {
    const r = await envoyer(ana, flux(octets(0, 0, 0, 0x18, "ftypisom", 0, 0, 2, 0, "isomiso2", "rien de lisible ensuite")));
    if (!r.ok) throw new Error(r.message);
    await relancerVideos();
    expect(await fiche(r.donnees.id)).toMatchObject({ pret: false, echoue: true });
    expect(await fichierDe(r.donnees.id, ana)).toBeNull();
    expect(fichiersDans("attente")).toEqual([]);
  });

  it("photo de profil : seulement une photo envoyée par soi", async () => {
    const r = await envoyer(ana, flux(await grandePhoto()));
    if (!r.ok) throw new Error(r.message);
    expect((await comptes.modifierPhoto(ben, r.donnees.id)).ok).toBe(false);
    expect((await comptes.modifierPhoto(ana, r.donnees.id)).ok).toBe(true);
    const moi = (await comptes.moiDepuisId(ana))!;
    expect(moi.photo).toMatchObject({ url: `/api/fichiers/${r.donnees.id}`, largeur: 1600, hauteur: 1200 });
    expect((await comptes.modifierPhoto(ana, null)).ok).toBe(true);
    expect((await comptes.moiDepuisId(ana))!.photo).toBeNull();
  });

  it("photo de profil : une figurine de la bande à la place d'une photo, et inversement", async () => {
    const r = await envoyer(ana, flux(await grandePhoto()));
    if (!r.ok) throw new Error(r.message);
    expect((await comptes.modifierFigurine(ana, "inconnue")).ok).toBe(false);
    expect((await comptes.modifierFigurine(ana, "parrain")).ok).toBe(true);
    expect((await comptes.moiDepuisId(ana))!.photo).toMatchObject({ url: "/bande/figurines/parrain.webp" });
    expect((await comptes.modifierPhoto(ana, r.donnees.id)).ok).toBe(true);
    expect((await comptes.moiDepuisId(ana))!.photo).toMatchObject({ url: `/api/fichiers/${r.donnees.id}` });
    expect((await comptes.modifierFigurine(ana, "gobelin")).ok).toBe(true);
    expect((await comptes.moiDepuisId(ana))!.photo).toMatchObject({ url: "/bande/figurines/gobelin.webp" });
    expect((await comptes.modifierPhoto(ana, null)).ok).toBe(true);
    expect((await comptes.moiDepuisId(ana))!.photo).toBeNull();
  });

  it("lecture réservée aux membres connectés, par morceaux pour les vidéos", async () => {
    const r = await envoyer(ana, flux(await grandePhoto()));
    if (!r.ok) throw new Error(r.message);
    const lire = (entetes: Record<string, string> = {}, suffixe = "") =>
      routeLecture.GET(new Request(`http://localhost:3000/api/fichiers/${r.donnees.id}${suffixe}`, { headers: entetes }), { params: Promise.resolve({ id: r.donnees.id }) });
    cookie.jeton = undefined;
    expect((await lire()).status).toBe(401);
    cookie.jeton = await creerSession(ben);
    const entiere = await lire();
    expect(entiere.status).toBe(200);
    expect(entiere.headers.get("content-type")).toBe("image/webp");
    expect(entiere.headers.get("cache-control")).toContain("private");
    const morceau = await lire({ range: "bytes=0-99" });
    expect(morceau.status).toBe(206);
    expect((await morceau.arrayBuffer()).byteLength).toBe(100);
    expect((await lire({ range: "bytes=999999999-" })).status).toBe(416);
    expect((await lire({}, "?taille=vignette")).headers.get("content-type")).toBe("image/webp");
    const inconnu = await routeLecture.GET(new Request("http://localhost:3000/api/fichiers/x"), { params: Promise.resolve({ id: "../../etc/passwd" }) });
    expect(inconnu.status).toBe(404);
    // Un compte désactivé ne lit plus rien.
    await db().update(schema.compte).set({ desactiveLe: new Date() }).where(eq(schema.compte.id, ben));
    expect((await lire()).status).toBe(403);
    cookie.jeton = undefined;
    expect(await compteDepuisJeton("rien")).toBeNull();
  });

  it("envoi : refusé sans en-tête Origin de notre site ou sans connexion", async () => {
    const corps = await grandePhoto();
    const envoi = (entetes: Record<string, string>) =>
      routeEnvoi.POST(new Request("http://localhost:3000/api/fichiers", { method: "POST", body: corps as Uint8Array<ArrayBuffer>, headers: entetes }));
    cookie.jeton = await creerSession(ana);
    expect((await envoi({})).status).toBe(403);
    expect((await envoi({ origin: "https://ailleurs.example" })).status).toBe(403);
    const ok = await envoi({ origin: "http://localhost:3000" });
    expect(ok.status).toBe(200);
    expect((await ok.json()).donnees).toMatchObject({ type: "image", pret: true });
    cookie.jeton = undefined;
    expect((await envoi({ origin: "http://localhost:3000" })).status).toBe(401);
  });
});
