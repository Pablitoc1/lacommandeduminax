"use client";

/* eslint-disable @next/next/no-img-element -- têtes de la bande, petites images fixes */
import Link from "next/link";
import { useState } from "react";
import { LONGUEUR_MISSION, LONGUEUR_MOT, texteMissionSite, type NouvelleMission } from "@/lib/contrat";
import { FIGURINES_BANDE, teteFigurine } from "@/lib/tierlist";
import { ecrireMission } from "@/server/contrat/actions";
import { MessageErreur } from "@/components/ui/Erreur";
import { Mission } from "./Carte";
import { useAgir } from "./agir";

type Genre = "vraie_vie" | "haut" | "bas" | "creer";
const GENRES: { id: Genre; texte: string }[] = [
  { id: "vraie_vie", texte: "Vraie vie" },
  { id: "haut", texte: "En haut d'une tierlist" },
  { id: "bas", texte: "En bas d'une tierlist" },
  { id: "creer", texte: "Créer une tierlist" },
];

/** Écrire un contrat pour la pile du parrain, en secret. Un écran, sans défiler. */
export function Ecrire({ noms }: { noms: Record<string, string> }) {
  const { agir, erreur, occupe } = useAgir();
  const [genre, setGenre] = useState<Genre>("vraie_vie");
  const [texte, setTexte] = useState("");
  const [mot, setMot] = useState("");
  const [figurine, setFigurine] = useState<string | null>(null);
  const [glissee, setGlissee] = useState<number | null>(null);

  const mission: NouvelleMission | null =
    genre === "vraie_vie"
      ? texte.trim().length >= LONGUEUR_MISSION.min
        ? { sorte: "vraie_vie", texte }
        : null
      : genre === "creer"
        ? mot.trim().length >= LONGUEUR_MOT.min
          ? { sorte: "site", regle: "creer", mot }
          : null
        : figurine
          ? { sorte: "site", regle: genre, figurine }
          : null;
  const apercu = mission && mission.sorte === "site" ? texteMissionSite(mission).replace("{membre}", noms[figurine ?? ""] ?? "") : null;

  function glisser() {
    if (!mission) return;
    agir("glisser", () => ecrireMission(mission), ({ nbMissions }) => {
      setGlissee(nbMissions);
      setTexte("");
      setMot("");
      setFigurine(null);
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
        <p className="petit doux">En secret. Le parrain le donnera à quelqu&apos;un, un jour.</p>
      </div>
      <div className="choix" role="radiogroup" aria-label="Sorte de contrat">
        {GENRES.map((g) => (
          <button key={g.id} type="button" role="radio" className="pastille" aria-checked={genre === g.id} onClick={() => setGenre(g.id)}>
            {g.texte}
          </button>
        ))}
      </div>
      {genre === "vraie_vie" && (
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
      )}
      {(genre === "haut" || genre === "bas") && (
        <fieldset className="champ">
          <legend className="etiquette">Quel membre ?</legend>
          <div className="ct-membres">
            {FIGURINES_BANDE.map((f) => (
              <button key={f} type="button" className="ct-membre" aria-pressed={figurine === f} onClick={() => setFigurine(f)}>
                <img src={teteFigurine(f)} alt="" width={56} height={56} />
                <span>{noms[f]}</span>
              </button>
            ))}
          </div>
        </fieldset>
      )}
      {genre === "creer" && (
        <div className="champ">
          <label htmlFor="ct-mot">Sur quel sujet ?</label>
          <div className="saisie">
            <input id="ct-mot" value={mot} maxLength={LONGUEUR_MOT.max} onChange={(e) => setMot(e.target.value)} placeholder="kebab" />
          </div>
          <p className="petit doux">Le site vérifie que le titre contient ce mot.</p>
        </div>
      )}
      {apercu && (
        <p className="ct-apercu">
          <Mission texte={apercu} />
        </p>
      )}
      <MessageErreur texte={erreur} />
      <button type="button" className="bouton large ct-glisser" disabled={!mission} onClick={glisser} aria-busy={occupe("glisser")}>
        Glisser dans la pile
      </button>
    </div>
  );
}
