/**
 * Les règles qu'un paquet de cartes doit toujours respecter (maquette validée par le PO le 18/12,
 * `docs/design/recap/v3/parcours.md`, contrat `docs/architecture/recap-cartes.md`).
 * `problemesPaquet` rend la liste de ce qui ne va pas (vide : tout va bien), pour des messages d'échec lisibles.
 * Servent aux exemples de `src/lib/cartes/exemple.ts` et au vrai calcul (`paquetPerso`, `paquetTous`).
 */
import type { CarteDTO, LigneTicket, PaquetDTO } from "@/lib/types";

/** Avant la cérémonie, après, ou le récap de tout le monde. */
export type EtatPaquet = "avant" | "apres" | "tous";

/** Les identifiants stables du contrat (`CarteDTO.id`). */
export const IDS_CARTES = ["annee", "autres", "musique", "series", "anime", "cinema", "jeux", "culture", "top", "predictions", "suite", "global"] as const;

/** Une année, le mot « édition », « The Jungles » ou un tampon romain seul : l'édition est déjà en haut de la carte. */
const EDITION_REPETEE = /\b(19|20)\d\d\b|[ée]dition|jungles|^\s*I{1,3}V?\s*$|\bI{2,3}\b/i;
/** Mots refusés par le PO dans les textes de l'interface. */
const MOTS_REFUSES: [RegExp, string][] = [
  [/\bparis\b/i, "« paris » (on dit « Prédictions »)"],
  [/\bla bande\b/i, "« la bande »"],
  [/\b\d+e [ée]dition\b/i, "« 2e édition » en toutes lettres"],
];

/** Les textes d'interface du paquet (pas les titres d'œuvres ni les réponses des gens), avec leur place. */
export function textesInterface(p: PaquetDTO): [string, string][] {
  const t: [string, string][] = [["sousTitre", p.sousTitre]];
  for (const c of p.cartes) {
    const ou = `carte ${c.id}`;
    t.push([`${ou} · nom`, c.nom], [`${ou} · titre`, c.titre]);
    if (c.heros) {
      t.push([`${ou} · héros`, c.heros.libelle]);
      if ("sous" in c.heros && c.heros.sous) t.push([`${ou} · héros (sous)`, c.heros.sous]);
    }
    if (c.mots) t.push([`${ou} · mots`, c.mots.libelle]);
    for (const l of c.lignes) t.push([`${ou} · ligne`, l.libelle]);
    for (const d of c.details) t.push([`${ou} · détail`, d.libelle]);
    if (c.resume) {
      if (c.resume.mot) t.push([`${ou} · résumé`, c.resume.mot.libelle]);
      for (const ch of c.resume.chiffres) t.push([`${ou} · chiffres`, ch]);
      for (const tu of c.resume.tuiles) t.push([`${ou} · tuile`, tu.nom]);
    }
  }
  const k = p.ticket;
  t.push(["ticket · titre", k.titre], ["ticket · grand", k.grand.libelle]);
  for (const i of k.infos) t.push(["ticket · infos", i.libelle]);
  for (const s of k.sections) {
    t.push(["ticket · section", s.nom]);
    for (const l of s.lignes) if (l.libelle) t.push([`ticket · ${s.nom}`, l.libelle]);
  }
  for (const x of k.totaux) t.push(["ticket · totaux", x.libelle]);
  return t;
}

/** Toutes les réponses écrites d'une carte (texte libre, puces, mot), avec leur marque de secret. */
function reponsesTexte(c: CarteDTO): { texte: string; secret: boolean; ou: string }[] {
  const r: { texte: string; secret: boolean; ou: string }[] = [];
  for (const l of c.lignes) if (l.texte) r.push({ texte: l.texte, secret: l.secret, ou: `carte ${c.id} · ligne « ${l.libelle} »` });
  for (const d of c.details) {
    if (d.texte) r.push({ texte: d.texte, secret: d.secret, ou: `carte ${c.id} · détail « ${d.libelle} »` });
    for (const p of d.puces) r.push({ texte: p, secret: d.secret, ou: `carte ${c.id} · détail « ${d.libelle} »` });
  }
  if (c.resume?.mot) r.push({ texte: c.resume.mot.texte, secret: c.resume.mot.secret, ou: `carte ${c.id} · résumé « ${c.resume.mot.libelle} »` });
  return r;
}

const lignesTicket = (p: PaquetDTO): (LigneTicket & { section: string })[] => p.ticket.sections.flatMap((s) => s.lignes.map((l) => ({ ...l, section: s.nom })));

