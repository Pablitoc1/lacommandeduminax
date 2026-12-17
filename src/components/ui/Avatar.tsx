import type { MembreDTO } from "@/lib/types";

function initiale(nom: string): string {
  return (nom.trim()[0] ?? "?").toUpperCase();
}

/** Une personne : sa photo, sinon son initiale (en attendant les figurines). */
export function Avatar({
  membre,
  grande = false,
  taille,
}: {
  membre: Pick<MembreDTO, "nomAffiche" | "photo">;
  grande?: boolean;
  taille?: "xl";
}) {
  const classe = `tete${grande ? " grande" : ""}${taille ? ` ${taille}` : ""}`;
  if (membre.photo) {
    // eslint-disable-next-line @next/next/no-img-element -- images déjà réduites par notre serveur
    return <img src={membre.photo.urlVignette} alt="" className={classe} />;
  }
  return (
    <span aria-hidden="true" className={classe}>
      {initiale(membre.nomAffiche)}
    </span>
  );
}
