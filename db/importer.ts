/**
 * Import des fichiers d'édition dans la base, rejouable sans doublon (repère : le code des questions).
 * Une édition aux propositions suit le fichier sans rien perdre : les nouvelles questions arrivent, une question
 * sans aucune réponse change de forme ou disparaît ; une question qui a déjà des réponses garde sa forme et reste.
 * Plus loin (nommés, vote…), l'édition est protégée : on peut corriger un titre ou une aide, pas la forme d'une
 * question (type, choix, secret…), ni en ajouter ou en retirer. Ces refus deviennent des avertissements.
 * Un thème resté sans question disparaît.
 * Sauf en préproduction (`recommencerSiOuverte`) : si la forme change, l'édition repart en préparation,
 * ses réponses de test effacées, pour que la préproduction montre toujours le contenu du fichier (choix du PO, 17/12).
 */
import { and, eq, inArray, notInArray } from "drizzle-orm";
import type { Base } from "./communaute";
import type { FichierEdition, QuestionFichier } from "./editions/format";
import * as schema from "./schema";

export type RapportImport = { edition: string; editionId: string; questions: number; avertissements: string[] };

const normaliser = (texte: string) =>
  texte
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** Clé d'une œuvre écrite par l'équipe dans un fichier d'édition. */
export const cleManuelle = (type: string, titre: string, sousTitre: string | null) =>
  `manuel:${type}:${normaliser(`${titre} ${sousTitre ?? ""}`)}`.slice(0, 300);

/** Le genre d'œuvre d'une question qui n'en accepte qu'un (les autres restent en texte dans une archive). */
const TYPE_PAR_SOURCE: Record<string, "artiste" | "son" | "album" | "film" | "serie" | "anime" | "jeu" | "livre"> = {
  artiste: "artiste",
  son: "son",
  album: "album",
  film: "film",
  serie: "serie",
  anime: "anime",
  jeu: "jeu",
  livre: "livre",
};

/** Les questions d'une édition qui ont déjà quelque chose : une proposition, une réponse, un nommé ou un résultat. */
async function questionsUtilisees(tx: Pick<Base, "selectDistinct">, editionId: string): Promise<Set<string>> {
  const ids = new Set<string>();
  for (const table of [schema.proposition, schema.reponseSignee, schema.reponseSecrete, schema.nomme, schema.resultat]) {
    const lignes = await tx
      .selectDistinct({ id: table.questionId })
      .from(table)
      .innerJoin(schema.question, eq(schema.question.id, table.questionId))
      .where(eq(schema.question.editionId, editionId));
    lignes.forEach((l) => ids.add(l.id));
  }
  return ids;
}

const STRUCTURE = ["type", "source", "etape", "maxChoix", "maxVote", "options", "secrete"] as const;

function structureDifferente(enBase: typeof schema.question.$inferSelect, q: QuestionFichier): string[] {
  return STRUCTURE.filter((champ) => JSON.stringify(enBase[champ] ?? null) !== JSON.stringify(q[champ] ?? null));
}

