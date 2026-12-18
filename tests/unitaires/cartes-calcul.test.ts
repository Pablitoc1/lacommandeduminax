/** Récaps en cartes, chantier C : le calcul des paquets (`src/lib/cartes/`), sans base. */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { paquetExemple, paquetPerso, paquetTous } from "@/lib/cartes";
import type { CandidatDTO, PalmaresDTO, PaquetDTO, RecapDTO, RecapReponseDTO, TypeOeuvre, TypeQuestion, Valeur } from "@/lib/types";

type Archive = { nom: string; numero: number; annee: number; themes: { nom: string; questions: { code: string; type: TypeQuestion; titre: string }[] }[]; resultats: Record<string, string[]> };
const archive: Archive = JSON.parse(readFileSync("db/editions/2025-the-jungles.json", "utf8"));

const edition = (annee: number, numero: number) => ({ id: `e${annee}`, nom: "The Jungles", numero, annee, origine: "site" as const, phase: "publiee" as const, calendrier: { dates: {}, lienCeremonie: null } });

/** Le palmarès de l'archive tel que le serveur le lit : des totaux sans chiffres, dans l'ordre du fichier. */
function palmares2025(): PalmaresDTO {
  return {
    edition: { ...edition(2025, 1), origine: "archive" },
    predictionsPrecedentes: null,
    resultats: archive.themes.flatMap((t) =>
      t.questions.map((q) => ({
        question: { id: q.code, code: q.code, theme: t.nom, titre: q.titre, aide: null, type: q.type, source: null, etape: "propositions" as const, maxChoix: 3, maxVote: 3, options: null, secrete: false, lAnDernier: null },
        nbReponses: 0,
        totaux: (archive.resultats[q.code] ?? []).map((libelle) => ({ libelle, nb: 0 })),
      })),
    ),
  };
}

const oeuvre = (titre: string, type: TypeOeuvre = "film"): CandidatDTO => ({ genre: "oeuvre", cle: `t:${titre}`, oeuvre: { cle: `t:${titre}`, type, titre, sousTitre: null, annee: null, affiche: null, aUnExtrait: false, url: null } });
function rep(code: string, theme: string, type: TypeQuestion, candidats: CandidatDTO[], valeur: Valeur | null = null, apres?: Partial<RecapReponseDTO>): RecapReponseDTO {
  return { question: { id: code, code, theme, titre: code, type, source: null }, candidats, valeur, ...apres };
}

function recap(apres: boolean): RecapDTO {
  const reponses = [
    rep("note", "Ton année", "note", [], { type: "note", note: 7 }),
    rep("mot", "Ton année", "mot", [], { type: "mot", texte: "Résilience" }),
    rep("take", "Ton année", "choix", [], { type: "choix", option: "Le cinéma est mort" }, apres ? { totaux: [{ option: "Le cinéma est mort", nb: 4 }] } : {}),
    rep("m-son", "Musique", "categorie", [oeuvre("Dai Dai", "son"), oeuvre("Memoria", "son")], null, apres ? { palmares: { rang: 1, gagnant: null }, autres: [4, 0] } : {}),
    rep("m-artiste", "Musique", "categorie", [oeuvre("Gazo", "artiste")], null, apres ? { palmares: { rang: 2, gagnant: null }, autres: [2] } : {}),
    rep("m-album", "Musique", "categorie", [oeuvre("Le Nord se souvient", "album")]),
    rep("m-boucle", "Musique", "oeuvre", [oeuvre("What You Want", "son")], { type: "oeuvre", candidats: [] }),
    rep("m-pire", "Musique", "categorie", [oeuvre("APT.", "son")]),
    rep("s-top", "Séries", "categorie", [oeuvre("The Boys", "serie")]),
    rep("f-nombre", "Cinéma", "choix", [], { type: "choix", option: "Entre 20 et 50" }),
    rep("p-film", "2027", "oeuvre", [oeuvre("Avengers: Secret Wars")], { type: "oeuvre", candidats: [] }),
    rep("pred", "2027", "mot", [], { type: "mot", texte: "GTA VI repoussé" }),
  ];
  const membre = { compteId: "c1", nomAffiche: "Gorille", figurine: "gorille" };
  return {
    edition: { ...edition(2026, 2), phase: apres ? "publiee" : "vote" },
    membre,
    reponses,
    compte: { reponses: reponses.length, questions: 40, choix: 9 },
    noteBande: apres ? 6.4 : null,
    bande: apres ? { enCommun: 83, plusPartage: { candidat: oeuvre("Dai Dai", "son"), question: "m-son", autres: 4 }, rienQuaMoi: { candidat: oeuvre("Memoria", "son"), question: "m-son", autres: 0 }, participants: 8 } : { enCommun: null, plusPartage: null, rienQuaMoi: null, participants: 0 },
    profil: { titre: "L'oreille d'or", theme: "Musique", defricheur: 40 },
    nommes: { miens: 5, propositions: 9 },
    gagnants: apres ? { vus: 2, categories: 19 } : null,
    apres,
    sonsBande: [],
    jumeau: apres ? { membre: { compteId: "c2", nomAffiche: "Chat", figurine: "chat" }, communs: 12 } : null,
  };
}

/** Les règles valables pour tout paquet. */
function reglesCommunes(p: PaquetDTO) {
  const texte = JSON.stringify(p);
  expect(texte).not.toMatch(/\bparis\b/i);
  expect(texte).not.toMatch(/la bande/i);
  expect(texte).not.toMatch(/2e édition|1re édition/);
  for (const c of p.cartes) {
    expect(c.lignes.length).toBeLessThanOrEqual(3);
    // Le titre ne répète pas l'année : elle est déjà en haut de la carte.
    expect(c.titre).not.toContain(String(p.annee));
  }
  expect(p.cartes.at(-1)?.id).toBe("global");
  expect(p.cartes.filter((c) => c.id === "global")).toHaveLength(1);
}

