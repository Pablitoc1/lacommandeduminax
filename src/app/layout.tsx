import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "La Commande du Minax", template: "%s · La Commande du Minax" },
  description: "Le site de la bande : awards, tier lists, mini-jeux et plus encore.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#e4e8ea",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className="h-full antialiased">
      <head>
        {/* La police du comptoir arrive avec la page : pas d'affichage provisoire dans une autre police. */}
        <link rel="preload" href="/polices/geologica-400.woff2" as="font" type="font/woff2" crossOrigin="" />
        <link rel="preload" href="/polices/geologica-600.woff2" as="font" type="font/woff2" crossOrigin="" />
      </head>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
