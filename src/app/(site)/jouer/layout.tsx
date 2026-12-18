import "@/styles/balance.css";

/** Les jeux en temps réel : leur feuille de style ne se charge que sur leurs pages. */
export default function LayoutJouer({ children }: LayoutProps<"/jouer">) {
  return children;
}
