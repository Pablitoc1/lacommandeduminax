/** La lucarne (docs/design/lucarne/README.md) : les règles du match, le tournoi, les images du duel. */
import { afterEach, describe, expect, it, vi } from "vitest";
import { creerManette, creerSuivi, emballer, type ImageMatch } from "@/lib/lucarne/duel";
import { creerIA, creerMatch, FIGURINES, IDS_FIGURINES, PAS, pas, TERRAIN, type Match } from "@/lib/lucarne/regles";
import { adversairesDe, NB_TOURS, niveauDuTour, pointsMax, pointsVictoire, tourPlausible } from "@/lib/lucarne/tournoi";

/** Un hasard rejouable : les ordinateurs tirent au sort leurs gestes, et un match peut sinon durer plus que `max` (but en or). */
function hasardFixe(graine: number) {
  let a = graine >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Joue un match entre deux ordinateurs jusqu'au bout (but en or compris), au plus `max` secondes. */
function jouer(m: Match, max = 240) {
  for (let t = 0; t < max && !m.fini; t += PAS) pas(m, PAS);
  return m;
}

describe("le match", () => {
  afterEach(() => vi.restoreAllMocks());

  it("neuf figurines, chacune avec un surnom, un pouvoir et des mesures", () => {
    expect(FIGURINES.map((f) => f.id)).toEqual([...IDS_FIGURINES]);
    for (const f of FIGURINES) {
      expect(f.nom).toMatch(/^(Le |L')/);
      expect(f.pouvoir.length).toBeGreaterThan(0);
    }
  });

  it("deux ordinateurs jouent un match jusqu'au bout, sans sortir du terrain ni casser les nombres", () => {
    vi.spyOn(Math, "random").mockImplementation(hasardFixe(2026));
    for (const [a, b] of [["nain", "gorille"], ["chat", "parrain"], ["randonneur", "durag"], ["ours", "coureur"], ["gobelin", "nain"]] as const) {
      const m = creerMatch(a, b);
      m.joueurs[0].ia = creerIA(0.6);
      m.joueurs[1].ia = creerIA(0.6);
      jouer(m);
      expect(m.fini, `${a} contre ${b}`).toBe(true);
      expect(m.joueurs[0].buts).not.toBe(m.joueurs[1].buts);
      for (const p of m.joueurs) {
        expect(Number.isFinite(p.x) && Number.isFinite(p.y)).toBe(true);
        expect(p.x).toBeGreaterThanOrEqual(-TERRAIN.PROF - 1);
        expect(p.x).toBeLessThanOrEqual(TERRAIN.L + TERRAIN.PROF + 1);
      }
    }
  });

  it("le ballon ne reste jamais coincé entre deux joueurs qui poussent", () => {
    for (const [a, b] of [["nain", "ours"], ["gorille", "chat"], ["gobelin", "parrain"]] as const) {
      const m = creerMatch(a, b);
      m.etat = "jeu";
      const [ja, jb] = m.joueurs;
      ja.x = 8; jb.x = 10;
      m.ballons[0].x = 9; m.ballons[0].y = 0.4; m.ballons[0].vx = 0; m.ballons[0].vy = 0;
      let coince = 0, pire = 0, sorti = false;
      for (let t = 0; t < 3; t += PAS) {
        // Chacun pousse vers l'autre, sans sauter ni frapper.
        ja.entree.d = true; jb.entree.g = true;
        pas(m, PAS);
        const bl = m.ballons[0];
        const entre = (bl.x - ja.x) * (bl.x - jb.x) < 0 && bl.y < 1.5;
        coince = entre ? coince + PAS : 0;
        pire = Math.max(pire, coince);
        if (bl.y > 2.5) sorti = true;
      }
      expect(sorti, `${a} contre ${b}`).toBe(true);
      expect(pire, `${a} contre ${b}`).toBeLessThan(0.6);
    }
  });

  it("un ballon posé sur le toit d'une cage roule et retombe en jeu", () => {
    for (const [x, cote] of [[-0.9, 1], [TERRAIN.L + 0.9, -1]] as const) {
      const m = creerMatch("nain", "ours");
      m.etat = "jeu";
      m.joueurs[0].x = 6; m.joueurs[1].x = 12;
      const b = m.ballons[0];
      b.x = x; b.y = TERRAIN.BUT + b.r + 0.07; b.vx = 0; b.vy = 0;
      for (let t = 0; t < 2.5; t += PAS) pas(m, PAS);
      expect((m.ballons[0].x - (cote > 0 ? 0 : TERRAIN.L)) * cote, `toit ${cote > 0 ? "gauche" : "droit"}`).toBeGreaterThan(0.3);
    }
  });

  it("le pouvoir se recharge, et part quand on appuie", () => {
    const m = creerMatch("gorille", "ours");
    for (let t = 0; t < 40; t += PAS) pas(m, PAS);
    const g = m.joueurs[0];
    expect(g.jauge).toBe(1);
    g.entree.pouvoir = true;
    pas(m, PAS);
    expect(g.jauge).toBeLessThan(1);
  });
});

describe("le tournoi", () => {
  it("huit adversaires, jamais soi-même, de plus en plus forts", () => {
    for (const id of IDS_FIGURINES) {
      const adv = adversairesDe(id);
      expect(adv).toHaveLength(NB_TOURS);
      expect(adv).not.toContain(id);
    }
    expect(niveauDuTour(7)).toBeGreaterThan(niveauDuTour(0));
  });

  it("accepte un vrai tour gagné, refuse ce qui ne peut pas arriver", () => {
    const ok = { figurine: "nain" as const, tour: 2, points: pointsVictoire(0, 1) + pointsVictoire(1, 2) + pointsVictoire(2, 1), buts: 3, encaisses: 2, duree: 64 };
    expect(tourPlausible(ok)).toBe(true);
    expect(tourPlausible({ ...ok, buts: 1, encaisses: 2 })).toBe(false);
    expect(tourPlausible({ ...ok, points: pointsMax(2) + 1 })).toBe(false);
    expect(tourPlausible({ ...ok, tour: NB_TOURS })).toBe(false);
    expect(tourPlausible({ ...ok, duree: 5 })).toBe(false);
  });
});

describe("le duel", () => {
  it("l'image envoyée ne garde que l'état du match, et l'écran dessine entre deux images", () => {
    const m = creerMatch("chat", "nain");
    m.joueurs[0].ia = creerIA(0.5);
    const texte = emballer(m, 1000, [{ type: "sifflet" }]);
    expect(texte).not.toContain('"pouvoir":"');
    const i1 = JSON.parse(texte) as ImageMatch;
    expect(i1.s.joueurs[0]).not.toHaveProperty("ia");
    expect(i1.e).toEqual([{ type: "sifflet" }]);
    m.joueurs[0].x += 2;
    const i2 = JSON.parse(emballer(m, 1100, [])) as ImageMatch;

    const suivi = creerSuivi("chat", "nain");
    suivi.recevoir(i1, 1000);
    suivi.recevoir(i2, 1100);
    const x1 = i1.s.joueurs[0].x;
    const vu = suivi.match(1100 + 70 - 50)!;
    expect(vu.joueurs[0].x).toBeCloseTo(x1 + 1, 5);
    expect(vu.joueurs[0].f.id).toBe("chat");
    expect(suivi.evenements()).toEqual([{ type: "sifflet" }]);
    expect(suivi.evenements()).toEqual([]);
  });

  it("la manette compte les appuis, même très courts", () => {
    const envois: { appuis: number[]; saut: boolean }[] = [];
    const manette = creerManette((e) => envois.push(e));
    const vide = { g: false, d: false, saut: false, frappe: false, pouvoir: false };
    manette({ ...vide, saut: true });
    manette(vide);
    manette({ ...vide, saut: true });
    expect(envois.map((e) => e.appuis[0])).toEqual([1, 1, 2]);
    expect(envois[1].saut).toBe(false);
  });
});
