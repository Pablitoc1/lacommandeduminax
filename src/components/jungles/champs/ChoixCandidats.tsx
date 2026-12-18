"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { CandidatDTO, CandidatEntree, Id, MembreDTO, PropositionsDTO, QuestionDTO, RechercheCatalogueDTO, Resultat } from "@/lib/types";
import { chargerPropositions } from "@/app/(site)/jungles/aide";
import { classeImage, detailCandidat, imageCandidat, nomCandidat } from "@/components/libelles";
import { Cloche } from "@/components/awards/Cloche";
import { Avatar } from "@/components/ui/Avatar";
import { Icone } from "@/components/ui/Icone";
import { useSaisieRattrapee } from "@/components/ui/useSaisieRattrapee";
import { classeTitre, teinteDe } from "../couverture";
import { BoutonExtrait, morceauDe } from "@/components/ui/Extrait";
import { ecouter } from "@/components/ui/lecteur";
import { Danse } from "@/components/ui/Danse";
import { volerVersAssiette } from "../vol";

export function versEntree(c: CandidatDTO): CandidatEntree {
  return c.genre === "membre" ? { cle: c.cle } : { cle: c.cle, titre: c.oeuvre.titre };
}

function normaliser(t: string): string {
  return t
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

/** La forme des images d'une question : carrée pour la musique et YouTube (texte libre), ronde pour la bande, affiche pour le reste. */
export type Forme = "carre" | "portrait" | "rond";
export function formeDe(question: Pick<QuestionDTO, "source">): Forme {
  if (question.source === "membre") return "rond";
  return question.source === "son" || question.source === "album" || question.source === "artiste" || question.source === "libre" ? "carre" : "portrait";
}

/** Un petit retour au toucher, là où le téléphone le permet. */
function vibrer(ms = 8) {
  if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate?.(ms);
}

/**
 * Choisir des candidats (propositions d'une catégorie, ou question « œuvre ») :
 * les choix se posent sur l'assiette, une place par choix ; on choisit dans le mur d'affiches
 * (ce que les autres ont proposé, des idées, la recherche). Toucher une affiche choisie la retire.
 * Au moment de passer à la suite, la cloche tombe sur l'assiette.
 */
export function ChoixCandidats({
  question,
  choisis,
  participants,
  moiId,
  ferme,
  assietteDans,
  onChange,
}: {
  question: QuestionDTO;
  choisis: CandidatDTO[];
  participants: MembreDTO[];
  moiId: Id;
  /** La cloche se pose sur les choix au moment de passer à la suite. */
  ferme: boolean;
  /** Où poser l'assiette : sous la figurine (ordinateur) ou dans la barre du bas (téléphone). Absent : ici même. */
  assietteDans?: HTMLElement | null;
  onChange: (entrees: CandidatEntree[]) => void;
}) {
  const max = Math.max(1, question.maxChoix);
  const plein = choisis.length >= max;
  const forme = formeDe(question);
  const estChoisi = (cle: string) => choisis.some((c) => c.cle === cle);
  // Le numéro d'un choix (1, 2, 3) affiché sur sa tuile ; une coche s'il n'y a qu'un choix possible.
  const marque = (cle: string) => {
    const i = choisis.findIndex((c) => c.cle === cle);
    return i < 0 ? null : max > 1 ? i + 1 : 0;
  };
  const [secoue, setSecoue] = useState(0);
  const [nouveau, setNouveau] = useState<string | null>(null);

  function basculer(c: CandidatEntree) {
    if (estChoisi(c.cle)) return retirer(c.cle);
    if (plein && max > 1) {
      setSecoue((n) => n + 1);
      vibrer(30);
      return;
    }
    vibrer();
    setNouveau(c.cle);
    // Un seul choix possible : le nouveau remplace l'ancien.
    onChange(max === 1 ? [c] : [...choisis.map(versEntree), c]);
  }
  function retirer(cle: string) {
    vibrer();
    onChange(choisis.filter((c) => c.cle !== cle).map(versEntree));
  }

  const assiette = (
    <Assiette key={secoue} choisis={choisis} max={max} forme={forme} ferme={ferme} nouveau={nouveau} secoue={secoue > 0} onRetirer={retirer} />
  );
  return (
    <div className="pile">
      {assietteDans === undefined ? assiette : assietteDans && createPortal(assiette, assietteDans)}
      <p className="cache" aria-live="polite">
        {plein && max > 1 ? `C'est complet : ${max} sur ${max}. Touche un choix pour le retirer.` : `${choisis.length} sur ${max}`}
      </p>

      {question.source === "membre" ? (
        <ListeMembres
          participants={participants.filter((p) => p.compteId !== moiId)}
          marque={marque}
          plein={plein && max > 1}
          onBasculer={basculer}
        />
      ) : (
        <RechercheOeuvre key={question.id} question={question} forme={forme} estChoisi={estChoisi} marque={marque} plein={plein && max > 1} onBasculer={basculer} />
      )}
    </div>
  );
}

/** L'assiette : une place par choix possible, vides en pointillés, pleines avec l'affiche. `rangs` : le numéro sur chaque place pleine (vote). */
export function Assiette({
  choisis,
  max,
  forme,
  ferme,
  nouveau,
  secoue,
  rangs = false,
  onRetirer,
}: {
  choisis: CandidatDTO[];
  max: number;
  forme: Forme;
  ferme: boolean;
  nouveau: string | null;
  secoue: boolean;
  rangs?: boolean;
  onRetirer: (cle: string) => void;
}) {
  const places = Array.from({ length: Math.min(max, 3) }, (_, i) => choisis[i] ?? null);
  return (
    <Cloche ferme={ferme} className={`plateau forme-${forme}${max === 1 ? " seul" : ""}${secoue ? " secoue" : ""}`}>
      <ul className="places">
        {places.map((c, i) =>
          c ? (
            <li key={c.cle} className={`place pleine${c.cle === nouveau ? " arrive" : ""}`}>
              <button type="button" onClick={() => onRetirer(c.cle)} aria-label={`Retirer ${nomCandidat(c)}`}>
                <Visuel candidat={c} />
                <span className="retirer" aria-hidden="true">
                  <Icone nom="croix" />
                </span>
                {rangs && max > 1 && (
                  <span className="rang-place" aria-hidden="true">
                    {i + 1}
                  </span>
                )}
              </button>
            </li>
          ) : (
            <li key={`vide-${i}`} className="place vide" aria-hidden="true">
              <span>{max > 1 ? i + 1 : <Icone nom="plus" />}</span>
            </li>
          ),
        )}
      </ul>
    </Cloche>
  );
}

/** L'image d'un candidat (affiche, figurine), sinon son nom écrit dessus. */
export function Visuel({ candidat }: { candidat: CandidatDTO }) {
  const image = imageCandidat(candidat);
  if (image) {
    // eslint-disable-next-line @next/next/no-img-element -- images servies par notre serveur, déjà réduites
    return <img src={image.urlVignette} alt="" className={`visuel${classeImage(candidat)}`} loading="lazy" decoding="async" />;
  }
  return (
    <span className="visuel sans-image couverture" style={teinteDe(nomCandidat(candidat))} aria-hidden="true">
      <span className={classeTitre(nomCandidat(candidat))}>{nomCandidat(candidat)}</span>
    </span>
  );
}

function ListeMembres({
  participants,
  marque,
  plein,
  onBasculer,
}: {
  participants: MembreDTO[];
  marque: (cle: string) => number | null;
  plein: boolean;
  onBasculer: (e: CandidatEntree) => void;
}) {
  return (
    <ul className="bande" aria-label="Membres">
      {participants.map((p) => {
        const cle = `membre:${p.compteId}`;
        const numero = marque(cle);
        const choisi = numero !== null;
        return (
          <li key={p.compteId}>
            <button
              type="button"
              className="membre"
              aria-pressed={choisi}
              data-son="pose"
              aria-disabled={(plein && !choisi) || undefined}
              onClick={(e) => {
                if (!choisi && !plein) volerVersAssiette(e.currentTarget.querySelector(".membre-tete .tete"));
                onBasculer({ cle });
              }}
            >
              <span className="membre-tete">
                <Avatar membre={p} taille="xl" />
                {choisi && (
                  <span className="tuile-coche" aria-hidden="true">
                    {numero ? <b>{numero}</b> : <Icone nom="coche" />}
                  </span>
                )}
              </span>
              <b>{p.nomAffiche}</b>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function RechercheOeuvre({
  question,
  forme,
  estChoisi,
  marque,
  plein,
  onBasculer,
}: {
  question: QuestionDTO;
  forme: Forme;
  estChoisi: (cle: string) => boolean;
  marque: (cle: string) => number | null;
  plein: boolean;
  onBasculer: (e: CandidatEntree) => void;
}) {
  const [texte, setTexte] = useState("");
  const champ = useSaisieRattrapee<HTMLInputElement>("", setTexte);
  const [aide, setAide] = useState<PropositionsDTO | null>(null);
  const [aideEchouee, setAideEchouee] = useState(false);

  useEffect(() => {
    let actif = true;
    // Un essai de plus si le serveur ne répond pas (il redémarre parfois pendant une mise à jour du site).
    const charger = () => chargerPropositions(question.id);
    charger()
      .catch(() => new Promise<Awaited<ReturnType<typeof charger>>>((ok, ko) => setTimeout(() => charger().then(ok, ko), 2000)))
      .then((r) => {
        if (!actif) return;
        if (r.ok) setAide(r.donnees);
        else setAideEchouee(true);
      })
      .catch(() => actif && setAideEchouee(true));
    return () => {
      actif = false;
    };
  }, [question.id]);

  const { donnees: catalogue, attente: rechercheEnCours } = useRechercheCatalogue(question.id, texte);

  // Les choix restent affichés dans le mur, cochés : on les retire en les touchant à nouveau.
  const filtre = normaliser(texte);
  const garde = (c: CandidatDTO) => !filtre || normaliser(nomCandidat(c)).includes(filtre);
  const trouves = filtre ? (catalogue?.resultats ?? []) : [];
  const dejaListees = new Set(trouves.map((c) => c.cle));
  const proposees = (aide?.proposees ?? []).filter((p) => garde(p.candidat) && !dejaListees.has(p.candidat.cle)).slice(0, 9);
  proposees.forEach((p) => dejaListees.add(p.candidat.cle));
  const succes = (aide?.succes ?? []).filter((c) => garde(c) && !dejaListees.has(c.cle)).slice(0, 9);
  const rien = !aide && !filtre && !aideEchouee;

  function ajouterTexte() {
    const titre = texte.trim();
    if (!titre) return;
    // Le même titre qu'une suggestion affichée (déjà proposé, idée, résultat) : on prend la suggestion,
    // pour que les voix ne se partagent pas entre deux candidats identiques.
    const pareil = [...(aide?.proposees ?? []).map((p) => p.candidat), ...(aide?.succes ?? []), ...(catalogue?.resultats ?? [])].find(
      (c) => normaliser(nomCandidat(c)) === normaliser(titre),
    );
    if (pareil) {
      if (!estChoisi(pareil.cle)) onBasculer(versEntree(pareil));
    } else onBasculer({ cle: `libre:${normaliser(titre)}`, titre });
    setTexte("");
  }

  return (
    <div className="pile">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          ajouterTexte();
        }}
      >
        <div className="champ">
          <label htmlFor={`texte-${question.id}`} className="cache">
            Chercher ou écrire un titre
          </label>
          <div className="saisie">
            <Icone nom="recherche" />
            <input
              id={`texte-${question.id}`}
              ref={champ}
              placeholder={plein ? "C'est complet" : "Chercher ou écrire un titre"}
              value={texte}
              onChange={(e) => setTexte(e.target.value)}
              maxLength={140}
              disabled={plein}
              autoComplete="off"
              enterKeyHint="done"
            />
            {texte.trim() && !plein && (
              <button type="submit" className="rond" aria-label={`Ajouter « ${texte.trim()} »`}>
                <Icone nom="plus" />
              </button>
            )}
          </div>
        </div>
      </form>

      {trouves.length > 0 && (
        <Mur titre="Résultats" forme={forme} plein={plein} marque={marque} onBasculer={onBasculer} candidats={trouves.map((c) => ({ c }))} />
      )}
      {proposees.length > 0 && (
        <Mur
          titre="Déjà proposés"
          forme={forme}
          plein={plein}
          marque={marque}
          onBasculer={onBasculer}
          candidats={proposees.map((p) => ({ c: p.candidat, nb: p.nb }))}
        />
      )}
      {succes.length > 0 && (
        <Mur titre="Idées" forme={forme} plein={plein} marque={marque} onBasculer={onBasculer} candidats={succes.map((c) => ({ c }))} />
      )}
      {(rien || (rechercheEnCours && trouves.length === 0)) && <Danse petite libelle={rien ? "Chargement des idées" : "Recherche"} />}
      {aideEchouee && !filtre && (
        <p className="petit doux flex items-center gap-2">
          Les idées n&apos;ont pas pu être chargées.
          <button type="button" className="bouton texte" onClick={() => window.location.reload()}>
            Recharger
          </button>
        </p>
      )}
      {trouves.length > 0 && catalogue && catalogue.sources.length > 0 && (
        <p className="petit doux">
          Source :{" "}
          {catalogue.sources.map((s, i) => (
            <span key={s.nom}>
              {i > 0 && ", "}
              <a href={s.site} target="_blank" rel="noreferrer noopener" className="underline">
                {s.nom}
              </a>
            </span>
          ))}
          {catalogue.sources
            .filter((s) => s.mention)
            .map((s) => (
              <span key={`${s.nom}-mention`} className="block">
                {s.mention}
              </span>
            ))}
        </p>
      )}
    </div>
  );
}

/** Recherche dans les catalogues (par notre serveur), 350 ms après la dernière touche, à partir de 2 caractères. */
function useRechercheCatalogue(questionId: Id, texte: string): { donnees: RechercheCatalogueDTO | null; attente: boolean } {
  const [resultat, setResultat] = useState<{ donnees: RechercheCatalogueDTO; q: string } | null>(null);
  const q = texte.trim();
  useEffect(() => {
    if (q.length < 2) return;
    const arret = new AbortController();
    const minuteur = setTimeout(() => {
      fetch(`/api/catalogue/recherche?question=${encodeURIComponent(questionId)}&q=${encodeURIComponent(q)}`, { signal: arret.signal })
        .then((r) => r.json() as Promise<Resultat<RechercheCatalogueDTO>>)
        .then((r) => {
          if (r.ok) setResultat({ donnees: r.donnees, q });
        })
        .catch(() => {});
    }, 350);
    return () => {
      clearTimeout(minuteur);
      arret.abort();
    };
  }, [q, questionId]);
  // Pendant la frappe, les résultats précédents restent affichés jusqu'aux nouveaux (pas de clignotement).
  return { donnees: q.length >= 2 ? (resultat?.donnees ?? null) : null, attente: q.length >= 2 && resultat?.q !== q };
}

/** Le mur d'affiches : trois par ligne au téléphone, l'image d'abord. */
function Mur({
  titre,
  candidats,
  forme,
  plein,
  marque,
  onBasculer,
}: {
  titre: string;
  candidats: { c: CandidatDTO; nb?: number }[];
  forme: Forme;
  plein: boolean;
  marque: (cle: string) => number | null;
  onBasculer: (e: CandidatEntree) => void;
}) {
  return (
    <section className="pile-serree">
      <h2 className="petit doux fort">{titre}</h2>
      <ul className="mur">
        {candidats.map(({ c, nb }) => {
          const numero = marque(c.cle);
          const choisi = numero !== null;
          const detail = detailCandidat(c);
          const morceau = morceauDe(c);
          return (
            <li key={c.cle} className="avec-extrait">
              <button
                type="button"
                className="tuile"
                aria-pressed={choisi}
                data-son="pose"
                aria-disabled={(plein && !choisi) || undefined}
                onClick={(e) => {
                  if (!choisi && !plein) volerVersAssiette(e.currentTarget.querySelector(".tuile-image"));
                  // Choisir un artiste fait entendre son titre le plus connu.
                  if (!choisi && !plein && morceau && c.genre === "oeuvre" && c.oeuvre.type === "artiste") ecouter(morceau);
                  onBasculer(versEntree(c));
                }}
                aria-label={`${nomCandidat(c)}${detail ? `, ${detail}` : ""}${nb ? `, proposé ${nb} fois` : ""}`}
              >
                <span className={`tuile-image forme-${forme}`}>
                  <Visuel candidat={c} />
                  {nb !== undefined && nb > 1 && <span className="tuile-nb">{nb} fois</span>}
                  <span className="tuile-coche" aria-hidden="true">
                    {numero ? <b>{numero}</b> : <Icone nom={choisi ? "coche" : "plus"} />}
                  </span>
                </span>
                <b>{nomCandidat(c)}</b>
                {detail && <span className="tuile-detail">{detail}</span>}
              </button>
              {morceau && <BoutonExtrait morceau={morceau} />}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
