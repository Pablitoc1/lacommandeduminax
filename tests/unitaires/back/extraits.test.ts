/** Extraits musicaux (Deezer) : quelles clés et quelles adresses sont acceptées, quel titre est choisi, rien n'est gardé. */
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { adresseExtraitAcceptee, cleDepuisLien, decouperCle, relayerExtrait, trouverExtrait, viderExtraits } from "@/server/catalogue/extraits";
import { viderQuotas } from "@/server/catalogue/http";

beforeAll(() => {
  process.env.CATALOGUE_EXTERNE = "oui";
});
afterEach(() => {
  vi.unstubAllGlobals();
  viderExtraits();
  viderQuotas();
});
afterAll(() => {
  process.env.CATALOGUE_EXTERNE = "non";
});

const json = (corps: unknown) => new Response(JSON.stringify(corps), { headers: { "content-type": "application/json" } });

describe("extraits musicaux", () => {
  it("n'accepte que les clés Deezer de musique", () => {
    expect(decouperCle("deezer:son:3135556")).toEqual({ genre: "son", id: "3135556" });
    expect(decouperCle("deezer:artiste:27")).toEqual({ genre: "artiste", id: "27" });
    expect(decouperCle("deezer:album:302127")).toEqual({ genre: "album", id: "302127" });
    for (const mauvaise of ["anilist:anime:1", "deezer:son:abc", "deezer:son:1/../2", "libre:x", "", null]) expect(decouperCle(mauvaise)).toBeNull();
  });

  it("retrouve la fiche Deezer d'une suggestion par son lien", () => {
    expect(cleDepuisLien("https://www.deezer.com/track/3135556")).toBe("deezer:son:3135556");
    expect(cleDepuisLien("https://www.deezer.com/fr/album/302127?utm=x")).toBe("deezer:album:302127");
    expect(cleDepuisLien("https://www.deezer.com/artist/27")).toBe("deezer:artiste:27");
    for (const mauvais of ["http://www.deezer.com/track/1", "https://deezer.com.evil.fr/track/1", "https://www.deezer.com/playlist/1", "https://www.deezer.com/track/12abc", null]) expect(cleDepuisLien(mauvais)).toBeNull();
  });

  it("ne cherche pas de fiche pour une clé qui n'est ni Deezer ni une suggestion musicale", async () => {
    const appel = vi.fn();
    vi.stubGlobal("fetch", appel);
    for (const cle of ["libre:x", "anilist:anime:1", "manuel:film:dune", ""]) expect(await trouverExtrait(cle)).toBeNull();
    expect(appel).not.toHaveBeenCalled();
  });

  it("n'accepte que les serveurs d'extraits de Deezer, en https", () => {
    expect(adresseExtraitAcceptee("https://cdnt-preview.dzcdn.net/api/1/1/a/b/c/0/abc.mp3?hdnea=exp=1")).not.toBeNull();
    expect(adresseExtraitAcceptee("https://cdns-preview-d.dzcdn.net/stream/c-abc-3.mp3")).not.toBeNull();
    for (const mauvaise of ["http://cdnt-preview.dzcdn.net/a.mp3", "https://exemple.com/a.mp3", "https://cdnt-preview.dzcdn.net:8443/a.mp3", "https://x@cdnt-preview.dzcdn.net/a.mp3", "https://cdnt-preview.dzcdn.net.exemple.com/a.mp3"])
      expect(adresseExtraitAcceptee(mauvaise)).toBeNull();
  });

  it("un artiste : son titre le plus connu ; un album : son titre le plus écouté", async () => {
    const appels: string[] = [];
    vi.stubGlobal("fetch", async (url: string) => {
      appels.push(url);
      if (url.includes("/artist/27/top")) return json({ data: [{ title: "One More Time", preview: "https://cdnt-preview.dzcdn.net/top.mp3", artist: { name: "Daft Punk" } }] });
      if (url.includes("/album/302127/tracks"))
        return json({ data: [{ title: "Aerodynamic", rank: 10, preview: "https://cdnt-preview.dzcdn.net/b.mp3" }, { title: "Digital Love", rank: 90, preview: "https://cdnt-preview.dzcdn.net/c.mp3" }] });
      return json({ error: { code: 800 } });
    });
    expect(await trouverExtrait("deezer:artiste:27")).toMatchObject({ titre: "One More Time", artiste: "Daft Punk" });
    expect(await trouverExtrait("deezer:album:302127")).toMatchObject({ titre: "Digital Love" });
    // L'adresse est gardée quelques minutes en mémoire : pas de deuxième appel à Deezer.
    await trouverExtrait("deezer:artiste:27");
    expect(appels.filter((u) => u.includes("/artist/27/top"))).toHaveLength(1);
    expect(await trouverExtrait("deezer:son:1")).toBeNull();
  });

  it("relaie le son et la plage demandée, refuse tout ce qui n'est pas du son", async () => {
    let plage: string | undefined;
    vi.stubGlobal("fetch", async (_url: string, init: RequestInit) => {
      plage = (init.headers as Record<string, string>).Range;
      return new Response(new Uint8Array([1, 2, 3]), { status: 206, headers: { "content-type": "audio/mpeg", "content-length": "3", "content-range": "bytes 0-2/100" } });
    });
    const r = await relayerExtrait("https://cdnt-preview.dzcdn.net/a.mp3", "bytes=0-2");
    expect(plage).toBe("bytes=0-2");
    expect(r?.status).toBe(206);
    expect(r?.headers.get("content-range")).toBe("bytes 0-2/100");
    expect(r?.headers.get("cache-control")).toContain("private");

    vi.stubGlobal("fetch", async () => new Response("<html>", { headers: { "content-type": "text/html" } }));
    expect(await relayerExtrait("https://cdnt-preview.dzcdn.net/a.mp3", null)).toBeNull();
    expect(await relayerExtrait("https://exemple.com/a.mp3", null)).toBeNull();
  });
});
