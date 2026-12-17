"use client";

import { useEffect, useRef, useState } from "react";
import type { Id, MembreDTO, QuestionDTO, Valeur, ValeurEntree } from "@/lib/types";
import { Danse } from "@/components/ui/Danse";
import { envoyerFichier } from "@/components/envoiFichier";
import { Avatar } from "@/components/ui/Avatar";
import { Icone } from "@/components/ui/Icone";
import { useSaisieRattrapee } from "@/components/ui/useSaisieRattrapee";

type Props = {
  question: QuestionDTO;
  valeur: Valeur | undefined;
  participants: MembreDTO[];
  moiId: Id;
  onChange: (v: ValeurEntree | null) => void;
};

/** Texte enregistré tout seul, un instant après la dernière frappe (et en quittant le champ). */
function useTexteAuto(initial: string, enregistrer: (t: string) => void) {
  const [texte, setTexte] = useState(initial);
  const minuteur = useRef<ReturnType<typeof setTimeout> | null>(null);
  const envoye = useRef(initial);
  const enregistrerRef = useRef(enregistrer);
  useEffect(() => {
    enregistrerRef.current = enregistrer;
  });

  function envoyer(t: string) {
    if (minuteur.current) clearTimeout(minuteur.current);
    minuteur.current = null;
    if (t.trim() === envoye.current.trim()) return;
    envoye.current = t;
    enregistrerRef.current(t);
  }
  function changer(t: string) {
    setTexte(t);
    if (minuteur.current) clearTimeout(minuteur.current);
    minuteur.current = setTimeout(() => envoyer(t), 800);
  }
  useEffect(
    () => () => {
      if (minuteur.current) clearTimeout(minuteur.current);
    },
    [],
  );
  const ref = useSaisieRattrapee<HTMLInputElement & HTMLTextAreaElement>(initial, changer);
  return { texte, changer, valider: () => envoyer(texte), ref };
}

export function ChampQuestion(props: Props) {
  switch (props.question.type) {
    case "note":
      return <Note {...props} />;
    case "mot":
      return <Mot {...props} />;
    case "choix":
    case "choix_multiple":
      return <Choix {...props} />;
    case "membre":
      return <Membre {...props} />;
    case "moment":
      return <Moment {...props} />;
    default:
      return null;
  }
}

function Note({ valeur, onChange }: Props) {
  const note = valeur?.type === "note" ? valeur.note : null;
  return (
    <div role="radiogroup" aria-label="Ta note sur 10" className="notes">
      {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={note === n}
          className="pastille"
          onClick={() => onChange(note === n ? null : { type: "note", note: n })}
        >
          {n}
        </button>
      ))}
    </div>
  );
}

function Mot({ question, valeur, onChange }: Props) {
  const { texte, changer, valider, ref } = useTexteAuto(valeur?.type === "mot" ? valeur.texte : "", (t) =>
    onChange(t.trim() ? { type: "mot", texte: t.trim() } : null),
  );
  return (
    <div className="champ">
      <label htmlFor={`mot-${question.id}`} className="cache">
        {question.titre}
      </label>
      <div className="saisie">
        <input
          id={`mot-${question.id}`}
          ref={ref}
          value={texte}
          onChange={(e) => changer(e.target.value)}
          onBlur={valider}
          maxLength={140}
          placeholder="Ta réponse"
          enterKeyHint="done"
        />
      </div>
    </div>
  );
}

