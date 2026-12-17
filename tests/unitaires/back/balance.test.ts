/** La balance (docs/briefs/la-balance.md) : le moteur des salons, en mémoire. Points, secret de la cible, têtes cachées, minuteurs, hôte. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { lireCode, points, pointsBalance, texteSecondes, type VueSalon } from "@/lib/balance";
import * as m from "@/server/salons/moteur";

const CARTES = Array.from({ length: 30 }, (_, i) => ({ gauche: `Gauche ${i}`, droite: `Droite ${i}` }));
const qui = (nom: string, figurine = "nain") => ({ nom, figurine, compteId: null, admin: false });

describe("règles pures", () => {
  it("compte 4, 3, 2 ou 0 point selon la distance", () => {
    expect(points(50, 50)).toBe(4);
    expect(points(53, 50)).toBe(4);
    expect(points(57, 50)).toBe(3);
    expect(points(38, 50)).toBe(2);
    expect(points(37, 50)).toBe(0);
  });
  it("donne à la balance la moyenne arrondie des autres", () => {
    expect(pointsBalance([4, 3, 2, 0, 2])).toBe(2);
    expect(pointsBalance([4, 3])).toBe(4);
    expect(pointsBalance([])).toBe(0);
  });
  it("lit un code tapé n'importe comment", () => {
    expect(lireCode(" k b-a b ")).toBe("KBAB");
    expect(lireCode("KBA")).toBeNull();
    expect(lireCode("KBIO")).toBeNull();
  });
  it("écrit les minuteurs", () => {
    expect(texteSecondes(45)).toBe("45");
    expect(texteSecondes(90)).toBe("1:30");
    expect(texteSecondes(-3)).toBe("0");
  });
});

describe("moteur des salons", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    m.fournirClassiques(CARTES);
  });
  afterEach(() => {
    m._toutFermer();
    vi.useRealTimers();
  });

  /** Un salon avec n joueurs connectés (flux ouverts) ; renvoie le code et les dernières vues reçues. */
  function salon(n: number) {
    const code = m.creerSalon(0);
    const vues = new Map<string, VueSalon>();
    const jetons = Array.from({ length: n }, (_, i) => `jeton-${i}`);
    for (const [i, j] of jetons.entries()) {
      m.rejoindre(code, j, qui(`Joueur ${i}`));
      m.ecouter(code, j, (v) => vues.set(j, v));
    }
    return { code, jetons, vues, vue: (j: string) => m._vue(code, j) };
  }

  it("fait de la première personne l'hôte, et retrouve un joueur qui revient", () => {
    const { code, jetons, vue } = salon(2);
    const v = vue(jetons[0]);
    expect(v.joueurs.find((j) => j.id === v.moi)?.hote).toBe(true);
    const id = v.moi;
    expect(m.rejoindre(code, jetons[0], qui("Nouveau nom"))).toBe(id);
    expect(vue(jetons[1]).joueurs).toHaveLength(2);
  });

  it("réserve les réglages et le lancement à l'hôte, avec au moins 2 joueurs", () => {
    const { code, jetons, vue } = salon(1);
    expect(() => m.lancer(code, jetons[0], [])).toThrow(/au moins 2/);
    m.rejoindre(code, "autre", qui("Autre"));
    m.ecouter(code, "autre", () => {});
    expect(() => m.regler(code, "autre", { tours: 2 })).toThrow(m.ErreurSalon);
    m.regler(code, jetons[0], { tours: 2, tempsPose: 45, tetes: "visibles" });
    expect(vue("autre").reglages).toMatchObject({ tours: 2, tempsPose: 45, tetes: "visibles" });
    m.lancer(code, jetons[0], []);
    expect(vue("autre").manche?.total).toBe(4);
  });

  it("montre la cible à la balance seule, puis à tous à la révélation", () => {
    const { code, jetons, vue } = salon(3);
    m.lancer(code, jetons[0], []);
    const balance = vue(jetons[0]).manche!.balanceId;
    const jBalance = jetons.find((j) => vue(j).moi === balance)!;
    const devins = jetons.filter((j) => j !== jBalance);
    expect(vue(jBalance).manche!.cible).not.toBeNull();
    for (const d of devins) expect(vue(d).manche!.cible).toBeNull();
    m.donnerIndice(code, jBalance, { genre: "mot", texte: "Je suis en bas" });
    expect(vue(devins[0]).phase).toBe("poser");
    const cible = vue(jBalance).manche!.cible!;
    m.poser(code, devins[0], cible, true);
    expect(vue(devins[1]).phase).toBe("poser");
    m.poser(code, devins[1], cible > 50 ? 0 : 100, true);
    const v = vue(devins[1]);
    expect(v.phase).toBe("revele");
    expect(v.manche!.cible).toBe(cible);
    const pts = Object.fromEntries(v.joueurs.map((j) => [j.id, j.points]));
    expect(pts[vue(devins[0]).moi]).toBe(4);
    expect(pts[vue(devins[1]).moi]).toBe(0);
    expect(pts[balance]).toBe(2);
  });

  it("cache les têtes des autres tant que tout le monde n'a pas posé (réglage par défaut)", () => {
    const { code, jetons, vue } = salon(3);
    m.lancer(code, jetons[0], []);
    const balance = vue(jetons[0]).manche!.balanceId;
    const jBalance = jetons.find((j) => vue(j).moi === balance)!;
    const [a, b] = jetons.filter((j) => j !== jBalance);
    m.donnerIndice(code, jBalance, { genre: "membre", figurine: "gobelin" });
    m.bouger(code, a, 30);
    m.poser(code, a, 31, true);
    const vb = vue(b);
    const ja = vb.joueurs.find((j) => j.id === vue(a).moi)!;
    expect(ja.pose).toBe(true);
    expect(ja.position).toBeNull();
    expect(vue(jBalance).joueurs.find((j) => j.id === ja.id)!.position).toBeNull();
    expect(vue(a).joueurs.find((j) => j.id === ja.id)!.position).toBe(31);
  });

  it("montre les têtes en direct quand le salon le règle", () => {
    const { code, jetons, vue } = salon(3);
    m.regler(code, jetons[0], { tetes: "visibles" });
    m.lancer(code, jetons[0], []);
    const balance = vue(jetons[0]).manche!.balanceId;
    const jBalance = jetons.find((j) => vue(j).moi === balance)!;
    const [a, b] = jetons.filter((j) => j !== jBalance);
    m.donnerIndice(code, jBalance, { genre: "mot", texte: "Indice" });
    m.bouger(code, a, 42);
    expect(vue(b).joueurs.find((j) => j.id === vue(a).moi)!.position).toBe(42);
  });

  it("révèle à la fin du temps pour poser, et passe une manche sans indice", () => {
    const { code, jetons, vue } = salon(2);
    m.regler(code, jetons[0], { tempsIndice: 30, tempsPose: 20 });
    m.lancer(code, jetons[0], []);
    const v = vue(jetons[0]);
    const jBalance = jetons.find((j) => vue(j).moi === v.manche!.balanceId)!;
    expect(v.manche!.finLe).not.toBeNull();
    vi.advanceTimersByTime(31_000);
    expect(vue(jetons[0]).phase).toBe("revele");
    expect(vue(jetons[0]).manche!.passee).toBe(true);
    expect(vue(jetons[0]).joueurs.every((j) => j.score === 0)).toBe(true);
    m.suivante(code, jetons[0]);
    const jBalance2 = jetons.find((j) => vue(j).moi === vue(jetons[0]).manche!.balanceId)!;
    expect(jBalance2).not.toBe(jBalance);
    m.donnerIndice(code, jBalance2, { genre: "mot", texte: "Vite" });
    vi.advanceTimersByTime(21_000);
    expect(vue(jetons[0]).phase).toBe("revele");
    m.suivante(code, jetons[0]);
    expect(vue(jetons[0]).phase).toBe("fin");
  });

  it("joue chaque balance une fois par tour, sans répéter de carte", () => {
    const { code, jetons, vue } = salon(3);
    m.regler(code, jetons[0], { tours: 2 });
    m.lancer(code, jetons[0], []);
    const balances: string[] = [];
    const cartes = new Set<string>();
    for (let i = 0; i < 6; i++) {
      const v = vue(jetons[0]);
      balances.push(v.manche!.balanceId);
      cartes.add(v.manche!.carte.gauche);
      m.passer(code, jetons[0]);
      m.suivante(code, jetons[0]);
    }
    expect(vue(jetons[0]).phase).toBe("fin");
    expect(new Set(balances).size).toBe(3);
    expect(balances.slice(0, 3).sort()).toEqual(balances.slice(3).sort());
    expect(cartes.size).toBe(6);
  });

  it("joue d'abord les cartes perso ajoutées dans le salon", () => {
    const { code, jetons, vue } = salon(2);
    m.ajouterCarte(code, jetons[1], { gauche: "Perso", droite: "Carte" }, null, 0);
    expect(vue(jetons[0]).ajoutees[0]).toMatchObject({ gauche: "Perso", par: "Joueur 1", gardee: false, peutRetirer: true });
    expect(vue(jetons[1]).ajoutees[0].peutRetirer).toBe(true);
    m.regler(code, jetons[0], { classiques: false, nosCartes: false });
    m.lancer(code, jetons[0], []);
    expect(vue(jetons[0]).manche!.carte).toEqual({ gauche: "Perso", droite: "Carte" });
  });

  it("passe la main quand l'hôte disparaît, et ferme le salon vide", () => {
    const code = m.creerSalon(0);
    m.rejoindre(code, "a", qui("A"));
    m.rejoindre(code, "b", qui("B"));
    const fin = m.ecouter(code, "a", () => {});
    m.ecouter(code, "b", () => {});
    fin();
    vi.advanceTimersByTime(5_000);
    expect(m._vue(code, "b").joueurs.find((j) => j.nom === "A")!.enLigne).toBe(false);
    vi.advanceTimersByTime(21_000);
    expect(m._vue(code, "b").joueurs.find((j) => j.nom === "B")!.hote).toBe(true);
    m.quitter(code, "a");
    m.quitter(code, "b");
    expect(m.existe(code)).toBe(false);
  });

  it("refuse les gestes hors de leur moment ou de leur joueur", () => {
    const { code, jetons, vue } = salon(2);
    expect(() => m.donnerIndice(code, jetons[0], { genre: "mot", texte: "x" })).toThrow(/plus le moment/);
    m.lancer(code, jetons[0], []);
    const jBalance = jetons.find((j) => vue(j).moi === vue(jetons[0]).manche!.balanceId)!;
    const devin = jetons.find((j) => j !== jBalance)!;
    expect(() => m.donnerIndice(code, devin, { genre: "mot", texte: "x" })).toThrow(/pas toi/);
    m.donnerIndice(code, jBalance, { genre: "mot", texte: "x" });
    expect(() => m.poser(code, jBalance, 50, true)).toThrow(/ne poses pas/);
    expect(() => m.bouger(code, "inconnu", 50)).toThrow(/Rejoins/);
  });

  it("pousse les têtes qui glissent au plus toutes les 80 ms", () => {
    const { code, jetons, vues, vue } = salon(3);
    m.regler(code, jetons[0], { tetes: "visibles" });
    m.lancer(code, jetons[0], []);
    const jBalance = jetons.find((j) => vue(j).moi === vue(jetons[0]).manche!.balanceId)!;
    const [a, b] = jetons.filter((j) => j !== jBalance);
    m.donnerIndice(code, jBalance, { genre: "mot", texte: "x" });
    const avant = vues.get(b);
    m.bouger(code, a, 10);
    m.bouger(code, a, 20);
    expect(vues.get(b)).toBe(avant);
    vi.advanceTimersByTime(100);
    expect(vues.get(b)!.joueurs.find((j) => j.id === vue(a).moi)!.position).toBe(20);
  });
});
