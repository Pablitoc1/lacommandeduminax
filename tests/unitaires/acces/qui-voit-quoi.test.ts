/**
 * Tests d'accès et de secret, par les vraies portes d'entrée du site (actions serveur, lectures des pages,
 * routes /api), sur une vraie base PostgreSQL. Chaque profil est testé : visiteur sans compte, compte hors de la
 * communauté, compte désactivé, membre, organisateur, administrateur.
 *
 * Ce qui est vérifié, étape par étape d'une édition :
 * - qui peut lire et faire quoi (et les refus attendus pour les autres) ;
 * - les réponses secrètes et les votes ne sont lisibles par personne d'autre que leur auteur, ni par l'API ni
 *   en lisant la base ;
 * - rien des résultats ne sort avant la cérémonie, et pendant la cérémonie seul l'administrateur les voit.
 *
 * Sans DATABASE_URL, ces tests sont sautés en local ; en vérification automatique (CI), ils sont obligatoires.
 */
import { randomBytes, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { formatEdition } from "../../../db/editions/format";
import { avecBase } from "../back/outils-base";

// Le cookie de session envoyé par le « navigateur » du test.
let jetonCookie: string | undefined;
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: () => (jetonCookie ? { value: jetonCookie } : undefined),
    set: () => undefined,
    delete: () => undefined,
  }),
  headers: async () => new Headers({ "x-forwarded-for": "203.0.113.7" }),
}));
vi.mock("next/server", async (original) => ({ ...(await original<typeof import("next/server")>()), connection: async () => undefined }));
vi.mock("next/cache", () => ({ refresh: () => undefined }));

const CLE_TEST = "cle-de-test-des-acces-et-du-secret-0123456789";
process.env.CLE_REPONSES = CLE_TEST;
process.env.DONNEES = "base"; // jamais la simulation ici

type Profil = "admin" | "orga" | "orga2" | "ana" | "ben" | "cam" | "dehors" | "desac";

