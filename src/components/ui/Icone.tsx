/** Icônes du comptoir : trait de 1,9 sur une grille de 24 (docs/design/comptoir/systeme.html). */
const TRACES = {
  plus: "M12 5v14M5 12h14",
  coche: "M5 12.5 10 17.500 19 7",
  croix: "M6 6l12 12M18 6 6 18",
  gauche: "M14.500 5 7.500 12l7 7",
  droite: "M9.500 5l7 7-7 7",
  alerte: "M12 4 21 19.500H3ZM12 10v4M12 16.800h.01",
  aide: "M12 3.500a8.500 8.500 0 1 0 .01 0ZM9.700 9.500a2.400 2.400 0 1 1 3.500 2.200c-.8.4-1.200.9-1.200 1.800M12 16.500h.01",
  photo: "M4 7h4l1.500-2.500h5L16 7h4v12H4ZM12 9.500a3.200 3.200 0 1 0 .01 0Z",
  cle: "M8 8.500a4 4 0 1 0 .01 0ZM12 12.500h9v3.500M17 12.500V15",
  trophee: "M8 4h8v6a4 4 0 0 1-8 0ZM8 6H4.5c0 3 1.5 4.5 3.7 4.8M16 6h3.5c0 3-1.5 4.5-3.7 4.8M12 14v3.5M8.5 20h7",
  maison: "M4 11 12 4l8 7v9h-5.5v-6h-5v6H4Z",
  poubelle: "M5 7h14M9 7V4.500h6V7M7 7l1 13h8l1-13",
  crayon: "M5 19l1-4L16 5l3 3L9 18ZM14 7l3 3",
  recherche: "M10.500 4.500a6 6 0 1 0 .01 0ZM15 15l5 5",
  reglages: "M4 8h9M17 8h3M15 5.500v5M4 16h3M11 16h9M9 13.500v5",
  horloge: "M12 3.500a8.500 8.500 0 1 0 .01 0ZM12 7.500V12l3 2",
  lecture: "M8 5.200v13.600L19 12Z",
  pause: "M8.500 5.500v13M15.500 5.500v13",
  grille: "M4 4h6.500v6.500H4ZM13.500 4H20v6.500h-6.500ZM4 13.500h6.500V20H4ZM13.500 13.500H20V20h-6.500Z",
  liste: "M9 6h11M9 12h11M9 18h11M4.500 6h.01M4.500 12h.01M4.500 18h.01",
  cadenas: "M6 11h12v9H6ZM8.500 11V8a3.500 3.500 0 0 1 7 0v3",
  sortie: "M10 4H5v16h5M14 8l4 4-4 4M18 12H9",
  contrat: "M6 3.500h9l3 3v14H6ZM9 9h6M9 12.500h6M9 16h2.500M15.500 17.500a1.800 1.800 0 1 0 .01 0Z",
  son: "M4 9.500h3.500L12 5.500v13l-4.500-4H4ZM15.500 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11",
  muet: "M4 9.500h3.500L12 5.500v13l-4.500-4H4ZM16 9.500l5 5M21 9.500l-5 5",
  lune: "M19.500 14.500A7.500 7.500 0 1 1 9.500 4.500a6 6 0 0 0 10 10Z",
  enveloppe: "M3.500 6h17v12h-17ZM3.500 6.500l8.500 6.500 8.500-6.500",
  figurine: "M12 3a4.500 4.500 0 1 0 .01 0ZM7.500 21v-4.500a4.500 4.500 0 0 1 9 0V21M9.500 21h5",
  pinceau: "M19.500 4.500l-8 8M11.500 12.500a3 3 0 0 0-4.200 0c-1.200 1.200-.8 3.200-3.300 4.400 3.200 1.600 6.300 1 7.500-.3a3 3 0 0 0 0-4.100Z",
  de: "M5 5h14v14H5ZM9 9h.01M15 9h.01M12 12h.01M9 15h.01M15 15h.01",
  defaire: "M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3",
  manette: "M6 8h12a4 4 0 0 1 3.900 4.900l-1 4A3 3 0 0 1 15.600 18L14 16h-4l-1.600 2a3 3 0 0 1-5.300-1.100l-1-4A4 4 0 0 1 6 8ZM8 11v3M6.500 12.500h3M16 11.500h.01M17.500 13.500h.01",
} as const;

export type NomIcone = keyof typeof TRACES;

export function Icone({ nom, className = "ic" }: { nom: NomIcone; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d={TRACES[nom]} />
    </svg>
  );
}

/** Une icône par thème des Jungles (d'après l'aperçu « The Jungles 2026 »). Thème inconnu : une étoile. */
const THEMES: [RegExp, string][] = [
  [/ann[ée]e/i, "M12 3l2.600 5.600 6 .7-4.500 4.100 1.200 6L12 16.400 6.700 19.400l1.200-6-4.500-4.100 6-.7Z"],
  [/musique/i, "M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"],
  [/s[ée]rie/i, "M3 6h18v12H3ZM8 2l4 4 4-4M8 21h8"],
  [/anim|manga/i, "M21 12a8 8 0 0 1-11.600 7.100L4 20l1-4.600A8 8 0 1 1 21 12Z"],
  [/cin[ée]ma|film/i, "M3 10h18v10H3ZM3 10l1.500-5.500 17 4.500L21 10M8 5.500l2 4.500M13.500 7l2 3"],
  [/jeu/i, "M6 8h12a4 4 0 0 1 3.900 4.900l-1 4A3 3 0 0 1 15.600 18L14 16h-4l-1.600 2a3 3 0 0 1-5.300-1.100l-1-4A4 4 0 0 1 6 8ZM8 11v3M6.500 12.500h3M16 11.500h.01M17.500 13.500h.01"],
  [/culture|internet/i, "M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2ZM4 21a2 2 0 0 1 2-2h13v2M9 8h6M9 11h4"],
  [/moment/i, "M3 5h18v14H3ZM9 8.200a1.800 1.800 0 1 0 .01 0ZM21 16l-5-5-8 8"],
  [/^top/i, "M8 3h8v6a4 4 0 0 1-8 0ZM8 5H5a3 3 0 0 0 3 4M16 5h3a3 3 0 0 1-3 4M12 13v4M8 21h8M9 17h6"],
  [/^et /i, "M12 3a7 7 0 1 0 .01 0ZM7 20h10M9 17l-1 3M15 17l1 3M9 8.500a3.500 3.500 0 0 1 3-2.400"],
];

export function IconeTheme({ nom, className = "ic" }: { nom: string; className?: string }) {
  const trace = THEMES.find(([motif]) => motif.test(nom))?.[1] ?? THEMES[0][1];
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d={trace} />
    </svg>
  );
}

/** La sonnette, logo du site. */
export function Sonnette({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 40" aria-hidden="true" className={className}>
      <path d="M21 8V5.5h-2.500a2.500 2.500 0 0 1 0-5h11a2.500 2.500 0 0 1 0 5H27V8a19 19 0 0 1 17 19v2H4v-2A19 19 0 0 1 21 8ZM2 32h44v3a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4Z" />
    </svg>
  );
}
