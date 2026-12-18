"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LONGUEUR_CODE, lireCode } from "@/lib/balance";
import { MessageErreur } from "@/components/ui/Erreur";
import { CreerSalon } from "./CreerSalon";
import { MiniCadran } from "./MiniCadran";
import { useSaisieRattrapee } from "@/components/ui/useSaisieRattrapee";

/** L'entrée de La balance : créer un salon (action principale) ou taper le code reçu sur Discord. */
export function Entree() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const champ = useSaisieRattrapee<HTMLInputElement>(code, (t) => setCode(t.toUpperCase()));
  const [erreur, setErreur] = useState<string | null>(null);
  const lu = lireCode(code);
  return (
    <div className="bl-entree">
      <MiniCadran className="bl-entree-cadran" />
      <h1 className="bl-titre">La balance</h1>
      <CreerSalon className="bouton large" echec={setErreur} />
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
