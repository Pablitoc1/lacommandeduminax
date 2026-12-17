"use client";

import { useEffect, useMemo, useRef, useState, type TouchEvent } from "react";
import type { CandidatDTO, CandidatEntree, EditionDTO, Id, QuestionDTO, Valeur, ValeurEntree } from "@/lib/types";
import { proposer, repondre, voter } from "@/server/actions/edition";
import { BarreLecture } from "@/components/ui/Extrait";
import { Icone, IconeTheme } from "@/components/ui/Icone";
import { arreter } from "@/components/ui/lecteur";
import { useEnregistrement } from "./enregistrement";
import { ChampQuestion } from "./champs/ChampsSimples";
import { ChoixCandidats } from "./champs/ChoixCandidats";
import { Podium } from "./champs/Podium";
import { Piste } from "./Piste";
import { Recap } from "./Recap";
import { Animateur, animateurDuTheme, imageAnimateur } from "./Animateur";

type Element = { question: QuestionDTO; theme: string; numeroTheme: number };

/** Les questions de l'étape en cours (mêmes règles que le serveur pour la progression). */
export function questionsDeLEtape(edition: EditionDTO): Element[] {
  const liste: Element[] = [];
  edition.themes.forEach((t, i) => {
    for (const q of t.questions) {
      const garder =
        edition.phase === "propositions"
          ? q.etape === "propositions"
          : edition.phase === "vote"
            ? q.type === "categorie" || q.etape === "vote"
            : false;
      if (garder) liste.push({ question: q, theme: t.nom, numeroTheme: i });
    }
  });
  return liste;
}

/** Valeur affichée tout de suite, avant la réponse du serveur, quand c'est possible. */
function valeurImmediate(v: ValeurEntree): Valeur | undefined {
  if (v.type === "oeuvre" || v.type === "moment") return undefined;
  return v;
}

/** Le temps, en ms, de voir la cloche se poser. */
const DUREE_CLOCHE = 480;

type Ecran = number | "recap";