describe("paquet de tout le monde (archive 2025)", () => {
  const p = paquetTous(palmares2025());

  it("une carte par thème, l'année en premier, le récap en dernier", () => {
    reglesCommunes(p);
    expect(p.source).toBe("tous");
    expect(p.membre).toBeNull();
    expect(p.cartes.map((c) => c.id)).toEqual(["annee", "musique", "series", "anime", "cinema", "jeux", "culture", "top", "predictions", "global"]);
    expect(p.cartes.every((c) => !c.nouvelle && !c.fermee)).toBe(true);
  });

  it("sans classement : toutes les propositions en éventail, aucune marque de rang", () => {
    const musique = p.cartes.find((c) => c.id === "musique")!;
    expect(musique.heros?.type).toBe("eventail");
    if (musique.heros?.type === "eventail") expect(musique.heros.oeuvres.map((o) => o.candidat.genre === "oeuvre" && o.candidat.oeuvre.titre)).toEqual(archive.resultats["m-artiste"]);
    expect(JSON.stringify(p)).not.toContain("Gagnant");
  });

  it("l'année : la note et tous les mots", () => {
    const annee = p.cartes[0];
    expect(annee.heros).toMatchObject({ type: "chiffre", chiffre: "6,8", sur: "/10" });
    expect(annee.mots?.mots).toEqual(archive.resultats.mot);
  });

  it("le ticket reprend chaque proposition", () => {
    const nbArchive = archive.themes.flatMap((t) => t.questions).reduce((n, q) => n + (archive.resultats[q.code]?.length ?? 0), 0);
    const nbTicket = p.ticket.sections.reduce((n, s) => n + s.lignes.length, 0);
    expect(nbTicket).toBe(nbArchive);
    expect(p.ticket.sections.map((s) => s.nom)).toContain("Prédictions");
  });
});

describe("mon paquet", () => {
  it("avant la cérémonie : mes choix, la suite fermée, aucune marque", () => {
    const p = paquetPerso(recap(false));
    reglesCommunes(p);
    expect(p.cartes.map((c) => c.id)).toEqual(["annee", "musique", "series", "cinema", "predictions", "suite", "global"]);
    expect(p.cartes.find((c) => c.id === "suite")?.fermee).toBe(true);
    expect(p.cartes.some((c) => c.nouvelle)).toBe(false);
    expect(JSON.stringify(p.cartes)).not.toMatch(/Gagnant|Élu/);
    const musique = p.cartes.find((c) => c.id === "musique")!;
    expect(musique.heros).toMatchObject({ type: "oeuvre", libelle: "Son de l'année", sous: "Puis Memoria" });
    expect(musique.lignes.map((l) => l.libelle)).toEqual(["Artiste de l'année", "Album de l'année", "En boucle"]);
    expect(musique.details).toHaveLength(5);
  });

  it("les réponses secrètes portent le cadenas : le mot et les prédictions", () => {
    const p = paquetPerso(recap(false));
    const annee = p.cartes.find((c) => c.id === "annee")!;
    expect(annee.lignes.find((l) => l.texte === "Résilience")?.secret).toBe(true);
    expect(p.cartes.find((c) => c.id === "predictions")!.details.every((d) => d.secret)).toBe(true);
    expect(p.cartes.find((c) => c.id === "musique")!.lignes.every((l) => !l.secret)).toBe(true);
    expect(p.cartes.find((c) => c.id === "global")?.resume?.mot).toEqual({ libelle: "En un mot", texte: "Résilience", secret: true });
    expect(p.ticket.sections.flatMap((s) => s.lignes).filter((l) => l.secret).map((l) => l.valeur)).toEqual(["Résilience", "Avengers: Secret Wars", "GTA VI repoussé"]);
  });

  it("après la cérémonie : toi et les autres face cachée, les marques du palmarès, plus de suite", () => {
    const p = paquetPerso(recap(true));
    reglesCommunes(p);
    expect(p.cartes.map((c) => c.id)).toEqual(["annee", "autres", "musique", "series", "cinema", "predictions", "global"]);
    const autres = p.cartes.find((c) => c.id === "autres")!;
    expect(autres.nouvelle).toBe(true);
    expect(autres.heros).toMatchObject({ type: "tete", titre: "Chat", sous: "12 propositions en commun" });
    const musique = p.cartes.find((c) => c.id === "musique")!;
    expect(musique.heros).toMatchObject({ oeuvre: { marque: { texte: "Gagnant", or: true }, autres: 4 }, sous: "4 autres l'ont aussi proposé" });
    expect(musique.lignes[0].marque).toEqual({ texte: "2e", or: false });
    expect(p.cartes[0].lignes.find((l) => l.libelle === "take")?.marque).toEqual({ texte: "Élu", or: true });
    expect(p.cartes[0].heros).toMatchObject({ sous: "Tout le monde : 6,4 en moyenne" });
    expect(p.cartes.find((c) => c.id === "global")?.resume?.chiffres).toEqual(["9 propositions", "5 nommées", "2 gagnantes"]);
  });
});

describe("paquets d'exemple (pour construire l'écran)", () => {
  it.each(["avant", "apres", "tous"] as const)("%s respecte les règles communes", (quoi) => {
    reglesCommunes(paquetExemple(quoi));
  });
});
