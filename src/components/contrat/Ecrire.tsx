"use client";

/* eslint-disable @next/next/no-img-element -- têtes de la bande, petites images fixes */
import Link from "next/link";
import { useState } from "react";
import { LONGUEUR_MISSION, type PersonneContrat } from "@/lib/contrat";
import { portraitFigurine } from "@/lib/figurines";
import { ecrireMission } from "@/server/contrat/actions";
import { MessageErreur } from "@/components/ui/Erreur";
import { useAgir } from "./agir";

/** Écrire un contrat pour la pile du parrain, en secret, pour n'importe qui ou pour un membre. Un écran, sans défiler. */
export function Ecrire({ membres }: { membres: PersonneContrat[] }) {
  const { agir, erreur, occupe } = useAgir();
  const [texte, setTexte] = useState("");
  const [cibleId, setCibleId] = useState<string | null>(null);
  const [glissee, setGlissee] = useState<number | null>(null);
  const pret = texte.trim().length >= LONGUEUR_MISSION.min;

  function glisser() {
    if (!pret) return;
    agir("glisser", () => ecrireMission({ texte, cibleId }), ({ nbMissions }) => {
      setGlissee(nbMissions);
      setTexte("");
      setCibleId(null);
    });
  }

  if (glissee !== null) {
    return (
      <div className="ct-glissee">
        <p className="ct-glissee-papier" aria-hidden="true" />
        <h1 className="section">Glissé dans la pile.</h1>
        <p className="doux">Personne ne saura que c&apos;est toi. {glissee} contrats dans la pile.</p>
        <button type="button" className="bouton" onClick={() => setGlissee(null)}>
          En écrire un autre
        </button>
        <Link href="/contrat" className="bouton texte">
          Retour au contrat
        </Link>
      </div>
    );
  }

  return (
    <div className="ct-ecrire-page">
      <div>
        <h1 className="section">Écrire un contrat</h1>
        <p className="petit doux">En secret. Le parrain le donnera à quelqu&apos;un.</p>
      </div>
      <div className="champ">
        <label htmlFor="ct-mission">La mission</label>
        <div className="saisie">
          <textarea
            id="ct-mission"
            value={texte}
            maxLength={LONGUEUR_MISSION.max}
            rows={3}
            onChange={(e) => setTexte(e.target.value)}
            placeholder="Fais-lui dire « … » pendant une soirée."
          />
        </div>
        <p className="petit doux">Rien de dangereux, de payant ni d&apos;humiliant.</p>
      </div>
      <fieldset className="champ">
        <legend className="ct-legende">Pour qui ?</legend>
        <div className="ct-membres">
          <button type="button" className="ct-membre ct-membre-tous" aria-pressed={cibleId === null} onClick={() => setCibleId(null)}>
            <span className="ct-membre-tous-rond" aria-hidden="true">?</span>
            <span>Au hasard</span>
          </button>
          {membres.map((m) => (
            <button key={m.id} type="button" className="ct-membre" aria-pressed={cibleId === m.id} onClick={() => setCibleId(m.id)}>
              <img src={portraitFigurine(m.figurine, 128)} alt="" width={48} height={48} />
              <span>{m.nom}</span>
            </button>
          ))}
        </div>
      </fieldset>
      <MessageErreur texte={erreur} />
      <button type="button" className="bouton large ct-glisser" disabled={!pret} onClick={glisser} aria-busy={occupe("glisser")}>
        Glisser dans la pile
      </button>
    </div>
  );
}
