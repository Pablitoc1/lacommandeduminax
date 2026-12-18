/**
 * Récaps en cartes (chantier F, `docs/design/recap/v3/parcours.md`) : les règles que tout paquet respecte.
 * Le secret des réponses perso, un seul affichage de l'édition par carte, le vocabulaire, avant / après la cérémonie.
 *
 * Elles tournent sur les exemples du contrat (`src/lib/cartes/exemple.ts`) et, dès que le calcul existe
 * (chantier C : `paquetPerso` et `paquetTous` exportés depuis `src/lib/cartes/`), sur le vrai calcul.
 * Les tests du calcul lui-même sont dans `cartes-calcul.test.ts` (fil du calcul).
 */
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { paquetExemple } from "@/lib/cartes/exemple";
import type { PalmaresDTO, PaquetDTO, RecapDTO } from "@/lib/types";
import { MA_PREDICTION, MON_MOT, palmaresTest, recapTest } from "./cartes/donnees";
import { occurrences, problemesPaquet } from "./cartes/regles";

// Le calcul du chantier C, s'il est déjà là : cherché dans tous les modules de src/lib/cartes/.
type Calcul = { paquetPerso?: (r: RecapDTO) => PaquetDTO; paquetTous?: (p: PalmaresDTO) => PaquetDTO };
const dossier = join(process.cwd(), "src", "lib", "cartes");
const calcul: Calcul = {};
for (const f of readdirSync(dossier).filter((f) => /\.tsx?$/.test(f) && !f.startsWith("exemple"))) {
  const m = (await import(/* @vite-ignore */ join(dossier, f))) as Calcul;
  calcul.paquetPerso ??= m.paquetPerso;
  calcul.paquetTous ??= m.paquetTous;
}

