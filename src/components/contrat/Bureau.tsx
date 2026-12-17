"use client";

/* eslint-disable @next/next/no-img-element -- tête du parrain, petite image fixe */
import Link from "next/link";
import { useRef, useState } from "react";
import { dans, LONGUEUR_PREUVE, type MonContratDTO } from "@/lib/contrat";
import { portraitFigurine } from "@/lib/figurines";
import { accepterContrat, demanderContrat, envoyerPreuve } from "@/server/contrat/actions";
import { envoyerFichier } from "@/components/envoiFichier";
import { MessageErreur } from "@/components/ui/Erreur";
import { Icone } from "@/components/ui/Icone";
import { Carte, type Tampon } from "./Carte";
import { useAgir } from "./agir";

/** Ce que dit le parrain, selon où en est le contrat. */
function parole(c: MonContratDTO | null): string {
  if (!c) return "Tu veux du travail ? Personne ne doit savoir.";
  switch (c.etat) {
    case "propose":
      return c.remplace ? "Ta cible a refusé l'autre. Voilà autre chose." : "J'ai un travail pour toi. Personne ne doit savoir.";
    case "en_cours":
      return c.sorte === "site" ? "Le site verra tout seul quand c'est fait." : "Quand c'est fait, montre-moi.";
    case "preuve":
      return `${c.cible.nom} doit avouer ou nier.`;
    case "vote":
      return "Ta cible nie. La bande tranche.";
    case "rempli":
      return "Du beau travail.";
    default:
      return "Raté. Ça arrive aux meilleurs.";
  }
}

const TAMPONS: Partial<Record<MonContratDTO["etat"], Tampon>> = { rempli: "rempli", rate: "rate", preuve: "attente", vote: "attente" };

function pied(c: MonContratDTO): [string, string] {
  const qui = c.sorte === "site" ? "Vérifié par le site" : "Validé par la bande";
  if (c.etat === "propose") return ["7 jours pour le faire", qui];
  if (c.etat === "en_cours") return [`Il reste ${dans(c.echeance)}`, qui];
  if (c.etat === "preuve") return [`Réponse dans ${dans(c.reponseAvant)}`, "Preuve envoyée"];
  if (c.etat === "vote") return [`Fin du vote dans ${dans(c.voteFinLe)}`, "La bande vote"];
  return [c.etat === "rempli" ? "Contrat rempli" : "Contrat raté", qui];
}

/** La preuve : une phrase, une photo ou une vidéo, toutes facultatives. Dans une feuille, sans défiler. */
function FeuillePreuve({ contrat, feuille }: { contrat: MonContratDTO; feuille: React.RefObject<HTMLDialogElement | null> }) {
  const { agir, erreur, occupe } = useAgir();
  const [texte, setTexte] = useState("");
  const [fichier, setFichier] = useState<File | null>(null);
  const [envoi, setEnvoi] = useState<string | null>(null);
  function envoyer() {
    agir("envoyer", async () => {
      let fichierId: string | null = null;
      if (fichier) {
        setEnvoi("Envoi de la photo…");
        const r = await envoyerFichier(fichier);
        setEnvoi(null);
        if (!r.ok) return r;
        fichierId = r.donnees.id;
      }
      return envoyerPreuve(contrat.id, texte, fichierId);
    }, () => feuille.current?.close());
  }
  return (
    <dialog ref={feuille} className="feuille ct-feuille" aria-labelledby="ct-preuve-titre">
      <header>
        <h2 id="ct-preuve-titre" className="section">
          La preuve
        </h2>
        <button type="button" className="rond" aria-label="Fermer" onClick={() => feuille.current?.close()}>
          <Icone nom="croix" />
        </button>
      </header>
      <div className="pile-serree">
        <label className="ct-depot">
          <input type="file" accept="image/*,video/*" className="cache" onChange={(e) => setFichier(e.target.files?.[0] ?? null)} />
          <Icone nom="photo" />
          <span>{fichier ? fichier.name : "Photo ou vidéo"}</span>
        </label>
        <div className="champ">
          <label htmlFor="ct-phrase">Une phrase</label>
          <div className="saisie">
            <input id="ct-phrase" value={texte} maxLength={LONGUEUR_PREUVE} onChange={(e) => setTexte(e.target.value)} placeholder="Samedi, 23 h, devant tout le monde" />
          </div>
        </div>
        <p className="petit doux">Facultatif. Ta cible pourra avouer ou nier.</p>
        <MessageErreur texte={envoi ?? erreur} />
        <button type="button" className="bouton large" onClick={envoyer} aria-busy={occupe("envoyer")}>
          Envoyer
        </button>
      </div>
    </dialog>
  );
}

/** Le bureau du parrain : son contrat (lu par soi seul) et l'unique action rouge du moment. */
export function Bureau({ contrat, nbMissions }: { contrat: MonContratDTO | null; nbMissions: number }) {
  const { agir, erreur, occupe } = useAgir();
  const feuille = useRef<HTMLDialogElement>(null);
  const fini = !contrat || contrat.etat === "rempli" || contrat.etat === "rate";
  const demander = () => agir("demander", demanderContrat);

  return (
    <section className="ct-bureau" aria-labelledby="ct-titre">
      <p className="ct-parrain">
        <img src={portraitFigurine("parrain", 128)} alt="" width={56} height={56} />
        <span>{parole(contrat)}</span>
      </p>
      <h1 id="ct-titre" className="ct-titre">
        Le contrat
      </h1>
      <div className="ct-table">
        {contrat ? (
          <Carte sorte={contrat.sorte} cible={contrat.cible} mission={contrat.mission} tampon={TAMPONS[contrat.etat] ?? "secret"} pied={pied(contrat)} />
        ) : (
          <div className="ct-pile" aria-label={`${nbMissions} contrats dans la pile`}>
            <span />
            <span />
            <span>
              <b>{nbMissions}</b> contrats dans la pile
            </span>
          </div>
        )}
      </div>
      <div className="ct-actions">
        <MessageErreur texte={erreur} />
        {fini && (
          <button type="button" className="bouton large" onClick={demander} aria-busy={occupe("demander")}>
            Demander un contrat
          </button>
        )}
        {contrat?.etat === "propose" && (
          <button type="button" className="bouton large" onClick={() => agir("accepter", () => accepterContrat(contrat.id))} aria-busy={occupe("accepter")}>
            Accepter le contrat
          </button>
        )}
        {contrat?.etat === "en_cours" && contrat.sorte === "vraie_vie" && (
          <button type="button" className="bouton large" onClick={() => feuille.current?.showModal()}>
            Envoyer la preuve
          </button>
        )}
        <Link href="/contrat/ecrire" className="bouton texte ct-ecrire">
          <Icone nom="crayon" /> Écrire un contrat
        </Link>
      </div>
      {contrat?.etat === "en_cours" && contrat.sorte === "vraie_vie" && <FeuillePreuve contrat={contrat} feuille={feuille} />}
    </section>
  );
}
