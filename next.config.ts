import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Serveur Node autonome : l'application tient dans une petite image Docker.
  output: "standalone",
  // N'annonce pas « Next.js » dans les réponses du serveur.
  poweredByHeader: false,
  // Les têtes du logo changent de nom (?v=) quand elles changent : le navigateur peut les garder.
  async headers() {
    return [{ source: "/bande/:image*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] }];
  },
  // Nos images sont déjà réduites en WebP par sharp à l'envoi.
  images: { unoptimized: true },
  // Bibliothèques natives à charger telles quelles côté serveur.
  serverExternalPackages: ["sharp", "@node-rs/argon2"],
  // Réglages par défaut de Next.js 16.5 (create-next-app).
  cacheComponents: true,
  partialPrefetching: true,
  // Tailwind CSS 4 passe par le chargeur Turbopack (méthode par défaut de Next.js 16.5).
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
