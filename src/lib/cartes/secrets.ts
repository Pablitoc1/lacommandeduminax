import type { CarteDTO, LigneTicket, OeuvreCarte, PaquetDTO } from "@/lib/types";

/** Ce qu'affiche une réponse secrète sur une image partagée, à la place de la réponse. */
export const SECRET = "Secret";

const CLE = "libre:secret";

function oeuvreSecrete(): OeuvreCarte {
  return {
    candidat: { genre: "oeuvre", cle: CLE, oeuvre: { cle: CLE, type: "libre", titre: SECRET, sousTitre: null, annee: null, affiche: null, aUnExtrait: false, url: null } },
    forme: "carre",
    marque: null,
    autres: null,
  };
}

/** Les œuvres données en réponse à une question secrète, sur cette carte. */
function clesSecretes(c: CarteDTO): Set<string> {
  const cles = new Set<string>();
  for (const d of c.details) if (d.secret) for (const o of d.oeuvres) cles.add(o.candidat.cle);
  for (const l of c.lignes) if (l.secret && l.oeuvre) cles.add(l.oeuvre.candidat.cle);
  return cles;
}

function carteSansSecrets(c: CarteDTO, cles: Set<string>): CarteDTO {
  const cache = (o: OeuvreCarte) => (cles.has(o.candidat.cle) ? oeuvreSecrete() : o);
  const h = c.heros;
  const heros =
    h?.type === "oeuvre" && cles.has(h.oeuvre.candidat.cle)
      ? { ...h, oeuvre: oeuvreSecrete(), sous: null }
      : h?.type === "eventail"
        ? { ...h, oeuvres: h.oeuvres.map(cache) }
        : h;
  return {
    ...c,
    heros,
    lignes: c.lignes.map((l) => (l.secret ? { ...l, oeuvre: null, texte: SECRET, marque: null } : l.oeuvre ? { ...l, oeuvre: cache(l.oeuvre) } : l)),
    details: c.details.map((d) => (d.secret ? { ...d, oeuvres: [], puces: [], texte: SECRET } : { ...d, oeuvres: d.oeuvres.map(cache) })),
    resume: c.resume && {
      ...c.resume,
      mot: c.resume.mot?.secret ? { ...c.resume.mot, texte: SECRET } : c.resume.mot,
      tuiles: c.resume.tuiles.map((t) => ({ ...t, oeuvre: cache(t.oeuvre) })),
    },
  };
}

/**
 * Le paquet tel qu'il part en image quand on ne montre pas ses réponses secrètes (le choix par défaut de l'export) :
 * chaque réponse secrète devient « Secret », sans affiche ni marque, et le ticket ne dit pas combien il y en avait.
 */
export function sansSecrets(p: PaquetDTO): PaquetDTO {
  const toutes = new Set<string>();
  for (const c of p.cartes) for (const k of clesSecretes(c)) toutes.add(k);
  const lignesTicket = (lignes: LigneTicket[]) =>
    lignes.filter((l) => !(l.secret && l.libelle === "")).map((l) => (l.secret ? { ...l, valeur: SECRET, sous: null, marque: null } : l));
  return {
    ...p,
    cartes: p.cartes.map((c) => carteSansSecrets(c, c.id === "global" ? toutes : clesSecretes(c))),
    ticket: { ...p.ticket, sections: p.ticket.sections.map((s) => ({ ...s, lignes: lignesTicket(s.lignes) })) },
  };
}
