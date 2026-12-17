import "@/styles/tierlist.css";

/** La rubrique Tierlist : sa feuille de style ne se charge que sur ses pages. */
export default function LayoutTierlist({ children }: LayoutProps<"/tierlist">) {
  return children;
}
