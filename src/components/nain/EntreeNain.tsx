"use client";

/* eslint-disable @next/next/no-img-element -- portraits des membres */
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { MessageErreur } from "@/components/ui/Erreur";
import { portraitFigurine } from "@/lib/figurines";
import { REGLAGES_NAIN_DEFAUT, type MembreEnLigne, type Presence } from "@/lib/nain";
import type { Resultat } from "@/lib/types";
import { AccueilJeu, JaiUnCode, SaisieCode } from "@/components/jeux/accueil";
import { Etapes, Gestes } from "@/components/jeux/aide";
import { TitreNain } from "./commun";
import { DemoNain } from "./DemoNain";

/**
 * L'accueil du nain (docs/design/accueil-jeux/) : un duel se joue tout seul en fond ; défier quelqu'un qui est en ligne
 * maintenant (action principale), ou ouvrir un salon et envoyer le lien. Sans compte : on ouvre un salon, c'est tout.
 */
export function EntreeNain({ connecte }: { connecte: boolean }) {
  const router = useRouter();
  const [enLigne, setEnLigne] = useState<MembreEnLigne[]>([]);
  const [choisi, setChoisi] = useState<MembreEnLigne | null>(null);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    if (!connecte) return;
    let vivant = true;
    const lire = async () => {
      if (document.hidden) return;
      try {
        const p = (await (await fetch("/api/presence", { cache: "no-store" })).json()) as Presence;
        if (vivant) setEnLigne(p.enLigne);
      } catch {
        /* réseau coupé : on garde la liste */
      }
    };
    void lire();
    const i = setInterval(lire, 10_000);
    return () => {
      vivant = false;
      clearInterval(i);
    };
  }, [connecte]);

  const cible = choisi && enLigne.some((m) => m.id === choisi.id) ? choisi : null;

  const ouvrir = async (defier?: string) => {
    setEnvoi(true);
    setErreur(null);
    try {
      const r = (await (
        await fetch("/api/nain", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(defier ? { defier } : {}) })
      ).json()) as Resultat<{ code: string }>;
      if (r.ok) return router.push(`/jouer/${r.donnees.code}`);
      setErreur(r.message);
    } catch {
      setErreur("Réseau coupé. Réessaie.");
    }
    setEnvoi(false);
  };

  const creer = (
    <button type="button" className={enLigne.length ? "bouton texte" : "bouton large"} disabled={envoi} aria-busy={envoi && !cible} onClick={() => void ouvrir()}>
      Créer un salon
    </button>
  );

  return (
    <AccueilJeu
      className="nn nn-accueil"
      titre={<TitreNain balise="span" />}
      phrase="Un duel. Le plus rapide gagne."
      demo={<DemoNain />}
      aide={<AideNain />}
      action={
        enLigne.length > 0 ? (
          <div className="nn-defier">
            <span id="nn-en-ligne-titre" className="nn-en-ligne-titre">
              En ligne maintenant
            </span>
            <div className="nn-membres" role="radiogroup" aria-labelledby="nn-en-ligne-titre">
              {enLigne.slice(0, 8).map((m) => (
                <button key={m.id} type="button" role="radio" aria-checked={cible?.id === m.id} onClick={() => setChoisi(m)} data-son="toucher">
                  <span className="nn-membre-tete">
                    <img src={portraitFigurine(m.figurine, 128)} alt="" width={128} height={128} />
                  </span>
                  <span className="nn-membre-nom">{m.nom}</span>
                </button>
              ))}
            </div>
            <button type="button" className="bouton large" disabled={!cible || envoi} aria-busy={envoi && !!cible} onClick={() => cible && void ouvrir(cible.id)}>
              {cible ? `Défier ${cible.nom}` : "Choisis qui défier"}
            </button>
          </div>
        ) : (
          creer
        )
      }
      second={
        <>
          <div className="nn-seconds">
            {enLigne.length > 0 && creer}
            <JaiUnCode>{() => <SaisieCode />}</JaiUnCode>
          </div>
          <MessageErreur texte={erreur} />
        </>
      }
    />
  );
}

/** L'aide du nain : les règles en étapes, la commande pour répondre. */
export function AideNain() {
  return (
    <>
      <Etapes
        etapes={[
          { titre: "5 questions", detail: "de culture générale, 4 choix chacune." },
          { titre: `${REGLAGES_NAIN_DEFAUT.temps} secondes`, detail: "au plus pour répondre. L'autre ne voit pas ton choix." },
          { titre: "Juste et vite", detail: "de 1 000 à 500 points. Faux : zéro." },
          { titre: "La dernière", detail: "compte double." },
        ]}
      />
      <Gestes commandes={[{ action: "Répondre", doigt: "toucher", touches: ["1", "2", "3", "4"], detail: "ou A, B, C, D" }]} />
      <p>Un contre un, à distance. Défie quelqu&apos;un en ligne, ou envoie le lien.</p>
    </>
  );
}
