/** Les icônes des cartes (maquette docs/design/recap/v3/) : trait sur une grille de 24, la couleur du texte. */
const TRACES = {
  verrou: "M5 11h14v10H5zM8 11V8a4 4 0 0 1 8 0v3",
  partager: "M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6",
  telecharger: "M12 3v12M7 10l5 5 5-5M5 21h14",
  tout: "M3 8a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM8 3h11a2 2 0 0 1 2 2v12",
  ticket: "M6 2h12v20l-3-2-3 2-3-2-3 2zM9 7h6M9 11h6M9 15h4",
  pdf: "M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6M8 14h8M8 17h5",
  detail: "M4 6h16M4 12h16M4 18h10",
  fermer: "M6 6l12 12M18 6 6 18",
  gauche: "M15 5l-7 7 7 7",
  droite: "M9 5l7 7-7 7",
  texte: "M5 7h14M5 12h14M5 17h9",
} as const;

export type NomIconeCarte = keyof typeof TRACES;

export function IconeCarte({ nom, className }: { nom: NomIconeCarte; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={TRACES[nom]} />
    </svg>
  );
}

/** Le cadenas d'une réponse secrète, à la taille du texte. */
export const Verrou = () => <IconeCarte nom="verrou" className="kc-verrou" />;
