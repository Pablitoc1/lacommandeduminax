/**
 * Format des fichiers d'édition (`db/editions/*.json`), vérifié avant tout import.
 * Modifier une question = modifier ce fichier par une pull request, puis l'import le reporte en base.
 */
import { z } from "zod";

const typeOeuvre = z.enum(["artiste", "son", "album", "film", "serie", "anime", "jeu", "livre", "personnage", "lien", "libre"]);
const source = z.enum(["artiste", "son", "album", "film", "serie", "anime", "jeu", "livre", "personnage", "libre", "ecran", "tout", "membre"]);
const texte = (max: number) => z.string().trim().min(1).max(max);

export const formatSuggestion = z.object({
  type: typeOeuvre,
  titre: texte(140),
  sousTitre: texte(140).nullable(),
  annee: z.string().max(10).nullable(),
});

export const formatQuestion = z
  .object({
    code: z.string().regex(/^[a-z0-9-]{1,40}$/),
    titre: texte(140),
    aide: texte(200).nullable(),
    type: z.enum(["categorie", "oeuvre", "note", "mot", "choix", "choix_multiple", "membre", "moment"]),
    source: source.nullable(),
    etape: z.enum(["propositions", "vote"]),
    maxChoix: z.number().int().min(1).max(10),
    maxVote: z.number().int().min(0).max(5),
    options: z.array(texte(100)).min(2).max(20).nullable(),
    secrete: z.boolean(),
    suggestions: z.array(formatSuggestion).max(50),
  })
  .superRefine((q, ctx) => {
    const erreur = (message: string) => ctx.addIssue({ code: "custom", message: `${q.code} : ${message}` });
    if (q.type === "categorie" && (q.maxVote < 1 || !q.secrete || !q.source)) erreur("une catégorie a une source, un vote d'au moins 1 place et un vote secret");
    if (q.type !== "categorie" && q.maxVote !== 0) erreur("maxVote est réservé aux catégories");
    if ((q.type === "choix" || q.type === "choix_multiple") !== (q.options !== null)) erreur("options seulement pour choix et choix_multiple");
    if ((q.type === "categorie" || q.type === "oeuvre" || q.type === "membre") !== (q.source !== null)) erreur("source seulement pour categorie, oeuvre et membre");
  });

export const formatEdition = z
  .object({
    nom: texte(60),
    numero: z.number().int().min(1),
    annee: z.number().int().min(2000).max(2100),
    origine: z.enum(["site", "archive"]),
    themes: z.array(z.object({ nom: texte(60), questions: z.array(formatQuestion).min(1) })).min(1),
    /** Archive seulement : les résultats en texte, du premier au dernier, par code de question. */
    resultats: z.record(z.string(), z.array(texte(200))).optional(),
  })
  .superRefine((e, ctx) => {
    const codes = e.themes.flatMap((t) => t.questions.map((q) => q.code));
    const doublon = codes.find((c, i) => codes.indexOf(c) !== i);
    if (doublon) ctx.addIssue({ code: "custom", message: `code en double : ${doublon}` });
    if (e.origine === "site" && e.resultats) ctx.addIssue({ code: "custom", message: "résultats réservés aux archives" });
    for (const code of Object.keys(e.resultats ?? {})) {
      if (!codes.includes(code)) ctx.addIssue({ code: "custom", message: `résultat sans question : ${code}` });
    }
  });

export type FichierEdition = z.infer<typeof formatEdition>;
export type QuestionFichier = z.infer<typeof formatQuestion>;
