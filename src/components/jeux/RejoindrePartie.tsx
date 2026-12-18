"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LONGUEUR_CODE, lireCode } from "@/lib/balance";
import { useSaisieRattrapee } from "@/components/ui/useSaisieRattrapee";

/**
 * Un seul champ pour rejoindre n'importe quel jeu en direct avec le code reçu (sur Discord, par exemple).
 * Aujourd'hui les salons de La balance ; les prochains jeux en direct passeront par le même salon.
 */
export function RejoindrePartie() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const champ = useSaisieRattrapee<HTMLInputElement>(code, (t) => setCode(t.toUpperCase()));
  const lu = lireCode(code);
  return (
    <form
      className="rejoindre-partie"
      onSubmit={(e) => {
        e.preventDefault();
        if (lu) router.push(`/jouer/${lu}`);
      }}
    >
      <label>
        <span className="cache">Code d&apos;une partie</span>
        <input
          ref={champ}
          className="saisie"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="Code d'une partie"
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
  );
}
