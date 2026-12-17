/* eslint-disable @next/next/no-img-element -- images du moteur d'image (next/og), pas de la page */
import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import type { CandidatDTO } from "@/lib/types";
import { themesAnnee, type Couleur, type LigneCarte, type Recit } from "@/components/recap/chapitres";
import { nomDe } from "@/components/recap/contenu";
import { portraitFigurine, sansVersion } from "@/lib/figurines";
import { imageAServir } from "@/server/catalogue/images";
import { texteSur } from "@/server/palmares/texte";

/**
 * Les cartes à télécharger, 1080 × 1920 (format story), PNG, faites par notre serveur : celles de mon récap
 * ou celles de la bande (palmarès). La carte d'un thème (`carte` = son id) ou celle de l'année. Mêmes couleurs et même contenu que les cartes de la story.
 * Les affiches viennent du catalogue relayé par notre serveur, les têtes de `public/` : rien n'est chargé ailleurs.
 */
export const LARGEUR = 1080;
export const HAUTEUR = 1920;

const COULEURS: Record<Couleur, { bg: string; ink: string; ink2: string; plat: string }> = {
  jaune: { bg: "#f1d68c", ink: "#1d1708", ink2: "#594817", plat: "#e2c36c" },
  creme: { bg: "#fcf3d8", ink: "#1d1708", ink2: "#594817", plat: "#f1d68c" },
  ocre: { bg: "#e2c36c", ink: "#1d1708", ink2: "#4d3d10", plat: "#f1d68c" },
  nuit: { bg: "#1d1708", ink: "#f1d68c", ink2: "#c7ae66", plat: "#3a2f12" },
};

async function pngDePublic(fichier: string, largeur: number): Promise<string | null> {
  try {
    const brut = await readFile(path.join(process.cwd(), "public", fichier));
    const png = await sharp(brut).resize({ width: largeur }).png().toBuffer();
    return `data:image/png;base64,${png.toString("base64")}`;
  } catch {
    return null;
  }
}

/** L'affiche d'une œuvre, si elle vient du catalogue (relayé par notre serveur), en PNG réduit. */
async function afficheDe(c: CandidatDTO | undefined, largeur: number, hauteur: number): Promise<string | null> {
  if (!c || c.genre !== "oeuvre" || !c.oeuvre.affiche) return null;
  try {
    const adresse = new URL(c.oeuvre.affiche.url, "http://local");
    if (adresse.pathname !== "/api/catalogue/image") return null;
    const image = await imageAServir(adresse.searchParams.get("u"));
    if (!image) return null;
    const png = await sharp(Buffer.from(image.octets)).resize({ width: largeur, height: hauteur, fit: "cover" }).png().toBuffer();
    return `data:image/png;base64,${png.toString("base64")}`;
  } catch {
    return null;
  }
}

function teinte(titre: string): number {
  let h = 0;
  for (const c of titre) h = (h * 31 + c.charCodeAt(0)) | 0;
  return Math.abs(h) % 360;
}

/** Sans affiche : le titre en gros au milieu, sa taille selon sa longueur (le PO, 17/12). */
function Vignette({ src, titre, l, h, rayon = 10 }: { src: string | null; titre: string; l: number; h: number; rayon?: number }) {
  if (src) return <img alt="" src={src} width={l} height={h} style={{ borderRadius: rayon, objectFit: "cover" }} />;
  const t = teinte(titre);
  const texte = texteSur(titre, 40);
  const taille = Math.round(l / (texte.length <= 8 ? 4.6 : texte.length <= 22 ? 6.4 : 8.5));
  return (
    <div
      style={{
        width: l,
        height: h,
        borderRadius: rayon,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        padding: Math.round(l / 10),
        color: "#fff",
        fontSize: Math.max(14, taille),
        fontWeight: 700,
        lineHeight: 1,
        letterSpacing: "-0.03em",
        overflow: "hidden",
        backgroundImage: `linear-gradient(160deg, hsl(${t} 55% 46%), hsl(${(t + 40) % 360} 60% 22%))`,
      }}
    >
      {l >= 90 ? texte : ""}
    </div>
  );
}

