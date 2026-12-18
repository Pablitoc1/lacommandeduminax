import "@/styles/balance.css";
import "@/styles/file.css";

/** Les jeux en temps réel (La balance, La file) : leurs feuilles de style ne se chargent que sur leurs pages. */
export default function LayoutJouer({ children }: LayoutProps<"/jouer">) {
  return children;
}