/** Tout ce qui cloche dans un paquet ; vide si tout va bien. */
export function problemesPaquet(p: PaquetDTO, etat: EtatPaquet): string[] {
  const pb: string[] = [];
  const ids = p.cartes.map((c) => c.id);

  // Les cartes : identifiants du contrat, uniques ; la carte de l'année en dernier, seule à avoir un résumé.
  for (const id of ids) if (!(IDS_CARTES as readonly string[]).includes(id)) pb.push(`carte « ${id} » : identifiant hors du contrat`);
  if (new Set(ids).size !== ids.length) pb.push(`identifiants en double : ${ids.join(", ")}`);
  if (ids.at(-1) !== "global") pb.push(`la carte de l'année (global) doit être la dernière : ${ids.join(", ")}`);
  for (const c of p.cartes) {
    if ((c.id === "global") !== (c.resume !== null)) pb.push(`carte ${c.id} : seul « global » a un résumé`);
    if (c.lignes.length > 3) pb.push(`carte ${c.id} : ${c.lignes.length} lignes (3 au plus, le reste va dans le détail)`);
    if (c.fermee && (c.heros || c.lignes.length || c.details.length || c.mots)) pb.push(`carte ${c.id} : fermée mais montre du contenu`);
    if (c.fermee && c.id !== "suite") pb.push(`carte ${c.id} : seule « La suite » peut être fermée`);
    if (c.nouvelle && c.id !== "autres") pb.push(`carte ${c.id} : seule « Toi et les autres » arrive face cachée`);
  }

  // Un seul affichage de l'édition : ni l'année, ni « édition », ni « The Jungles » dans le titre ou le nom d'une carte.
  for (const c of p.cartes) {
    if (EDITION_REPETEE.test(c.titre)) pb.push(`carte ${c.id} : le titre « ${c.titre} » répète l'édition`);
    if (EDITION_REPETEE.test(c.nom)) pb.push(`carte ${c.id} : le nom « ${c.nom} » répète l'édition`);
  }

  // Le vocabulaire du PO.
  for (const [ou, texte] of textesInterface(p))
    for (const [motif, quoi] of MOTS_REFUSES) if (motif.test(texte)) pb.push(`${ou} : ${quoi} dans « ${texte} »`);

  // Avant, après, tout le monde.
  const suite = p.cartes.find((c) => c.id === "suite");
  const autres = p.cartes.find((c) => c.id === "autres");
  if (etat === "avant") {
    if (p.source !== "recap" || !p.membre) pb.push("avant : c'est mon récap (source recap, signé par moi)");
    if (!suite?.fermee) pb.push("avant : la carte « La suite » doit être là, fermée");
    if (autres) pb.push("avant : pas de « Toi et les autres » avant la cérémonie");
    // Seulement mes choix : aucun résultat, aucune comparaison avec les autres.
    for (const c of p.cartes) {
      const oeuvres = [
        ...(c.heros?.type === "oeuvre" ? [c.heros.oeuvre] : c.heros?.type === "eventail" ? c.heros.oeuvres : []),
        ...c.lignes.flatMap((l) => (l.oeuvre ? [l.oeuvre] : [])),
        ...c.details.flatMap((d) => d.oeuvres),
        ...(c.resume?.tuiles.map((t) => t.oeuvre) ?? []),
      ];
      if (oeuvres.some((o) => o.marque || o.autres !== null) || c.lignes.some((l) => l.marque))
        pb.push(`avant : carte ${c.id} montre un résultat (marque ou « autres ») avant la cérémonie`);
      if (c.heros?.type === "tete") pb.push(`avant : carte ${c.id} montre un autre membre avant la cérémonie`);
    }
    if (lignesTicket(p).some((l) => l.marque)) pb.push("avant : le ticket montre un résultat avant la cérémonie");
  }
  if (etat === "apres") {
    if (p.source !== "recap" || !p.membre) pb.push("après : c'est mon récap (source recap, signé par moi)");
    if (suite) pb.push("après : « La suite » est remplacée par « Toi et les autres »");
    if (!autres?.nouvelle) pb.push("après : « Toi et les autres » doit arriver face cachée");
  }
  if (etat === "tous") {
    if (p.source !== "tous" || p.membre !== null) pb.push("tout le monde : source tous, signé par personne");
    if (p.cartes.some((c) => c.nouvelle || c.fermee)) pb.push("tout le monde : aucune carte cachée ni fermée");
  }

  // Le secret : une réponse marquée secrète l'est partout où elle apparaît (cartes, détails, résumé, ticket).
  const secrets = new Set<string>();
  for (const c of p.cartes) for (const r of reponsesTexte(c)) if (r.secret) secrets.add(r.texte);
  for (const l of lignesTicket(p)) if (l.secret) secrets.add(l.valeur);
  for (const c of p.cartes)
    for (const r of reponsesTexte(c)) if (!r.secret && secrets.has(r.texte)) pb.push(`${r.ou} : « ${r.texte} » est secret ailleurs mais pas ici`);
  for (const l of lignesTicket(p)) if (!l.secret && secrets.has(l.valeur)) pb.push(`ticket · ${l.section} : « ${l.valeur} » est secret ailleurs mais pas ici`);

  return pb;
}

/** Les endroits où un texte apparaît dans le paquet, et s'il y est marqué secret. */
export function occurrences(p: PaquetDTO, texte: string): { ou: string; secret: boolean }[] {
  const r: { ou: string; secret: boolean }[] = [];
  for (const c of p.cartes) for (const x of reponsesTexte(c)) if (x.texte.includes(texte)) r.push({ ou: x.ou, secret: x.secret });
  for (const l of lignesTicket(p)) if (l.valeur.includes(texte)) r.push({ ou: `ticket · ${l.section}`, secret: l.secret });
  return r;
}