export async function imageRecap(r: Recit, carte: string | null = null, entetes: Record<string, string> = {}): Promise<ImageResponse> {
  const chs = r.chapitres;
  const theme = carte ? chs.find((c) => c.id === carte && c.carte?.length) : undefined;
  const couleur = COULEURS[theme?.couleur ?? "jaune"];
  const portrait = r.membre ? portraitFigurine(r.membre.figurine, 256) : null;
  const fichierTete = portrait ? sansVersion(portrait) : null;
  const imageTete = fichierTete && /^\/bande\/portraits\/[a-z]+-256\.webp$/.test(fichierTete) ? await pngDePublic(fichierTete.slice(1), 140) : null;
  const tetesBande = r.membre ? [] : (await Promise.all(["gobelin", "nain", "gorille"].map((t) => pngDePublic(`bande/tetes/${t}.webp`, 120)))).filter((x): x is string => x !== null);
  const initiale = texteSur((r.membre?.nomAffiche.trim()[0] ?? "?").toUpperCase(), 1) || "?";

  const entete = (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 36, color: couleur.ink2 }}>
      <div style={{ display: "flex" }}>{texteSur(theme ? `${r.auteur} · ${r.annee}` : r.auteur, 34)}</div>
      {tetesBande.length ? (
        <div style={{ display: "flex" }}>
          {tetesBande.map((t, i) => (
            <img key={i} alt="" src={t} width={120} height={120} style={{ marginLeft: i ? -36 : 0 }} />
          ))}
        </div>
      ) : imageTete ? (
        <div style={{ display: "flex", position: "relative", width: 130, height: 130 }}>
          <div style={{ position: "absolute", left: 13, top: 13, width: 104, height: 104, borderRadius: 52, background: couleur.plat }} />
          <img alt="" src={imageTete} width={130} height={130} style={{ position: "absolute", left: 0, top: 0 }} />
        </div>
      ) : (
        <div style={{ width: 110, height: 110, borderRadius: 55, background: couleur.ink, color: couleur.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 60 }}>{initiale}</div>
      )}
    </div>
  );
  const pied = (
    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 30, color: couleur.ink2, borderTop: `3px solid ${couleur.ink2}`, paddingTop: 24, marginTop: "auto" }}>
      <div style={{ display: "flex" }}>{texteSur(`${r.nomEdition} · La Commande du Minax`, 50)}</div>
      <div style={{ display: "flex" }}>lacommandeduminax.com</div>
    </div>
  );

  let corps;
  if (theme) {
    const [une, ...autres] = theme.carte as LigneCarte[];
    const [afficheUne, ...vignettes] = await Promise.all([afficheDe(une.c, 340, 510), ...autres.map((l) => afficheDe(l.c, 120, 120))]);
    const titreDe = (l: LigneCarte) => texteSur(l.c ? (nomDe(l.c) ?? "") : (l.texte ?? ""), 34);
    corps = (
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", fontSize: 130, lineHeight: 0.95, letterSpacing: -5, marginTop: 40 }}>{texteSur(theme.titreCarte ?? theme.nom, 24)}</div>
        <div style={{ display: "flex", alignItems: "flex-end", marginTop: 60 }}>
          <Vignette src={afficheUne} titre={titreDe(une)} l={340} h={510} rayon={16} />
          <div style={{ display: "flex", flexDirection: "column", marginLeft: 44, flex: 1 }}>
            <div style={{ display: "flex", fontSize: 34, color: couleur.ink2 }}>{texteSur(`${une.lib}${une.gagnant ? " · gagnant" : ""}`, 30)}</div>
            <div style={{ display: "flex", fontSize: 60, lineHeight: 1.05, marginTop: 10 }}>{titreDe(une)}</div>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", marginTop: 50 }}>
          {autres.map((l, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", marginBottom: 24 }}>
              {l.c ? <Vignette src={vignettes[i]} titre={titreDe(l)} l={120} h={120} /> : <div style={{ width: 120, height: 120, borderRadius: 10, background: couleur.plat, display: "flex" }} />}
              <div style={{ display: "flex", flexDirection: "column", marginLeft: 36, flex: 1 }}>
                <div style={{ display: "flex", fontSize: 30, color: couleur.ink2 }}>{texteSur(`${l.lib}${l.gagnant ? " · gagnant" : ""}`, 30)}</div>
                <div style={{ display: "flex", fontSize: 46, lineHeight: 1.1 }}>{titreDe(l)}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  } else {
    const a = { ...r.annuel, themes: themesAnnee(chs) };
    const affiches = await Promise.all(a.themes.map((t) => afficheDe(t.ligne.c, 280, 420)));
    corps = (
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", fontSize: 150, lineHeight: 0.95, letterSpacing: -6, marginTop: 40 }}>{texteSur(r.titre, 22)}</div>
        <div style={{ display: "flex", alignItems: "flex-end", marginTop: 50 }}>
          {a.chiffre && <div style={{ display: "flex", fontSize: 150, lineHeight: 0.85, letterSpacing: -6, marginRight: 40 }}>{texteSur(a.chiffre, 8)}</div>}
          <div style={{ display: "flex", flexDirection: "column", fontSize: 42, color: couleur.ink2, lineHeight: 1.2 }}>
            {a.mot && <div style={{ display: "flex" }}>{texteSur(a.mot, 26)}</div>}
            {a.ligne && <div style={{ display: "flex" }}>{texteSur(a.ligne, 26)}</div>}
          </div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", marginTop: 70 }}>
          {a.themes.map((t, i) => (
            <div key={t.id} style={{ display: "flex", flexDirection: "column", width: 280, marginRight: i % 3 === 2 ? 0 : 36, marginBottom: 36 }}>
              {t.ligne.c ? <Vignette src={affiches[i]} titre={texteSur(nomDe(t.ligne.c) ?? "", 30)} l={280} h={420} /> : <div style={{ width: 280, height: 420, borderRadius: 10, background: couleur.plat, display: "flex" }} />}
              <div style={{ display: "flex", fontSize: 32, marginTop: 12 }}>{texteSur(t.court, 20)}</div>
            </div>
          ))}
          {a.themes.length === 0 && <div style={{ display: "flex", fontSize: 40, color: couleur.ink2 }}>Tes thèmes s&apos;ajouteront ici.</div>}
        </div>
      </div>
    );
  }

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: couleur.bg, color: couleur.ink, padding: "100px 84px 72px" }}>
        {entete}
        {corps}
        {pied}
      </div>
    ),
    { width: LARGEUR, height: HAUTEUR, headers: entetes },
  );
}
