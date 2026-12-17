import Link from "next/link";
import type { CodeErreur } from "@/lib/types";
import { LienEntree } from "@/components/comptes/LienEntree";
import { Icone } from "./Icone";

/** Une lecture refusée : la phrase, et la suite logique (se connecter, revenir à l'accueil). */
export function Erreur({ erreur, message }: { erreur: CodeErreur; message: string }) {
  // Ne pas être connecté est normal (visiteur) : pas d'alerte, juste les deux portes d'entrée.
  if (erreur === "NON_CONNECTE") {
    return (
      <div className="vide">
        <p className="doux">{message}</p>
        <LienEntree vers="/connexion" className="bouton">
          Se connecter
        </LienEntree>
        <LienEntree vers="/inscription" className="bouton texte">
          Créer mon compte
        </LienEntree>
      </div>
    );
  }
  return (
    <div className="vide">
      <p className="erreur">
        <Icone nom="alerte" />
        {message}
      </p>
      <Link href="/" className="bouton second">
        Retour à l&apos;accueil
      </Link>
    </div>
  );
}

/** Message d'erreur d'un formulaire : couleur d'alerte, icône et phrase (jamais du rouge). */
export function MessageErreur({ texte, id }: { texte: string | null | undefined; id?: string }) {
  return (
    <p id={id} role="alert" className="erreur min-h-5">
      {texte && (
        <>
          <Icone nom="alerte" />
          {texte}
        </>
      )}
    </p>
  );
}
