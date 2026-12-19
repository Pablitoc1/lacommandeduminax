/* eslint-disable @next/next/no-img-element -- têtes de la bande, petites images fixes */
import Link from "next/link";
import { portraitFigurine } from "@/lib/figurines";
import { FIGURINES_BANDE, teteFigurine } from "@/lib/tierlist";
import { Icone } from "@/components/ui/Icone";
import type { CarteJeu as Carte, IdJeu } from "./cartes";

/** Le dessin de chaque jeu, dans sa matière : le parrain dans l'ombre, la balance de comptoir, l'ardoise, le ticket de la file, le nain du quiz, le cadran de l'ascenseur, le rat qui court, le ballon de La lucarne. */
function Dessin({ id }: { id: IdJeu }) {
  switch (id) {
    case "contrat":
      return <img className="cj-parrain" src={portraitFigurine("parrain", 256)} alt="" width={256} height={256} loading="lazy" />;
    case "balance":
      return (
        <svg className="cj-cadran" viewBox="0 0 120 72">
          <path className="cj-cadran-pied" d="M46 64h28l8 8H38z" />
          <path className="cj-cadran-face" d="M8 64a52 52 0 0 1 104 0z" />
          <path className="cj-cadran-zone" d="M60 64 L84 19 A52 52 0 0 1 100 32 Z" />
          <path className="cj-cadran-aiguille" d="M60 64 L86 26" />
          <circle className="cj-cadran-pivot" cx="60" cy="64" r="5" />
        </svg>
      );
    case "tierlist":
      return (
        <span className="cj-ardoise">
          <span className="cj-rangs">
            <b>S</b>
            <b>A</b>
            <b>B</b>
          </span>
          <span className="cj-tetes">
            {FIGURINES_BANDE.slice(0, 3).map((f) => (
              <img key={f} src={teteFigurine(f)} alt="" width={40} height={40} loading="lazy" />
            ))}
          </span>
        </span>
      );
    case "file":
      return <span className="cj-ticket">07</span>;
    case "nain":
      return <img className="cj-parrain cj-nain" src={portraitFigurine("nain", 256)} alt="" width={256} height={256} loading="lazy" />;
    case "etage":
      return (
        <svg className="cj-etage" viewBox="0 0 112 62">
          <path className="cj-etage-face" d="M4 54a52 52 0 0 1 104 0z" />
          <path className="cj-etage-aiguille" d="M56 54 L56 16" />
          <circle className="cj-etage-pivot" cx="56" cy="54" r="5" />
        </svg>
      );
    case "course":
      return <img className="cj-parrain cj-coureur" src={portraitFigurine("coureur", 256)} alt="" width={256} height={256} loading="lazy" />;
    case "lucarne":
      return (
        <svg className="cj-ballon" viewBox="0 0 64 64">
          <circle className="cj-ballon-cuir" cx="32" cy="32" r="28" />
          <path className="cj-ballon-pan" d="M32 21l10.5 7.6-4 12.4h-13l-4-12.4z" />
          <path className="cj-ballon-pan" d="M32 4.5V12M8 23l6 4.5M56 23l-6 4.5M17 54l4-7M47 54l-4-7" />
        </svg>
      );
  }
}

/**
 * La carte d'un jeu, la même partout (le PO, 18/12) : petite dans le carrousel de l'accueil, grande dans Jeux.
 * Toute la carte se touche. Pas de rouge : il reste à l'action principale de l'écran.
 */
export function CarteJeu({ carte, taille }: { carte: Carte; taille: "petite" | "grande" }) {
  const contenu = (
    <>
      <span className="carte-jeu-dessin" aria-hidden="true">
        <Dessin id={carte.id} />
      </span>
      <b className="carte-jeu-nom">{carte.nom}</b>
      {taille === "grande" && <span className="carte-jeu-accroche">{carte.accroche}</span>}
      <span className="carte-jeu-etat" data-a-toi={carte.aToi || undefined}>
        {carte.etat}
      </span>
    </>
  );
  if (!carte.href)
    return (
      <div className="carte-jeu" data-jeu={carte.id} data-taille={taille} data-bientot="">
        {contenu}
      </div>
    );
  return (
    <Link href={carte.href} prefetch={false} className="carte-jeu" data-jeu={carte.id} data-taille={taille}>
      {contenu}
    </Link>
  );
}

/** La dernière carte du carrousel : tous les jeux. */
export function CarteTousLesJeux({ nombre }: { nombre: number }) {
  return (
    <Link href="/jeux" className="carte-jeu" data-jeu="tous" data-taille="petite">
      <span className="carte-jeu-dessin" aria-hidden="true">
        <Icone nom="grille" />
      </span>
      <b className="carte-jeu-nom">Tous les jeux</b>
      <span className="carte-jeu-etat">{nombre} jeux</span>
    </Link>
  );
}

/** Le carrousel de l'accueil : le titre « Jeux » et « Tout voir », puis les cartes qu'on fait glisser du doigt. `avant` : une carte de plus, juste avant « Tous les jeux » (Inviter). */
export function RangeeJeux({ cartes, avant }: { cartes: Carte[]; avant?: React.ReactNode }) {
  return (
    <section className="rangee-jeux" aria-labelledby="rangee-jeux-titre">
      <div className="rangee-jeux-tete">
        <h2 id="rangee-jeux-titre">Jeux</h2>
        <Link href="/jeux" className="rangee-jeux-tout">
          Tout voir
          <Icone nom="droite" />
        </Link>
      </div>
      <ul className="carrousel-jeux">
        {cartes.map((c) => (
          <li key={c.id}>
            <CarteJeu carte={c} taille="petite" />
          </li>
        ))}
        {avant && <li>{avant}</li>}
        <li>
          <CarteTousLesJeux nombre={cartes.length} />
        </li>
      </ul>
    </section>
  );
}
