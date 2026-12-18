"use client";

/* eslint-disable @next/next/no-img-element -- portraits des membres */
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { MessageErreur } from "@/components/ui/Erreur";
import { portraitFigurine } from "@/lib/figurines";
import { REGLAGES_NAIN_DEFAUT, type MembreEnLigne, type Presence } from "@/lib/nain";
import type { Resultat } from "@/lib/types";
import { Coin, Regles, TitreNain } from "./commun";
import { ligne } from "./lignes";
import { Nain } from "./Nain";

/**
 * L'accueil du nain : défier quelqu'un qui est en ligne maintenant (action principale), ou ouvrir un salon et envoyer
 * le lien. Les salons sont ceux de La balance (le PO, 18/12). Sans compte : on ouvre un salon, c'est tout.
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

  const texte = cible ? ligne("choisi", cible.id, cible.nom) : enLigne.length ? ligne("accueil", "accueil") : ligne("seul", "seul");

  return (
    <div className="bl-plein nn">
      <div className="nn-entree">
        <div className="bl-haut">
          <span />
          <Coin />
        </div>
        <TitreNain />
        <Nain texte={texte} cle={texte} />
        <Regles temps={REGLAGES_NAIN_DEFAUT.temps} />
        {enLigne.length > 0 && (
          <div className="nn-carte nn-en-ligne">
            <div className="nn-carte-tete">
              <span id="nn-en-ligne-titre">En ligne maintenant</span>
              <button type="button" className="nn-pastille" onClick={() => void ouvrir()} disabled={envoi}>
                Créer un salon
              </button>
            </div>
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
          </div>
        )}
        <MessageErreur texte={erreur} />
        <div className="bl-bas">
          {enLigne.length > 0 ? (
            <button type="button" className="bouton large" disabled={!cible || envoi} aria-busy={envoi} onClick={() => cible && void ouvrir(cible.id)}>
              {cible ? `Défier ${cible.nom}` : "Choisis qui défier"}
            </button>
          ) : (
            <button type="button" className="bouton large" disabled={envoi} aria-busy={envoi} onClick={() => void ouvrir()}>
              Créer un salon
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
