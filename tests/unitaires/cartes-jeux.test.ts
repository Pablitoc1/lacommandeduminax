import { describe, expect, it } from "vitest";
import { cartesJeux } from "@/components/jeux/cartes";
import type { WidgetContratDTO } from "@/lib/contrat";

const vide: WidgetContratDTO = { contrat: null, aReconnaitre: null, aTrancher: null, eu: null, nbMissions: 0 };

describe("les cartes des jeux", () => {
  it("un visiteur ne voit pas le contrat ; La file, le nain, Dernier étage et La course du rat se jouent sans compte", () => {
    const cartes = cartesJeux({ connecte: false, contrat: null, tierlists: null });
    expect(cartes.map((c) => c.id)).toEqual(["balance", "tierlist", "file", "nain", "etage", "course"]);
    expect(cartes.find((c) => c.id === "file")).toMatchObject({ href: "/jouer/file", etat: "Créer un salon" });
    expect(cartes.find((c) => c.id === "nain")).toMatchObject({ href: "/jouer/nain", etat: "Défier" });
    expect(cartes.find((c) => c.id === "etage")).toMatchObject({ href: "/jouer/etage", etat: "Monter" });
    expect(cartes.at(-1)).toMatchObject({ href: "/jeux/course-du-rat", etat: "Courir" });
  });

  it("un membre voit le contrat ; sans mission dans la pile, il propose d'en écrire un", () => {
    const cartes = cartesJeux({ connecte: true, contrat: vide, tierlists: [] });
    expect(cartes.map((c) => c.id)).toEqual(["contrat", "balance", "tierlist", "file", "nain", "etage", "course"]);
    expect(cartes[0]).toMatchObject({ etat: "Écrire un contrat", aToi: false });
    expect(cartesJeux({ connecte: true, contrat: { ...vide, nbMissions: 3 }, tierlists: [] })[0].etat).toBe("Demander un contrat");
  });

  it("ce qui attend passe devant", () => {
    const aTrancher = { id: "a" } as unknown as WidgetContratDTO["aTrancher"];
    const cartes = cartesJeux({ connecte: true, contrat: { ...vide, aTrancher }, tierlists: [] });
    expect(cartes[0]).toMatchObject({ id: "contrat", etat: "À toi de voter", aToi: true });
  });
});
