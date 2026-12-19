"use client";

/* eslint-disable @next/next/no-img-element -- figurines, petites images fixes */
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AccueilJeu, JaiUnCode, SaisieCode } from "@/components/jeux/accueil";
import { MessageErreur } from "@/components/ui/Erreur";
import { useAmbiance } from "@/components/son/useAmbiance";
import { portraitFigurine } from "@/lib/figurines";
import { NB_ETAGES, SECURITE } from "@/lib/etage";
import type { Resultat } from "@/lib/types";
import { DemoEtage } from "./DemoEtage";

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

/** L'accueil du jeu : une montée se joue toute seule, puis « Ouvrir une cabine ». Avec ou sans compte. */
export function EntreeEtage() {
  const router = useRouter();
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  useAmbiance("etage");

  const ouvrir = async () => {
    setEnvoi(true);
    setErreur(null);
    try {
      const r = (await (await fetch("/api/etage", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" })).json()) as Resultat<{ code: string }>;
      if (r.ok) return router.push(`/jouer/${r.donnees.code}`);
      setErreur(r.message);
    } catch {
      setErreur("Réseau coupé. Réessaie.");
    }
    setEnvoi(false);
  };
  const bouton = (
    <button type="button" className="bouton large" disabled={envoi} aria-busy={envoi} onClick={() => void ouvrir()}>
      Ouvrir une cabine
    </button>
  );

  return (
    <AccueilJeu
      className="de"
      classeFeuille="de"
      titre="Dernier étage"
      phrase="Quinze étages. La majorité répond."
      demo={<DemoEtage />}
      aide={
        <>
          <Regles />
          <p>Une erreur et la cabine tombe au dernier étage de sécurité. On peut aussi descendre avant, avec le gain.</p>
          {bouton}
        </>
      }
      action={bouton}
      second={
        <>
          <JaiUnCode>{() => <SaisieCode />}</JaiUnCode>
          <MessageErreur texte={erreur} />
        </>
      }
    />
  );
}