describe.skipIf(!avecBase)("qui voit quoi (base réelle, portes d'entrée du site)", async () => {
  const { eq, inArray, like } = await import("drizzle-orm");
  const schema = await import("../../../db/schema");
  const { importerEdition } = await import("../../../db/importer");
  const { db, fermerBase } = await import("@/server/db");
  const { idCommunaute } = await import("@/server/communaute");
  const { creerSession } = await import("@/server/auth/sessions");
  const comptesAuth = await import("@/server/auth/comptes");
  const awards = await import("@/server/awards/editions");

  // Les portes d'entrée, telles que le navigateur les atteint.
  const lectureComptes = await import("@/server/lecture/comptes");
  const lectureEdition = await import("@/server/lecture/edition");
  const lectureOrga = await import("@/server/lecture/organisation");
  const lecturePalmares = await import("@/server/lecture/palmares");
  const actionsEdition = await import("@/server/actions/edition");
  const actionsComptes = await import("@/server/actions/comptes");
  const routeFichier = await import("@/app/api/fichiers/[id]/route");
  const routeEnvoi = await import("@/app/api/fichiers/route");
  const routeImageCatalogue = await import("@/app/api/catalogue/image/route");
  const routeRecherche = await import("@/app/api/catalogue/recherche/route");
  const routeImagePalmares = await import("@/app/api/editions/[id]/palmares/image/route");
  const routeSante = await import("@/app/api/sante/route");

  const s = randomBytes(3).toString("hex");
  const ids = {} as Record<Profil, string>;
  const jetons = {} as Record<Profil, string>;
  let communaute = "";
  let editionId = "";
  let questions: Awaited<ReturnType<typeof awards.questionsEdition>> = [];
  const q = (code: string) => questions.find((x) => x.code === code)!;
  let suggestions: { cle: string }[] = [];

  // Textes repérables : on vérifie qu'ils ne sortent jamais là où ils ne doivent pas.
  const MOT_SECRET_ANA = `motsecretana${s}`;
  const MOT_SECRET_BEN = `motsecretben${s}`;

  /** Le « navigateur » du test agit avec ce profil (null : visiteur sans compte). */
  const en = (profil: Profil | null) => {
    jetonCookie = profil ? jetons[profil] : undefined;
  };
  const code = (r: { ok: boolean; erreur?: string }) => (r.ok ? "OK" : r.erreur);
  const params = (id: string) => ({ params: Promise.resolve({ id }) });
  const requete = (chemin: string, init?: RequestInit) => new Request(`http://localhost:3000${chemin}`, init);

  /** Toutes les lectures et actions qu'un compte peut tenter : le code rendu par chacune. */
  async function toutTenter() {
    const cat = q("m-artiste").id;
    return {
      editionEnCours: code(await lectureEdition.editionEnCours()),
      propositions: code(await lectureEdition.propositions(cat)),
      historique: code(await lectureEdition.historique()),
      palmares: code(await lecturePalmares.palmares(editionId)),
      participation: code(await lectureOrga.participation(editionId)),
      propositionsAModerer: code(await lectureOrga.propositionsAModerer(editionId)),
      comptes: code(await lectureComptes.comptes()),
      proposer: code(await actionsEdition.proposer(cat, [suggestions[0]])),
      voter: code(await actionsEdition.voter(cat, [suggestions[0].cle])),
      repondre: code(await actionsEdition.repondre(q("note").id, { type: "note", note: 5 })),
      changerPhase: code(await actionsEdition.changerPhase(editionId, "propositions")),
      retirerProposition: code(await actionsEdition.retirerProposition(cat, suggestions[0].cle)),
      creerLien: code(await actionsComptes.creerLienReinitialisation(ids.ana)),
      desactiver: code(await actionsComptes.desactiverCompte(ids.ana)),
      changerRole: code(await actionsComptes.changerRole(ids.ana, "organisateur")),
      attribuerFigurine: code(await actionsComptes.attribuerFigurine(ids.ana, "chat")),
    };
  }

  /** Tout ce qu'un compte reçoit en lisant le site, en un seul texte (pour chercher une fuite). */
  async function toutCeQueJeVois(): Promise<string> {
    const lus = await Promise.all([
      lectureComptes.moi(),
      lectureEdition.editionEnCours(),
      lectureEdition.propositions(q("m-artiste").id),
      lectureEdition.historique(),
      lecturePalmares.palmares(editionId),
      lectureOrga.participation(editionId),
      lectureOrga.propositionsAModerer(editionId),
      lectureComptes.comptes(),
    ]);
    return JSON.stringify(lus);
  }

  async function edition() {
    const r = await lectureEdition.editionEnCours();
    if (!r.ok || !r.donnees) throw new Error("édition attendue");
    return r.donnees;
  }

  async function passer(phase: Parameters<typeof actionsEdition.changerPhase>[1]) {
    en("admin");
    const r = await actionsEdition.changerPhase(editionId, phase);
    if (!r.ok) throw new Error(`${phase} : ${r.message}`);
  }

  const lignesSecretes = async () => db().select().from(schema.reponseSecrete).where(inArray(schema.reponseSecrete.questionId, questions.map((x) => x.id)));

  beforeAll(async () => {
    communaute = await idCommunaute();
    // Une édition 2026 complète dans la communauté, avec un numéro plus grand que tout : c'est « l'édition en cours ».
    const fichier = formatEdition.parse(JSON.parse(readFileSync("db/editions/2026-the-jungles.json", "utf8")));
    fichier.numero = 900_000 + Math.floor(Math.random() * 90_000);
    fichier.nom = `Test accès ${s}`;
    ({ editionId } = await importerEdition(db(), fichier, communaute));
    questions = await awards.questionsEdition((await awards.lireEdition(editionId))!);
    suggestions = (await awards.suggestionsQuestion(q("m-artiste").id)).map((o) => ({ cle: o.cle }));

    for (const p of ["admin", "orga", "orga2", "ana", "ben", "cam", "dehors", "desac"] as const) {
      const cree = await comptesAuth.creerCompte({ identifiant: `ta${p}${s}`, nomAffiche: `Nom${p}${s}` });
      if (!cree.ok) throw new Error(cree.message);
      ids[p] = cree.donnees.compteId;
      jetons[p] = await creerSession(ids[p]);
    }
    await db().update(schema.compte).set({ adminSite: true }).where(eq(schema.compte.id, ids.admin));
    await db().update(schema.membre).set({ role: "organisateur" }).where(inArray(schema.membre.compteId, [ids.orga, ids.orga2]));
    await db().delete(schema.membre).where(eq(schema.membre.compteId, ids.dehors)); // compte qui n'est pas de la communauté
    await db().update(schema.compte).set({ desactiveLe: new Date() }).where(eq(schema.compte.id, ids.desac));
  });

  afterAll(async () => {
    process.env.CLE_REPONSES = CLE_TEST;
    if (editionId) await db().delete(schema.edition).where(eq(schema.edition.id, editionId));
    await db().delete(schema.compte).where(like(schema.compte.identifiant, `ta%${s}`));
    await fermerBase();
  });

  // --- Sans compte, hors de la communauté, désactivé ------------------------------------------

  it("visiteur sans compte : aucune donnée, aucune action, aucune photo", async () => {
    en(null);
    expect(await lectureComptes.moi()).toBeNull();
    const codes = await toutTenter();
    for (const [porte, c] of Object.entries(codes)) expect([porte, c]).toEqual([porte, "NON_CONNECTE"]);

    expect((await routeFichier.GET(requete(`/api/fichiers/${randomUUID()}`), params(randomUUID()))).status).toBe(401);
    expect((await routeImagePalmares.GET(requete(`/api/editions/${editionId}/palmares/image`), params(editionId))).status).toBe(401);
    expect((await routeRecherche.GET(requete(`/api/catalogue/recherche?question=${q("m-artiste").id}&q=test`))).status).toBe(401);
    const image = await routeImageCatalogue.GET(requete(`/api/catalogue/image?u=${encodeURIComponent("https://covers.openlibrary.org/b/id/1-L.jpg")}`));
    expect(image.status).toBe(401);
    const envoi = await routeEnvoi.POST(requete("/api/fichiers", { method: "POST", body: "x", headers: { origin: "http://localhost:3000" } }));
    expect(envoi.status).toBe(401);
  });

  it("visiteur : l'accueil annonce l'édition (nom, étape, dates), jamais le lien de la cérémonie", async () => {
    en("admin");
    const reglage = await actionsEdition.reglerCalendrier(editionId, { dates: { ceremonie: "2027-01-10T20:00:00.000Z" }, lienCeremonie: "https://discord.gg/exemple" });
    expect(code(reglage)).toBe("OK");
    en(null);
    const v = await lectureEdition.vitrine();
    expect(v).not.toBeNull();
    expect(Object.keys(v!).sort()).toEqual(["annee", "calendrier", "id", "nom", "numero", "origine", "phase"]);
    expect(v!.calendrier).toEqual({ dates: { ceremonie: "2027-01-10T20:00:00.000Z" }, lienCeremonie: null });
    en("admin");
    expect(code(await actionsEdition.reglerCalendrier(editionId, { dates: {}, lienCeremonie: null }))).toBe("OK");
  });

  it("visiteur : le point de contrôle /api/sante ne dit rien d'autre que « ok »", async () => {
    en(null);
    const r = await routeSante.GET();
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ statut: "ok" });
  });

  it("un envoi de fichier venu d'un autre site est refusé, même connecté", async () => {
    en("ana");
    const r = await routeEnvoi.POST(requete("/api/fichiers", { method: "POST", body: "x", headers: { origin: "https://autre-site.example" } }));
    expect(r.status).toBe(403);
  });

  it("compte hors de la communauté : tout est refusé", async () => {
    en("dehors");
    const codes = await toutTenter();
    for (const [porte, c] of Object.entries(codes)) expect([porte, c]).toEqual([porte, "INTERDIT"]);
    expect((await routeFichier.GET(requete(`/api/fichiers/${randomUUID()}`), params(randomUUID()))).status).toBe(403);
  });

  it("compte désactivé : traité comme déconnecté pour lire, refusé pour agir", async () => {
    en("desac");
    expect(await lectureComptes.moi()).toBeNull();
    const codes = await toutTenter();
    for (const [porte, c] of Object.entries(codes)) expect([porte, c]).toEqual([porte, "COMPTE_DESACTIVE"]);
    expect((await routeFichier.GET(requete(`/api/fichiers/${randomUUID()}`), params(randomUUID()))).status).toBe(403);
  });

  // --- Préparation --------------------------------------------------------------------------

  it("préparation : seul l'administrateur voit l'édition ; personne ne peut encore répondre", async () => {
    en("ana");
    const membre = await lectureEdition.editionEnCours();
    expect(membre.ok && membre.donnees).toBeNull();
    en("orga");
    const orga = await lectureEdition.editionEnCours();
    expect(orga.ok && orga.donnees).toBeNull();
    en("admin");
    expect((await edition()).id).toBe(editionId);
    en("ana");
    expect(code(await actionsEdition.repondre(q("note").id, { type: "note", note: 5 }))).toBe("MAUVAISE_PHASE");
  });

  it("membre : aucune action d'organisation ni d'administration", async () => {
    en("ana");
    expect(code(await lectureOrga.participation(editionId))).toBe("INTERDIT");
    expect(code(await lectureOrga.propositionsAModerer(editionId))).toBe("INTERDIT");
    expect(code(await lectureComptes.comptes())).toBe("INTERDIT");
    expect(code(await actionsEdition.changerPhase(editionId, "propositions"))).toBe("INTERDIT");
    expect(code(await actionsEdition.retirerProposition(q("m-artiste").id, suggestions[0].cle))).toBe("INTERDIT");
    expect(code(await actionsComptes.creerLienReinitialisation(ids.ben))).toBe("INTERDIT");
    expect(code(await actionsComptes.desactiverCompte(ids.ben))).toBe("INTERDIT");
    expect(code(await actionsComptes.changerRole(ids.ana, "organisateur"))).toBe("INTERDIT");
    expect(code(await actionsComptes.attribuerFigurine(ids.ana, "chat"))).toBe("INTERDIT");
  });

  it("organisateur : les coulisses et la liste des comptes, mais ni les étapes, ni la modération, ni les rôles", async () => {
    en("orga");
    expect(code(await lectureOrga.participation(editionId))).toBe("OK");
    expect(code(await lectureComptes.comptes())).toBe("OK");
    expect(code(await actionsEdition.changerPhase(editionId, "propositions"))).toBe("INTERDIT");
    expect(code(await actionsEdition.retirerProposition(q("m-artiste").id, suggestions[0].cle))).toBe("INTERDIT");
    expect(code(await lectureOrga.propositionsAModerer(editionId))).toBe("INTERDIT");
    expect(code(await actionsComptes.changerRole(ids.ana, "organisateur"))).toBe("INTERDIT");
    expect(code(await actionsComptes.attribuerFigurine(ids.ana, "chat"))).toBe("INTERDIT");
    // Jamais sur l'administrateur ni sur un autre organisateur (prise de compte invisible).
    expect(code(await actionsComptes.creerLienReinitialisation(ids.admin))).toBe("INTERDIT");
    expect(code(await actionsComptes.creerLienReinitialisation(ids.orga2))).toBe("INTERDIT");
    expect(code(await actionsComptes.desactiverCompte(ids.orga2))).toBe("INTERDIT");
    expect(code(await actionsComptes.desactiverCompte(ids.admin))).toBe("INTERDIT");
  });

  it("la liste des comptes ne contient ni empreinte de mot de passe, ni jeton", async () => {
    en("orga");
    const r = await lectureComptes.comptes();
    const texte = JSON.stringify(r);
    expect(texte).not.toMatch(/argon2|motDePasse|hash|jeton/i);
    expect(texte).not.toContain(jetons.ana);
  });

  // --- Propositions -------------------------------------------------------------------------

  it("propositions : chacun voit ce que les autres ont proposé, compté, jamais qui l'a proposé", async () => {
    await passer("propositions");
    const cat = q("m-artiste").id;
    const [s1, s2, s3] = suggestions;
    en("ana");
    expect(code(await actionsEdition.proposer(cat, [s1, s2, s3]))).toBe("OK");
    en("ben");
    expect(code(await actionsEdition.proposer(cat, [s1, s2]))).toBe("OK");
    en("cam");
    expect(code(await actionsEdition.proposer(cat, [s1]))).toBe("OK");

    en("cam");
    const vu = await lectureEdition.propositions(cat);
    expect(vu.ok && vu.donnees.proposees.find((p) => p.candidat.cle === s1.cle)?.nb).toBe(2); // ana et ben, pas cam lui-même
    const texte = JSON.stringify(vu);
    for (const p of ["ana", "ben"] as const) {
      expect(texte).not.toContain(ids[p]);
      expect(texte).not.toContain(`Nom${p}${s}`);
    }
    // Mes propositions sont à moi seul.
    const e = await edition();
    expect(e.mesPropositions[cat].map((c) => c.cle)).toEqual([s1.cle]);

    // La modération (administrateur) compte aussi sans nommer.
    en("admin");
    const moderation = JSON.stringify(await lectureOrga.propositionsAModerer(editionId));
    expect(moderation).not.toContain(ids.ana);
    expect(moderation).not.toContain(ids.ben);
  });

  it("réponses secrètes : chiffrées en base, sans lien visible avec le compte, lisibles par leur auteur seul", async () => {
    en("ana");
    expect(code(await actionsEdition.repondre(q("mot").id, { type: "mot", texte: MOT_SECRET_ANA }))).toBe("OK");
    expect(code(await actionsEdition.repondre(q("p-surprise").id, { type: "membre", compteId: ids.ben }))).toBe("OK");
    expect(code(await actionsEdition.repondre(q("note").id, { type: "note", note: 9 }))).toBe("OK"); // question signée
    en("ben");
    expect(code(await actionsEdition.repondre(q("mot").id, { type: "mot", texte: MOT_SECRET_BEN }))).toBe("OK");

    // En base : ni le texte, ni l'identifiant du compte, sous aucune forme.
    const lignes = await lignesSecretes();
    expect(lignes.length).toBe(3);
    const brut = Buffer.concat(lignes.flatMap((l) => [Buffer.from(l.cle), Buffer.from(l.valeurChiffree)]));
    for (const cherche of [MOT_SECRET_ANA, MOT_SECRET_BEN, ids.ana, ids.ben, `Nom${"ana"}${s}`]) {
      expect(brut.includes(Buffer.from(cherche))).toBe(false);
      expect(brut.toString("hex").includes(Buffer.from(cherche).toString("hex"))).toBe(false);
    }
    expect(Object.keys(lignes[0]).sort()).toEqual(["cle", "questionId", "valeurChiffree"]); // aucune colonne « compte »

    // Chacun relit sa réponse ; personne d'autre ne la voit.
    en("ana");
    expect((await edition()).mesReponses[q("mot").id]).toEqual({ type: "mot", texte: MOT_SECRET_ANA });
    for (const p of ["ben", "cam", "orga", "admin"] as const) {
      en(p);
      const vu = await toutCeQueJeVois();
      expect([p, vu.includes(MOT_SECRET_ANA)]).toEqual([p, false]);
    }
    en("ben");
    expect((await edition()).mesReponses[q("p-surprise").id]).toBeUndefined();
    expect((await edition()).mesReponses[q("note").id]).toBeUndefined();
  });

  it("coulisses : l'organisation voit combien chacun a fait, jamais le contenu", async () => {
    en("orga");
    const r = await lectureOrga.participation(editionId);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const faites = Object.fromEntries(r.donnees.participants.map((x) => [x.membre.compteId, x.faites]));
    expect(faites[ids.ana]).toBe(4); // 1 proposition de catégorie + 3 réponses
    expect(faites[ids.cam]).toBe(1);
    const texte = JSON.stringify(r);
    expect(texte).not.toContain(MOT_SECRET_ANA);
    expect(texte).not.toContain(suggestions[0].cle);
  });

  it("aucun résultat avant la cérémonie, pour personne (administrateur compris)", async () => {
    for (const p of ["ana", "orga", "admin"] as const) {
      en(p);
      expect([p, code(await lecturePalmares.palmares(editionId))]).toEqual([p, "MAUVAISE_PHASE"]);
      expect((await routeImagePalmares.GET(requete(`/api/editions/${editionId}/palmares/image`), params(editionId))).status).toBe(403);
    }
  });

  // --- Nominations et vote -------------------------------------------------------------------

  it("vote : chacun ne relit que son propre vote ; la base ne dit pas qui a voté quoi", async () => {
    await passer("nominations");
    await passer("vote");
    const cat = q("m-artiste").id;
    const [s1, s2, s3] = suggestions;
    en("ana");
    const nommes = (await edition()).nommes[cat].map((c) => c.cle);
    expect(nommes).toEqual(expect.arrayContaining([s1.cle, s2.cle, s3.cle]));
    expect(code(await actionsEdition.voter(cat, [s3.cle, s2.cle]))).toBe("OK");
    en("ben");
    expect(code(await actionsEdition.voter(cat, [s1.cle]))).toBe("OK");
    en("cam");
    expect(code(await actionsEdition.voter(cat, [s2.cle]))).toBe("OK");

    en("ana");
    expect((await edition()).mesVotes[cat].map((c) => c.cle)).toEqual([s3.cle, s2.cle]);
    en("ben");
    expect((await edition()).mesVotes[cat].map((c) => c.cle)).toEqual([s1.cle]);

    // En base, une ligne de vote ne contient ni le compte ni les clés des nommés en clair.
    const votes = (await lignesSecretes()).filter((l) => l.questionId === cat);
    expect(votes).toHaveLength(3);
    const brut = Buffer.concat(votes.flatMap((l) => [Buffer.from(l.cle), Buffer.from(l.valeurChiffree)]));
    for (const cherche of [ids.ana, ids.ben, ids.cam, s1.cle, s2.cle, s3.cle]) expect(brut.includes(Buffer.from(cherche))).toBe(false);
    // Pas encore de totaux : rien ne peut fuiter du tableau des résultats.
    expect(await db().select().from(schema.resultat).where(inArray(schema.resultat.questionId, questions.map((x) => x.id)))).toHaveLength(0);
  });

  it("vote : ni l'organisation ni l'administrateur ne lisent le vote d'un autre", async () => {
    for (const p of ["orga", "admin", "cam"] as const) {
      en(p);
      const e = await edition();
      const voteAna = suggestions[2].cle; // ana a mis s3 en premier
      const mien = e.mesVotes[q("m-artiste").id]?.map((c) => c.cle) ?? [];
      expect([p, mien.includes(voteAna) && p !== "cam"]).toEqual([p, false]);
      expect([p, code(await lecturePalmares.palmares(editionId))]).toEqual([p, "MAUVAISE_PHASE"]);
    }
    en("orga");
    const coulisses = JSON.stringify(await lectureOrga.participation(editionId));
    for (const sug of suggestions.slice(0, 3)) expect(coulisses).not.toContain(sug.cle);
  });

  it("un compte désactivé pendant le vote perd ses votes secrets, et sa session ne sert plus", async () => {
    const avant = (await lignesSecretes()).length;
    en("orga");
    expect(code(await actionsComptes.desactiverCompte(ids.cam))).toBe("OK");
    expect((await lignesSecretes()).length).toBe(avant - 1);
    en("cam");
    expect(await lectureComptes.moi()).toBeNull();
    expect(["NON_CONNECTE", "COMPTE_DESACTIVE"]).toContain(code(await lectureEdition.editionEnCours()));
    expect(["NON_CONNECTE", "COMPTE_DESACTIVE"]).toContain(code(await actionsEdition.voter(q("m-artiste").id, [suggestions[0].cle])));
  });

  // --- Cérémonie et palmarès --------------------------------------------------------------------

  it("cérémonie : les réponses secrètes sont effacées, seuls les totaux restent ; l'administrateur seul voit les résultats", async () => {
    await passer("ceremonie");
    expect(await lignesSecretes()).toHaveLength(0);

    en("admin");
    const r = await lecturePalmares.palmares(editionId);
    expect(r.ok).toBe(true);
    for (const p of ["ana", "orga"] as const) {
      en(p);
      expect([p, code(await lecturePalmares.palmares(editionId))]).toEqual([p, "MAUVAISE_PHASE"]);
      expect((await routeImagePalmares.GET(requete(`/api/editions/${editionId}/palmares/image`), params(editionId))).status).toBe(403);
    }
    // Les votes ne sont plus relisibles, même par leur auteur.
    en("ana");
    expect((await edition()).mesVotes).toEqual({});
  });

  it("palmarès publié : tous les membres le voient ; les réponses secrètes n'y portent aucun nom", async () => {
    await passer("publiee");
    for (const p of [null, "dehors", "desac"] as const) {
      en(p);
      expect([p, code(await lecturePalmares.palmares(editionId))]).toEqual([p, p === null ? "NON_CONNECTE" : p === "dehors" ? "INTERDIT" : "COMPTE_DESACTIVE"]);
    }
    en("ben");
    const r = await lecturePalmares.palmares(editionId);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const parCode = new Map(r.donnees.resultats.map((x) => [x.question.code, x]));

    // Mot secret : les deux textes sont là, sans personne derrière.
    const mots = parCode.get("mot")!.reponses ?? [];
    expect(mots.map((m) => (m.valeur as { texte: string }).texte).sort()).toEqual([MOT_SECRET_ANA, MOT_SECRET_BEN].sort());
    expect(mots.every((m) => m.membre === null)).toBe(true);

    // Toutes les questions secrètes : aucun nom d'auteur.
    for (const x of r.donnees.resultats.filter((y) => y.question.secrete)) {
      expect([x.question.code, (x.reponses ?? []).every((m) => m.membre === null)]).toEqual([x.question.code, true]);
    }
    // La catégorie : un classement par points, sans qui a voté quoi.
    const cat = parCode.get("m-artiste")!;
    expect(cat.classement?.length).toBeGreaterThan(0);
    expect(JSON.stringify(cat)).not.toContain(ids.ana);

    // Question signée : la note d'ana porte bien son nom (c'est voulu, la question n'est pas secrète).
    const note = parCode.get("note")!;
    expect(note.question.secrete).toBe(false);
    expect(note.reponses?.some((m) => m.membre?.compteId === ids.ana)).toBe(true);
  });
});
