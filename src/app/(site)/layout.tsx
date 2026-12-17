import { EnTete } from "@/components/site/EnTete";

/** Pages du site avec le haut. Le diaporama de cérémonie est à part (plein écran). */
export default function LayoutSite({ children }: LayoutProps<"/">) {
  return (
    <>
      <EnTete />
      <main className="page pile contenu flex-1 content-start pt-4">{children}</main>
    </>
  );
}
