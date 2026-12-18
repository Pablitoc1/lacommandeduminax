import "@/styles/balance.css";
import "@/styles/file.css";
import "@/styles/nain.css";

/** Les jeux en temps réel (La balance, La file, Le nain et les 5 questions) : leurs feuilles de style ne se chargent que sur leurs pages. */
export default function LayoutJouer({ children }: LayoutProps<"/jouer">) {
  return children;
}
