"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { CreerSalon } from "@/components/balance/CreerSalon";
import { Icone } from "@/components/ui/Icone";

/**
 * Le widget de La balance sur l'accueil (docs/briefs/la-balance.md) : la balance de comptoir dont l'aiguille hésite,
 * créer un salon d'un toucher, ou entrer un code reçu. Pour tous, sans compte.
 */
export function WidgetBalance() {
  const router = useRouter();
  return (
    <section className="widget-bl" aria-labelledby="widget-bl-titre">
      <svg className="widget-bl-cadran" viewBox="0 0 120 72" aria-hidden="true">
        <path className="widget-bl-pied" d="M46 64h28l8 8H38z" />
        <path className="widget-bl-face" d="M8 64a52 52 0 0 1 104 0z" />
        <path className="widget-bl-z2" d="M60 64 L84 19 A52 52 0 0 1 100 32 Z" />
        <path className="widget-bl-z4" d="M60 64 L89 23 A52 52 0 0 1 94 27 Z" />
        <path className="widget-bl-aiguille" d="M60 64 L60 22" />
        <circle className="widget-bl-pivot" cx="60" cy="64" r="5" />
      </svg>
      <h2 id="widget-bl-titre">La balance</h2>
      <div className="widget-bl-actions">
        <CreerSalon className="bouton second widget-bl-creer" echec={() => router.push("/jouer")}>
          <Icone nom="plus" />
          <span className="widget-bl-mot">Créer un salon</span>
        </CreerSalon>
        <Link href="/jouer" prefetch={false} className="bouton texte">
          J&apos;ai un code
        </Link>
      </div>
    </section>
  );
}