function Choix({ question, valeur, onChange }: Props) {
  const multiple = question.type === "choix_multiple";
  const choisies = valeur?.type === "choix" ? [valeur.option] : valeur?.type === "choix_multiple" ? valeur.options : [];
  const max = Math.max(1, question.maxChoix);

  function toucher(option: string) {
    if (!multiple) return onChange(choisies[0] === option ? null : { type: "choix", option });
    const suivantes = choisies.includes(option)
      ? choisies.filter((o) => o !== option)
      : choisies.length < max
        ? [...choisies, option]
        : choisies;
    onChange(suivantes.length ? { type: "choix_multiple", options: suivantes } : null);
  }

  return (
    <div className="pile-serree">
      {multiple && (
        <p className="petit doux">
          Jusqu&apos;à {max} · {choisies.length} choisi{choisies.length > 1 ? "s" : ""}
        </p>
      )}
      <div role={multiple ? "group" : "radiogroup"} aria-label={question.titre} className="choix">
        {(question.options ?? []).map((o) => (
          <button
            key={o}
            type="button"
            role={multiple ? undefined : "radio"}
            aria-checked={multiple ? undefined : choisies.includes(o)}
            aria-pressed={multiple ? choisies.includes(o) : undefined}
            disabled={multiple && !choisies.includes(o) && choisies.length >= max}
            className="pastille"
            onClick={() => toucher(o)}
          >
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}

function Membre({ question, valeur, participants, moiId, onChange }: Props) {
  const choisi = valeur?.type === "membre" ? valeur.compteId : null;
  const { texte, changer, valider, ref } = useTexteAuto(valeur?.type === "membre" ? (valeur.texte ?? "") : "", (t) => {
    if (choisi) onChange({ type: "membre", compteId: choisi, texte: t.trim() || undefined });
  });
  return (
    <div className="pile">
      <ul role="radiogroup" aria-label={question.titre} className="bande">
        {participants
          .filter((p) => p.compteId !== moiId)
          .map((p) => (
            <li key={p.compteId}>
              <button
                type="button"
                role="radio"
                aria-checked={choisi === p.compteId}
                className="membre"
                onClick={() =>
                  onChange(choisi === p.compteId ? null : { type: "membre", compteId: p.compteId, texte: texte.trim() || undefined })
                }
              >
                <span className="membre-tete">
                  <Avatar membre={p} taille="xl" />
                  {choisi === p.compteId && (
                    <span className="tuile-coche" aria-hidden="true">
                      <Icone nom="coche" />
                    </span>
                  )}
                </span>
                <b>{p.nomAffiche}</b>
              </button>
            </li>
          ))}
      </ul>
      {choisi && (
        <div className="champ">
          <label htmlFor={`pourquoi-${question.id}`}>Pourquoi ? (si tu veux)</label>
          <div className="saisie">
            <input id={`pourquoi-${question.id}`} ref={ref} value={texte} onChange={(e) => changer(e.target.value)} onBlur={valider} maxLength={140} />
          </div>
        </div>
      )}
    </div>
  );
}

function Moment({ question, valeur, onChange }: Props) {
  const media = valeur?.type === "moment" ? valeur.media : undefined;
  const [mediaId, setMediaId] = useState<Id | undefined>(media?.id);
  const [envoi, setEnvoi] = useState<string | null>(null);
  const { texte, changer, valider, ref } = useTexteAuto(valeur?.type === "moment" ? (valeur.texte ?? "") : "", (t) =>
    envoyerMoment(t, mediaId),
  );

  function envoyerMoment(t: string, id: Id | undefined) {
    onChange(t.trim() || id ? { type: "moment", texte: t.trim() || undefined, mediaId: id } : null);
  }

  async function choisirFichier(fichier: File | undefined) {
    if (!fichier) return;
    setEnvoi("Envoi…");
    const r = await envoyerFichier(fichier);
    if (!r.ok) return setEnvoi(r.message);
    setEnvoi(null);
    setMediaId(r.donnees.id);
    envoyerMoment(texte, r.donnees.id);
  }

  return (
    <div className="pile">
      <div className="champ">
        <label htmlFor={`moment-${question.id}`} className="cache">
          {question.titre}
        </label>
        <div className="saisie">
          <textarea
            id={`moment-${question.id}`}
            ref={ref}
            value={texte}
            onChange={(e) => changer(e.target.value)}
            onBlur={valider}
            maxLength={500}
            placeholder="Raconte"
          />
        </div>
      </div>
      {media && mediaId === media.id ? (
        <div className="overflow-hidden rounded-image bg-creux">
          {!media.pret ? (
            <p className="p-4 petit">Vidéo en préparation…</p>
          ) : media.type === "video" ? (
            <video src={media.url} controls playsInline className="max-h-80 w-full" />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element -- image de notre serveur
            <img src={media.vignette} alt="Ta photo" className="max-h-80 w-full object-contain" />
          )}
        </div>
      ) : mediaId ? (
        <p className="petit doux">Fichier ajouté.</p>
      ) : null}
      {!mediaId ? (
        <label className="depot cursor-pointer">
          <Icone nom="photo" />
          Ajouter une photo ou une vidéo
          <input type="file" accept="image/*,video/mp4,video/quicktime" className="cache" onChange={(e) => choisirFichier(e.target.files?.[0])} />
        </label>
      ) : (
        <div className="flex flex-wrap gap-2">
          <label className="bouton second cursor-pointer">
            <Icone nom="photo" />
            Changer
            <input type="file" accept="image/*,video/mp4,video/quicktime" className="cache" onChange={(e) => choisirFichier(e.target.files?.[0])} />
          </label>
          <button
            type="button"
            className="bouton texte"
            onClick={() => {
              setMediaId(undefined);
              envoyerMoment(texte, undefined);
            }}
          >
            Retirer
          </button>
        </div>
      )}
      {envoi === "Envoi…" ? (
        <Danse petite delai={0} libelle="Envoi en cours" />
      ) : (
        envoi && (
          <p role="status" className="petit doux">
            {envoi}
          </p>
        )
      )}
    </div>
  );
}