export function Questionnaire({ edition, moiId, depart }: { edition: EditionDTO; moiId: Id; depart: string | null }) {
  const elements = useMemo(() => questionsDeLEtape(edition), [edition]);
  const vote = edition.phase === "vote";
  const [propositions, setPropositions] = useState(edition.mesPropositions);
  const [votes, setVotes] = useState(edition.mesVotes);
  const [reponses, setReponses] = useState(edition.mesReponses);
  const { etat, enregistrer, oublier } = useEnregistrement();

  const estFaite = (q: QuestionDTO) =>
    q.type === "categorie" ? Boolean((vote ? votes : propositions)[q.id]?.length) : reponses[q.id] !== undefined;
  const premiereAFaire = () => elements.findIndex((e) => !estFaite(e.question));

  // Départ : la première question pas encore faite (tout est fait : le récap). Un code ouvre sa question.
  // Pas de page à part pour les thèmes : la piste en haut de chaque question sert à naviguer.
  const [ecran, setEcran] = useState<Ecran>(() => {
    if (depart === "recap") return "recap";
    const demandee = elements.findIndex((e) => e.question.code === depart);
    if (demandee >= 0) return demandee;
    const i = premiereAFaire();
    return i >= 0 ? i : elements.length ? "recap" : 0;
  });

  const premiereAFaireRef = useRef(premiereAFaire);
  useEffect(() => {
    premiereAFaireRef.current = premiereAFaire;
  });
  // Arrivé au récap par « Terminer » : l'écran de fin (merci, ce qui reste à faire).
  const [fin, setFin] = useState(false);

  // La cloche se pose sur la réponse juste avant de passer à la question suivante.
  const [ferme, setFerme] = useState(false);
  // Le sens du dernier changement de question : la nouvelle arrive de la droite (suivante) ou de la gauche.
  const [sens, setSens] = useState<"avant" | "arriere">("avant");
  // En entrant dans un nouveau thème, sa carte s'affiche un instant (une fois par thème).
  const [entree, setEntree] = useState<number | null>(null);
  const themesVus = useRef(new Set<number>());
  const toucher = useRef<{ x: number; y: number; t: number } | null>(null);
  const ecranActuel = useRef(ecran);
  useEffect(() => {
    ecranActuel.current = ecran;
  }, [ecran]);
  useEffect(() => {
    if (entree === null) return;
    const t = window.setTimeout(() => setEntree(null), 1300);
    return () => window.clearTimeout(t);
  }, [entree]);
  const haut = useRef<HTMLDivElement>(null);
  const ecranPrecedent = useRef(ecran);
  // Le bouton retour du téléphone revient à la question d'avant : chaque question a sa place dans l'historique.
  const depuisHistorique = useRef(false);
  useEffect(() => {
    function retour() {
      const q = new URLSearchParams(window.location.search).get("q");
      const i = elements.findIndex((e) => e.question.code === q);
      const cible: Ecran = q === "recap" ? "recap" : i >= 0 ? i : Math.max(0, premiereAFaireRef.current());
      depuisHistorique.current = true;
      setSens(typeof cible === "number" && typeof ecranActuel.current === "number" && cible > ecranActuel.current ? "avant" : "arriere");
      setFin(false);
      setEcran(cible);
    }
    window.addEventListener("popstate", retour);
    return () => window.removeEventListener("popstate", retour);
  }, [elements]);
  useEffect(() => {
    // L'adresse suit l'écran : un rechargement ou un lien partagé revient au même endroit.
    const q = typeof ecran === "number" ? elements[ecran]?.question.code : ecran;
    const adresse = q ? `/jungles?q=${encodeURIComponent(q)}` : "/jungles";
    if (depuisHistorique.current) depuisHistorique.current = false;
    else if (ecranPrecedent.current === ecran || window.location.pathname + window.location.search === adresse)
      window.history.replaceState(window.history.state, "", adresse);
    else window.history.pushState(window.history.state, "", adresse);
    if (ecranPrecedent.current === ecran) return;
    ecranPrecedent.current = ecran;
    // Une autre question : le son en cours s'arrête.
    arreter();
    window.scrollTo({ top: 0 });
    haut.current?.focus({ preventScroll: true });
  }, [ecran, elements]);

  function aller(e: Ecran) {
    oublier();
    const cible = typeof e === "number" && (e < 0 || e >= elements.length) ? "recap" : e;
    const depuis = ecranActuel.current;
    setFin(cible === "recap" && typeof depuis === "number");
    setSens(typeof cible === "number" && typeof depuis === "number" && cible < depuis ? "arriere" : "avant");
    if (typeof cible === "number") {
      const theme = elements[cible].numeroTheme;
      const nouveauTheme = typeof depuis !== "number" || elements[depuis]?.numeroTheme !== theme;
      if (nouveauTheme && (typeof depuis !== "number" || cible > depuis) && !themesVus.current.has(theme)) setEntree(theme);
      themesVus.current.add(theme);
    }
    setEcran(cible);
  }

  const themes = useMemo(
    () =>
      edition.themes
        .map((t, i) => ({ nom: t.nom, numero: i, indices: elements.flatMap((e, j) => (e.numeroTheme === i ? [j] : [])) }))
        .filter((t) => t.indices.length > 0),
    [edition.themes, elements],
  );
  const faitesDuTheme = (t: { indices: number[] }) => t.indices.filter((j) => estFaite(elements[j].question)).length;

  if (ecran === "recap" || !elements[ecran]) {
    return (
      <div ref={haut} tabIndex={-1} className="pile">
        <Recap
          edition={edition}
          elements={elements}
          propositions={propositions}
          votes={votes}
          reponses={reponses}
          onOuvrir={(i) => aller(i)}
          onRetour={() => aller(Math.max(0, premiereAFaire()))}
          fin={fin}
          prenom={edition.participants.find((p) => p.compteId === moiId)?.nomAffiche ?? null}
          aFaire={elements.length - elements.filter((e) => estFaite(e.question)).length}
          onAFaire={() => aller(Math.max(0, premiereAFaire()))}
        />
      </div>
    );
  }

  const position = ecran;
  const { question, theme, numeroTheme } = elements[position];
  const themeActuel = themes.find((t) => t.numero === numeroTheme)!;
  const faite = estFaite(question);
  const derniere = position === elements.length - 1;
  const sousCloche = question.type === "categorie" || question.type === "oeuvre";

  function suivant() {
    if (ferme) return;
    const cible = derniere ? "recap" : position + 1;
    if (!faite || !sousCloche || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return aller(cible);
    setFerme(true);
    window.setTimeout(() => {
      setFerme(false);
      aller(cible);
    }, DUREE_CLOCHE);
  }

  // Glisser vers la gauche : question suivante ; vers la droite : la précédente.
  function debutGlisse(e: TouchEvent) {
    const cible = e.target as HTMLElement;
    if (cible.closest("input, textarea, video")) return (toucher.current = null);
    const t = e.touches[0];
    toucher.current = { x: t.clientX, y: t.clientY, t: Date.now() };
  }
  function finGlisse(e: TouchEvent) {
    const d = toucher.current;
    toucher.current = null;
    if (!d || ferme) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - d.x;
    const dy = t.clientY - d.y;
    if (Math.abs(dx) < 70 || Math.abs(dx) < 2 * Math.abs(dy) || Date.now() - d.t > 700) return;
    if (dx < 0) suivant();
    else if (position > 0) aller(position - 1);
  }

  /** Un choix simple (une option, une note) : on passe tout seul à la question suivante. */
  function avancerSeul() {
    const ici = position;
    window.setTimeout(() => {
      if (ecranActuel.current === ici) aller(derniere ? "recap" : ici + 1);
    }, 450);
  }

  async function envoyerPropositions(entrees: CandidatEntree[]) {
    const r = await enregistrer(() => proposer(question.id, entrees));
    if (r?.ok) setPropositions((p) => ({ ...p, [question.id]: r.donnees }));
  }

  async function envoyerVote(cles: string[]) {
    const avant = votes[question.id] ?? [];
    const nommes = edition.nommes[question.id] ?? [];
    const immediat = cles.map((c) => nommes.find((n) => n.cle === c)).filter((c): c is CandidatDTO => Boolean(c));
    setVotes((v) => ({ ...v, [question.id]: immediat }));
    const r = await enregistrer(() => voter(question.id, cles));
    if (r?.ok) setVotes((v) => ({ ...v, [question.id]: r.donnees }));
    else if (r) setVotes((v) => ({ ...v, [question.id]: avant }));
  }

  async function envoyerReponse(valeur: ValeurEntree | null) {
    const avant = reponses[question.id];
    const immediat = valeur ? valeurImmediate(valeur) : undefined;
    if (!valeur || immediat) setReponses((rs) => majReponse(rs, question.id, immediat));
    if (valeur && (valeur.type === "choix" || valeur.type === "note")) avancerSeul();
    const r = await enregistrer(() => repondre(question.id, valeur));
    if (r?.ok) setReponses((rs) => majReponse(rs, question.id, r.donnees ?? undefined));
    else if (r) setReponses((rs) => majReponse(rs, question.id, avant));
  }

  const rang = themeActuel.indices.indexOf(position);
  const choixPoses: CandidatDTO[] =
    question.type === "oeuvre"
      ? reponses[question.id]?.type === "oeuvre" ? (reponses[question.id] as Extract<Valeur, { type: "oeuvre" }>).candidats : []
      : question.type === "categorie" ? (vote ? votes[question.id] : propositions[question.id]) ?? [] : [];
  const dernierPose = choixPoses.at(-1);
  const dernierTitre = dernierPose ? (dernierPose.genre === "oeuvre" ? dernierPose.oeuvre.titre : dernierPose.membre.nomAffiche) : null;
  const rangTheme = themes.indexOf(themeActuel);
  const animateur = { rang: rangTheme, cle: question.id, choix: choixPoses.length, dernier: dernierTitre };
  return (
    <div className={`questionnaire${sousCloche ? " avec-mur" : ""}`} onTouchStart={debutGlisse} onTouchEnd={finGlisse}>
      <Animateur {...animateur} variante="scene" />
      <div ref={haut} tabIndex={-1} className="pile-serree">
        <div className="flex items-center">
          <Piste
            themes={themes}
            actuel={numeroTheme}
            faitesDuTheme={faitesDuTheme}
            onOuvrir={(t) => aller(t.indices.find((j) => !estFaite(elements[j].question)) ?? t.indices[0])}
          />
        </div>
        <div className="theme-en-cours">
          <p className="fort">{theme}</p>
          {themeActuel.indices.length > 1 && (
            <span className="petit doux" aria-hidden="true">
              {rang + 1} / {themeActuel.indices.length}
            </span>
          )}
        </div>
        {themeActuel.indices.length > 1 && (
          <span className="segments" aria-label={`Question ${rang + 1} sur ${themeActuel.indices.length}`} role="group">
            {themeActuel.indices.map((j, k) => (
              <button
                key={j}
                type="button"
                onClick={() => aller(j)}
                aria-label={`Question ${k + 1}${estFaite(elements[j].question) ? ", faite" : ""}`}
                aria-current={j === position ? "step" : undefined}
                className={`${estFaite(elements[j].question) ? "faite" : ""}${j === position ? " ici" : ""}`}
              >
                <i />
              </button>
            ))}
          </span>
        )}
      </div>

      <section key={position} className={`pile glisse ${sens}`} aria-labelledby={`q-${question.id}`}>
        <div className="pile-serree">
          <div className="avec-cloche">
            <h1 id={`q-${question.id}`} className="titre-question">
              {question.titre}
            </h1>
            <Animateur {...animateur} variante="titre" />
          </div>
          {question.aide && !(vote && question.type === "categorie") && <p className="doux">{question.aide}</p>}
          {(question.type === "categorie" || question.secrete || vote || (question.lAnDernier && question.lAnDernier.length > 0)) && (
            <ul className="etiquettes">
              {question.type === "categorie" && !vote ? (
                <li className="etiquette">
                  <Icone nom="cadenas" />
                  Anonyme
                  <span className="cache"> : personne ne saura que c&apos;est toi.</span>
                </li>
              ) : (
                (question.secrete || vote) && (
                  <li className="etiquette">
                    <Icone nom="cadenas" />
                    Secret
                    <span className="cache"> : personne ne verra ta réponse.</span>
                  </li>
                )
              )}
              {question.lAnDernier?.slice(0, 3).map((x, i) => (
                <li key={x} className="etiquette an-dernier">
                  {i === 0 && <b>L&apos;an dernier</b>}
                  <span className="truncate">{x}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {question.type === "categorie" ? (
          vote ? (
            <Podium
              key={question.id}
              ferme={ferme}
              question={question}
              nommes={edition.nommes[question.id] ?? []}
              vote={votes[question.id] ?? []}
              moiId={moiId}
              onChange={envoyerVote}
            />
          ) : (
            <ChoixCandidats
              key={question.id}
              ferme={ferme}
              question={question}
              choisis={propositions[question.id] ?? []}
              participants={edition.participants}
              moiId={moiId}
              onChange={envoyerPropositions}
            />
          )
        ) : question.type === "oeuvre" ? (
          <ChoixCandidats
            key={question.id}
            ferme={ferme}
            question={question}
            choisis={reponses[question.id]?.type === "oeuvre" ? (reponses[question.id] as Extract<Valeur, { type: "oeuvre" }>).candidats : []}
            participants={edition.participants}
            moiId={moiId}
            onChange={(entrees) => envoyerReponse(entrees.length ? { type: "oeuvre", candidats: entrees } : null)}
          />
        ) : (
          <ChampQuestion
            key={question.id}
            question={question}
            valeur={reponses[question.id]}
            participants={edition.participants}
            moiId={moiId}
            onChange={envoyerReponse}
          />
        )}
      </section>

      <nav aria-label="Questions" className="bas-questions mt-auto">
        {etat.etat === "erreur" && (
          <p role="alert" className="erreur w-full">
            <Icone nom="alerte" />
            {etat.message}
            {etat.recharger && (
              <button type="button" className="bouton texte ml-auto" onClick={() => window.location.reload()}>
                Recharger
              </button>
            )}
          </p>
        )}
        <button type="button" className="rond" onClick={() => aller(position - 1)} disabled={position === 0} aria-label="Question précédente">
          <Icone nom="gauche" />
        </button>
        <button type="button" className={faite ? "bouton" : "bouton second"} onClick={suivant}>
          {derniere ? "Terminer" : faite ? "Suivant" : "Passer"}
        </button>
      </nav>
      <Annonce numero={etat.etat === "ok" ? etat.numero : undefined} />
      <BarreLecture />
      {entree !== null && (
        <EntreeTheme
          nom={edition.themes[entree]?.nom ?? ""}
          rang={themes.findIndex((t) => t.numero === entree) + 1}
          total={themes.length}
          questions={themes.find((t) => t.numero === entree)?.indices.length ?? 0}
          figurine={animateurDuTheme(themes.findIndex((t) => t.numero === entree))}
          onFermer={() => setEntree(null)}
        />
      )}
    </div>
  );
}

/** La carte d'un thème, le temps d'y entrer : la cloche se lève sur son icône. Un toucher la ferme. */
function EntreeTheme({
  nom,
  rang,
  total,
  questions,
  figurine,
  onFermer,
}: {
  nom: string;
  rang: number;
  total: number;
  questions: number;
  figurine: string;
  onFermer: () => void;
}) {
  return (
    <div className="entree-theme" role="presentation" onClick={onFermer}>
      {/* L'animateur du thème arrive en grand avec son nom. */}
      <picture className="entree-animateur" aria-hidden="true">
        <source media="(min-width: 48rem)" srcSet={imageAnimateur(figurine, "l")} />
        {/* eslint-disable-next-line @next/next/no-img-element -- image fixe servie par notre serveur */}
        <img src={imageAnimateur(figurine, "s")} alt="" width={330} height={440} />
      </picture>
      <div className="entree-contenu" aria-hidden="true">
        <span className="entree-ic">
          <IconeTheme nom={nom} />
        </span>
        <span className="petit fort doux">
          Thème {rang} sur {total}
        </span>
        <b className="titre">{nom}</b>
        <span className="doux">
          {questions} question{questions > 1 ? "s" : ""}
        </span>
      </div>
    </div>
  );
}

/** « Enregistré » apparaît un instant après chaque réponse enregistrée (une animation par enregistrement). */
function Annonce({ numero }: { numero: number | undefined }) {
  return (
    <p role="status" aria-live="polite" key={numero ?? 0} className={`message annonce${numero ? " joue" : ""}`}>
      {numero ? (
        <>
          <Icone nom="coche" />
          Enregistré
        </>
      ) : null}
    </p>
  );
}

function majReponse(rs: Record<Id, Valeur>, id: Id, v: Valeur | undefined): Record<Id, Valeur> {
  const copie = { ...rs };
  if (v === undefined) delete copie[id];
  else copie[id] = v;
  return copie;
}
