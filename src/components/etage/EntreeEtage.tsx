"use client";

/* eslint-disable @next/next/no-img-element -- figurines, petites images fixes */
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { MessageErreur } from "@/components/ui/Erreur";
import { useAmbiance } from "@/components/son/useAmbiance";
import { imageBande, portraitFigurine } from "@/lib/figurines";
import { NB_ETAGES, SECURITE } from "@/lib/etage";
import type { Resultat } from "@/lib/types";
import { Coin, TitreEtage } from "./commun";

const DEVANT = ["chat", "gorille", "parrain", "ours", "randonneur"];

/** L'arche de la cabine, en laiton : les portes s'ouvrent sur ceux qui montent. */
export function Arche({ figurines, ouverte }: { figurines: readonly string[]; ouverte: boolean }) {
  return (
    <div className="de-scene">
      <div className="de-arche" data-ouverte={ouverte ? "" : undefined}>
        <div className="de-interieur" data-n={Math.min(5, figurines.length)}>
          {figurines.slice(0, 5).map((f, i) => (
            <img key={`${f}-${i}`} src={imageBande(`/bande/entiere/${f}.webp`)} alt="" width={480} height={640} />
          ))}
          <span className="de-battant" data-cote="g" />
          <span className="de-battant" data-cote="d" />
        </div>
      </div>
    </div>
  );
}

/** Les trois règles, en images : quinze étages, la majorité, deux étages de sécurité. */
export function Regles() {
  return (
    <ul className="de-regles">
      <li>
        <span className="de-vis de-vis-etages" aria-hidden="true">
          {Array.from({ length: NB_ETAGES }, (_, i) => (
            <i key={i} data-ok={i < 6 ? "" : undefined} style={{ height: `${30 + i * 4.6}%` }} />
          ))}
        </span>
        <span>
          <b>{NB_ETAGES} étages</b>de plus en plus durs
        </span>
      </li>
      <li>
        <span className="de-vis de-vis-vote" aria-hidden="true">
          {["chat", "ours", "gorille"].map((f) => (
            <img key={f} src={portraitFigurine(f, 128)} alt="" width={128} height={128} />
          ))}
          <span>3/5</span>
        </span>
        <span>
          <b>La majorité</b>répond pour tous
        </span>
      </li>
      <li>
        <span className="de-vis" aria-hidden="true">
          <span className="de-vis-surete">
            <i />
            <i />
          </span>
        </span>
        <span>
          <b>{SECURITE.length} étages</b>de sécurité
        </span>
      </li>
    </ul>
  );
}

/** L'accueil du jeu : ouvrir une cabine, puis envoyer le lien. Avec ou sans compte. */
export function EntreeEtage() {
  const router = useRouter();
  const [ouverte, setOuverte] = useState(false);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  useAmbiance("etage");

  useEffect(() => {
    const t = setTimeout(() => setOuverte(true), 350);
    return () => clearTimeout(t);
  }, []);

  const ouvrir = async () => {
    setEnvoi(true);
    setErreur(null);
    setOuverte(false);
    try {
      const r = (await (await fetch("/api/etage", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" })).json()) as Resultat<{ code: string }>;
      if (r.ok) return router.push(`/jouer/${r.donnees.code}`);
      setErreur(r.message);
    } catch {
      setErreur("Réseau coupé. Réessaie.");
    }
    setOuverte(true);
    setEnvoi(false);
  };

  return (
    <div className="bl-plein de">
      <div className="de-ecran de-entree">
        <div className="de-haut">
          <span />
          <span />
          <Coin />
        </div>
        <TitreEtage sous />
        <Arche figurines={DEVANT} ouverte={ouverte} />
        <Regles />
        <MessageErreur texte={erreur} />
        <div className="bl-bas">
          <button type="button" className="bouton large" disabled={envoi} aria-busy={envoi} onClick={() => void ouvrir()}>
            Ouvrir une cabine
          </button>
        </div>
      </div>
    </div>
  );
}
