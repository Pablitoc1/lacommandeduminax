import Link from "next/link";
import type { EditionDTO, EditionResumeDTO, Phase } from "@/lib/types";
import { LienEntree } from "@/components/comptes/LienEntree";
import { consigneDatee } from "@/components/libelles";
import { Icone } from "@/components/ui/Icone";
import { Progression } from "@/components/ui/Progression";
import { Figurine } from "./Figurine";

/** Les trois temps que voient les amis. Les nominations sont le passage entre « Proposer » et « Voter ». */
const TEMPS = [
  { nom: "Proposer", detail: "Tes candidats" },
  { nom: "Voter", detail: "Parmi les nommés" },
  { nom: "Cérémonie", detail: "En direct" },
] as const;

/** Où en est chaque temps selon l'étape : fini, en cours, à venir. */
function etatDesTemps(phase: Phase): ("fait" | "ici" | "apres")[] {
  switch (phase) {
    case "preparation":
      return ["apres", "apres", "apres"];
    case "propositions":
      return ["ici", "apres", "apres"];
    case "nominations":
      return ["fait", "apres", "apres"];
    case "vote":
      return ["fait", "ici", "apres"];
    case "ceremonie":
      return ["fait", "fait", "ici"];
    case "publiee":
      return ["fait", "fait", "fait"];
  }
}

/** Une ligne sous le titre : ce qui se passe maintenant. */
const MAINTENANT: Record<Phase, string> = {
  preparation: "Bientôt les propositions",
  propositions: "Propositions ouvertes",
  nominations: "Les nommés sont connus",
  vote: "Le vote est ouvert",
  ceremonie: "Votes clos, place au show",
  publiee: "Le palmarès est tombé",
};

/** Le bouton rouge d'un membre, et où il mène. */
function actionMembre(e: EditionDTO, admin: boolean): { texte: string; lien: string } | null {
  const { phase, progression } = e;
  const aFaire = phase === "propositions" || phase === "vote";
  if (aFaire && progression.total > 0 && progression.faites >= progression.total) return { texte: "Voir mes réponses", lien: "/jungles?q=recap" };
  if (phase === "propositions") return { texte: progression.faites > 0 ? "Continuer" : "Proposer mes candidats", lien: "/jungles?q=suite" };
  if (phase === "vote") return { texte: progression.faites > 0 ? "Continuer le vote" : "Voter", lien: "/jungles?q=suite" };
  if (phase === "nominations") return { texte: "Voir les nommés", lien: "/jungles" };
  if (phase === "publiee") return { texte: "Voir le palmarès", lien: `/historique/${e.id}` };
  if (phase === "ceremonie" && admin) return { texte: "Ouvrir le diaporama", lien: "/ceremonie" };
  return null;
}

/**
 * L'affiche des awards en tête de l'accueil : le titre en grand, la bande sous la cloche, les trois temps,
 * et l'action du moment. Visiteur : créer son compte. Posée sur le comptoir comme un objet, en jaune.
 */
export function Affiche({
  edition,
  perso,
  connecte,
  admin = false,
  figurine = false,
}: {
  edition: EditionResumeDTO | null;
  perso: EditionDTO | null;
  connecte: boolean;
  admin?: boolean;
  /** Le membre de la bande en 3D qui lâche sa phrase : sur l'accueil seulement. */
  figurine?: boolean;
}) {
  const phase: Phase = perso?.phase ?? edition?.phase ?? "preparation";
  const nom = edition?.nom ?? perso?.nom ?? "The Jungles";
  const annee = edition?.annee ?? perso?.annee ?? new Date().getFullYear();
  const numero = edition?.numero ?? perso?.numero;
  const temps = etatDesTemps(phase);
  const action = perso ? actionMembre(perso, admin) : null;
  const calendrier = perso?.calendrier ?? edition?.calendrier ?? null;
  const lienCeremonie = perso && (phase === "vote" || phase === "ceremonie") && !(phase === "ceremonie" && admin) ? perso.calendrier.lienCeremonie : null;
  const avance = perso && (phase === "propositions" || phase === "vote") && perso.progression.total > 0 ? perso.progression : null;

  return (
    <section className="affiche" data-perso={figurine || undefined} aria-labelledby="affiche-titre">
      <div className="affiche-texte">
        <p className="affiche-sur">
          {numero ? `${numero}e édition · ` : ""}
          {edition || perso ? MAINTENANT[phase] : "Bientôt"}
        </p>
        <h2 id="affiche-titre" className="affiche-nom">
          {nom} <span>{annee}</span>
        </h2>
      </div>

      {figurine && <Figurine />}

      <ol className="temps" aria-label="Les étapes">
        {TEMPS.map((t, i) => (
          <li key={t.nom} data-etat={temps[i]} aria-current={temps[i] === "ici" ? "step" : undefined}>
            <i aria-hidden="true">{temps[i] === "fait" ? <Icone nom="coche" /> : i + 1}</i>
            <b>{t.nom}</b>
            <span>{t.detail}</span>
          </li>
        ))}
      </ol>

      <div className="affiche-actions">
        {calendrier && <p className="affiche-quand">{consigneDatee(phase, calendrier)}</p>}
        {avance && <Progression faites={avance.faites} total={avance.total} libelle="Ton avancement" />}
        {!connecte ? (
          <>
            <LienEntree vers="/inscription" className="bouton large">
              Créer mon compte
            </LienEntree>
            <LienEntree vers="/connexion" className="bouton texte">
              Se connecter
            </LienEntree>
          </>
        ) : action ? (
          <Link href={action.lien} className="bouton large">
            {action.texte}
          </Link>
        ) : null}
        {lienCeremonie && (
          <a href={lienCeremonie} className={action ? "bouton second large" : "bouton large"} target="_blank" rel="noopener noreferrer">
            Rejoindre la cérémonie
          </a>
        )}
      </div>
    </section>
  );
}
