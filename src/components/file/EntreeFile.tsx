"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LONGUEUR_CODE, lireCode } from "@/lib/balance";
import type { Resultat } from "@/lib/types";
import { MessageErreur } from "@/components/ui/Erreur";
import { useSaisieRattrapee } from "@/components/ui/useSaisieRattrapee";

/** L'entrée de La file : ouvrir un salon (action principale) ou taper le code reçu. */
export function EntreeFile() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const champ = useSaisieRattrapee<HTMLInputElement>(code, (t) => setCode(t.toUpperCase()));
  const [erreur, setErreur] = useState<string | null>(null);
  const [cree, setCree] = useState(false);
  const lu = lireCode(code);
  return (
    <div className="bl-entree lf-entree">
      <span className="lf-entree-ticket" aria-hidden="true">
        07
      </span>
      <h1 className="bl-titre">La file</h1>
      <button
        type="button"
        className="bouton large"
        aria-busy={cree}
        disabled={cree}
        onClick={async () => {
          setCree(true);
          try {
            const r = (await (await fetch("/api/file", { method: "POST" })).json()) as Resultat<{ code: string }>;
            if (r.ok) return router.push(`/jouer/${r.donnees.code}`);
            setErreur(r.message);
          } catch {
            setErreur("Réseau coupé. Réessaie.");
          }
          setCree(false);
        }}
      >
        Créer un salon
      </button>
      <form
        className="bl-rejoindre-code"
        onSubmit={(e) => {
          e.preventDefault();
          if (lu) router.push(`/jouer/${lu}`);
        }}
      >
        <label>
          <span className="cache">Code du salon</span>
          <input
            ref={champ}
            className="saisie"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="Code"
            maxLength={LONGUEUR_CODE + 3}
            autoCapitalize="characters"
            autoComplete="off"
            spellCheck={false}
          />
        </label>
        <button type="submit" className="bouton second" disabled={!lu}>
          Rejoindre
        </button>
      </form>
      <MessageErreur texte={erreur} />
    </div>
  );
}