export async function importerEdition(
  base: Base,
  fichier: FichierEdition,
  groupeId: string,
  options: { recommencerSiOuverte?: boolean } = {},
): Promise<RapportImport> {
  const avertissements: string[] = [];
  const nomEdition = `${fichier.nom} ${fichier.annee}`;
  return base.transaction(async (tx) => {
    // Édition
    let [ed] = await tx
      .select()
      .from(schema.edition)
      .where(and(eq(schema.edition.groupeId, groupeId), eq(schema.edition.numero, fichier.numero)));
    if (!ed) {
      [ed] = await tx
        .insert(schema.edition)
        .values({
          groupeId,
          nom: fichier.nom,
          numero: fichier.numero,
          annee: fichier.annee,
          origine: fichier.origine,
          phase: fichier.origine === "archive" ? "publiee" : "preparation",
        })
        .returning();
    } else {
      await tx.update(schema.edition).set({ nom: fichier.nom, annee: fichier.annee }).where(eq(schema.edition.id, ed.id));
    }
    if (options.recommencerSiOuverte && ed.origine === "site" && ed.phase !== "preparation") {
      const enBase = await tx.select().from(schema.question).where(eq(schema.question.editionId, ed.id));
      const duFichier = new Map(fichier.themes.flatMap((t) => t.questions).map((q) => [q.code, q]));
      const change =
        enBase.length !== duFichier.size || enBase.some((q) => !duFichier.has(q.code) || structureDifferente(q, duFichier.get(q.code)!).length > 0);
      if (change) {
        // Les questions emportent avec elles propositions, nommés, votes, réponses et résultats.
        await tx.delete(schema.recapPrive).where(eq(schema.recapPrive.editionId, ed.id));
        await tx.delete(schema.question).where(eq(schema.question.editionId, ed.id));
        await tx.delete(schema.theme).where(eq(schema.theme.editionId, ed.id));
        [ed] = await tx.update(schema.edition).set({ phase: "preparation" }).where(eq(schema.edition.id, ed.id)).returning();
        avertissements.push("forme des questions changée : édition remise en préparation, réponses de test effacées");
      }
    }
    // Aux propositions, seule une question qui a déjà des réponses est protégée ; après, toutes le sont.
    const auxPropositions = ed.origine === "site" && ed.phase === "propositions";
    const verrouillee = ed.origine === "site" && ed.phase !== "preparation" && !auxPropositions;
    const utilisees = auxPropositions ? await questionsUtilisees(tx, ed.id) : new Set<string>();

    // Thèmes
    const themes = new Map<string, string>();
    for (const [ordre, t] of fichier.themes.entries()) {
      const [ligne] = await tx
        .insert(schema.theme)
        .values({ editionId: ed.id, nom: t.nom, ordre })
        .onConflictDoUpdate({ target: [schema.theme.editionId, schema.theme.nom], set: { ordre } })
        .returning({ id: schema.theme.id });
      themes.set(t.nom, ligne.id);
    }

    // Questions
    const existantes = new Map(
      (await tx.select().from(schema.question).where(eq(schema.question.editionId, ed.id))).map((q) => [q.code, q]),
    );
    const idsParCode = new Map<string, string>();
    let ordre = 0;
    for (const t of fichier.themes) {
      for (const q of t.questions) {
        const enBase = existantes.get(q.code);
        const textes = { titre: q.titre, aide: q.aide, ordre: ordre++, themeId: themes.get(t.nom)! };
        const structure = { type: q.type, source: q.source, etape: q.etape, maxChoix: q.maxChoix, maxVote: q.maxVote, options: q.options, secrete: q.secrete };
        if (enBase) {
          const differences = structureDifferente(enBase, q);
          if (differences.length && (verrouillee || utilisees.has(enBase.id))) {
            avertissements.push(`${q.code} : ${verrouillee ? "édition ouverte" : "déjà des réponses"}, changement ignoré (${differences.join(", ")})`);
            await tx.update(schema.question).set(textes).where(eq(schema.question.id, enBase.id));
          } else {
            await tx.update(schema.question).set({ ...textes, ...structure }).where(eq(schema.question.id, enBase.id));
          }
          idsParCode.set(q.code, enBase.id);
        } else if (verrouillee) {
          avertissements.push(`${q.code} : édition ouverte, nouvelle question ignorée`);
        } else {
          const [ligne] = await tx
            .insert(schema.question)
            .values({ editionId: ed.id, code: q.code, ...textes, ...structure })
            .returning({ id: schema.question.id });
          idsParCode.set(q.code, ligne.id);
        }
      }
    }
    const disparues = [...existantes.keys()].filter((code) => !idsParCode.has(code));
    const gardees = verrouillee ? disparues : disparues.filter((code) => utilisees.has(existantes.get(code)!.id));
    const retirees = disparues.filter((code) => !gardees.includes(code));
    if (gardees.length) {
      avertissements.push(`${verrouillee ? "édition ouverte" : "déjà des réponses"}, questions gardées malgré leur retrait du fichier : ${gardees.join(", ")}`);
    }
    if (retirees.length) {
      await tx.delete(schema.question).where(and(eq(schema.question.editionId, ed.id), inArray(schema.question.code, retirees)));
    }
    if (!verrouillee && !auxPropositions) {
      await tx.delete(schema.theme).where(and(eq(schema.theme.editionId, ed.id), notInArray(schema.theme.id, [...themes.values()])));
    }
    // Un thème sans question (retiré du fichier, ou nouveau dans une édition protégée) ne s'affiche pas en piste vide.
    const pleins = tx.select({ id: schema.question.themeId }).from(schema.question).where(eq(schema.question.editionId, ed.id));
    await tx.delete(schema.theme).where(and(eq(schema.theme.editionId, ed.id), notInArray(schema.theme.id, pleins)));

    // Suggestions (simple aide : remplacées à chaque import)
    for (const q of fichier.themes.flatMap((t) => t.questions)) {
      const questionId = idsParCode.get(q.code);
      if (!questionId) continue;
      await tx.delete(schema.suggestion).where(eq(schema.suggestion.questionId, questionId));
      for (const [i, s] of q.suggestions.entries()) {
        const cle = cleManuelle(s.type, s.titre, s.sousTitre);
        const [o] = await tx
          .insert(schema.oeuvre)
          .values({ cle, type: s.type, titre: s.titre, sousTitre: s.sousTitre, annee: s.annee, source: "manuel", aUnExtrait: false })
          .onConflictDoUpdate({ target: schema.oeuvre.cle, set: { titre: s.titre, sousTitre: s.sousTitre, annee: s.annee } })
          .returning({ id: schema.oeuvre.id });
        await tx.insert(schema.suggestion).values({ questionId, oeuvreId: o.id, ordre: i }).onConflictDoNothing();
      }
    }

    // Résultats d'une archive (en texte, du premier au dernier). Quand la question porte sur un seul genre d'œuvre,
    // chaque résultat devient une œuvre de l'équipe : son affiche sera cherchée une fois dans le catalogue (récap de la bande).
    if (fichier.origine === "archive") {
      const questions = new Map(fichier.themes.flatMap((t) => t.questions).map((q) => [q.code, q]));
      const parTitre = new Map<string, string>();
      const entrees = Object.entries(fichier.resultats ?? {}).sort(([a], [b]) => Number(!TYPE_PAR_SOURCE[questions.get(a)?.source ?? ""]) - Number(!TYPE_PAR_SOURCE[questions.get(b)?.source ?? ""]));
      for (const [code, libelles] of entrees) {
        const questionId = idsParCode.get(code)!;
        const q = questions.get(code);
        await tx.delete(schema.resultat).where(eq(schema.resultat.questionId, questionId));
        if (!libelles.length) continue;
        const lignes = [];
        for (const [i, libelle] of libelles.entries()) {
          let candidatCle: string | null = null;
          const type = q?.type === "categorie" || q?.type === "oeuvre" ? TYPE_PAR_SOURCE[q.source ?? ""] : undefined;
          if (type) {
            // Un son s'écrit « Artiste – Titre » dans l'archive.
            const [titre, sousTitre] = type === "son" && libelle.includes(" – ") ? [libelle.split(" – ").slice(1).join(" – "), libelle.split(" – ")[0]] : [libelle, null];
            candidatCle = cleManuelle(type, titre, sousTitre);
            await tx
              .insert(schema.oeuvre)
              .values({ cle: candidatCle, type, titre, sousTitre, annee: null, source: "manuel", aUnExtrait: false })
              .onConflictDoNothing();
            parTitre.set(normaliser(libelle), candidatCle);
          } else if (q?.source === "tout" || q?.source === "ecran") {
            candidatCle = parTitre.get(normaliser(libelle)) ?? null; // la même œuvre, déjà vue dans un thème
          }
          lignes.push({ questionId, rang: i + 1, ordre: i, libelle, candidatCle });
        }
        await tx.insert(schema.resultat).values(lignes);
      }
    }

    return { edition: nomEdition, editionId: ed.id, questions: idsParCode.size, avertissements };
  });
}