describe("les règles des paquets attrapent ce qu'elles doivent", () => {
  // Chaque règle doit échouer sur un paquet abîmé exprès, sinon elle ne protège rien.
  const abime = (etat: "avant" | "apres" | "tous", f: (p: PaquetDTO) => void) => {
    const p = structuredClone(paquetExemple(etat));
    f(p);
    return problemesPaquet(p, etat).join("\n");
  };
  const carte = (p: PaquetDTO, id: string) => p.cartes.find((c) => c.id === id)!;

  it("l'année ou l'édition répétée dans le titre d'une carte", () => {
    expect(abime("avant", (p) => (carte(p, "top").titre = "Mon top 2026"))).toMatch(/top : le titre « Mon top 2026 » répète l'édition/);
    expect(abime("tous", (p) => (carte(p, "musique").titre = "Musique 2025"))).toMatch(/répète l'édition/);
    expect(abime("avant", (p) => (carte(p, "musique").titre = "Ma 2e édition"))).toMatch(/répète l'édition/);
    expect(abime("avant", (p) => (carte(p, "global").nom = "The Jungles"))).toMatch(/global : le nom « The Jungles » répète l'édition/);
  });

  it("les mots refusés", () => {
    expect(abime("avant", (p) => (carte(p, "predictions").titre = "Mes paris"))).toMatch(/« paris »/);
    expect(abime("tous", (p) => (p.sousTitre = "Le récap de la bande"))).toMatch(/« la bande »/);
  });

  it("une réponse secrète montrée sans cadenas quelque part", () => {
    expect(abime("avant", (p) => (carte(p, "annee").lignes[0].secret = false))).toMatch(/« Résilience » est secret ailleurs mais pas ici/);
    expect(abime("avant", (p) => (p.ticket.sections[0].lignes[1].secret = false))).toMatch(/ticket · L'année : « Résilience »/);
  });

  it("avant la cérémonie : la suite ouverte, un résultat ou un autre membre", () => {
    expect(abime("avant", (p) => (carte(p, "suite").fermee = false))).toMatch(/« La suite » doit être là, fermée/);
    expect(abime("avant", (p) => (carte(p, "musique").lignes[0].oeuvre!.autres = 2))).toMatch(/montre un résultat/);
    expect(abime("avant", (p) => (p.ticket.sections[1].lignes[0].marque = { texte: "Gagnant", or: true }))).toMatch(/ticket montre un résultat/);
  });

  it("après la cérémonie : la nouvelle carte doit arriver face cachée, et elle seule", () => {
    expect(abime("apres", (p) => (carte(p, "autres").nouvelle = false))).toMatch(/face cachée/);
    expect(abime("apres", (p) => (carte(p, "musique").nouvelle = true))).toMatch(/musique : seule « Toi et les autres »/);
  });

  it("la structure : plus de 3 lignes, carte de l'année pas en dernier, identifiant inconnu", () => {
    expect(abime("avant", (p) => carte(p, "musique").lignes.push(...carte(p, "musique").lignes))).toMatch(/lignes \(3 au plus/);
    expect(abime("avant", (p) => p.cartes.push(p.cartes.shift()!))).toMatch(/doit être la dernière/);
    expect(abime("tous", (p) => (carte(p, "series").id = "series-2025"))).toMatch(/hors du contrat/);
  });
});

describe("les paquets d'exemple du contrat respectent les règles", () => {
  for (const etat of ["avant", "apres", "tous"] as const)
    it(etat, () => {
      expect(problemesPaquet(paquetExemple(etat), etat)).toEqual([]);
    });

  it("le mot de l'année est secret partout dans mon récap", () => {
    const vus = occurrences(paquetExemple("avant"), "Résilience");
    expect(vus.length).toBeGreaterThanOrEqual(3);
    expect(vus.filter((v) => !v.secret)).toEqual([]);
  });
});

describe.skipIf(!calcul.paquetPerso)("mon récap calculé (paquetPerso)", () => {
  const perso = (apres: boolean) => calcul.paquetPerso!(recapTest(apres));

  for (const apres of [false, true])
    describe(apres ? "après la cérémonie" : "avant la cérémonie", () => {
      it("respecte les règles", () => {
        expect(problemesPaquet(perso(apres), apres ? "apres" : "avant")).toEqual([]);
      });

      it("mon mot et ma prédiction sont marqués secrets partout où ils apparaissent", () => {
        const p = perso(apres);
        for (const secret of [MON_MOT, MA_PREDICTION]) {
          const vus = occurrences(p, secret);
          expect(vus.length, `« ${secret} » doit être dans le récap`).toBeGreaterThan(0);
          expect(vus.filter((v) => !v.secret), `« ${secret} » sans cadenas`).toEqual([]);
        }
      });

      it("signe de mon pseudo, pour l'édition demandée", () => {
        const p = perso(apres);
        expect(p.source).toBe("recap");
        expect(p.membre?.compteId).toBe("test-gorille");
        expect(p.editionId).toBe("test-2026");
        expect(p.annee).toBe(2026);
        expect(p.numero).toBe(2);
      });
    });

  it("avant la cérémonie, aucun autre membre n'apparaît", () => {
    expect(JSON.stringify(perso(false))).not.toContain("test-chat");
  });

  it("le thème « Top 2026 » ne donne pas une carte titrée avec l'année", () => {
    const top = perso(false).cartes.find((c) => c.id === "top");
    expect(top, "la carte Top").toBeDefined();
    expect(top!.titre).not.toMatch(/2026/);
  });

  it("un récap sans réponse dans un thème n'a pas de carte pour ce thème", () => {
    const r = recapTest(false);
    r.reponses = r.reponses.filter((x) => x.question.theme !== "Séries");
    expect(calcul.paquetPerso!(r).cartes.map((c) => c.id)).not.toContain("series");
  });
});

describe.skipIf(!calcul.paquetTous)("le récap de tout le monde calculé (paquetTous)", () => {
  it("respecte les règles", () => {
    expect(problemesPaquet(calcul.paquetTous!(palmaresTest()), "tous")).toEqual([]);
  });

  it("ne nomme jamais l'auteur d'une réponse secrète", () => {
    const p = calcul.paquetTous!(palmaresTest());
    expect(p.membre).toBeNull();
    expect(JSON.stringify(p)).not.toMatch(/test-gorille|test-chat/);
  });
});

if (!calcul.paquetPerso || !calcul.paquetTous)
  it.todo("vrai calcul des cartes : s'active tout seul quand paquetPerso et paquetTous sont exportés de src/lib/cartes/ (chantier C)");
