"use client";

/* eslint-disable @next/next/no-img-element -- portraits des figurines déjà à la bonne taille */
import { CadreDemo } from "@/components/jeux/accueil";
import { portraitFigurine } from "@/lib/figurines";

/* Une manche en trois temps (10 s) : un ticket secret chacun, une réponse qui colle, on se range. Le Parrain s'est trompé : Nul. */
const LIGNES = [
  { f: "parrain", rep: "Homard", n: 97, cl: "par" },
  { f: "nain", rep: "Raclette", n: 83, cl: "nain", moi: true },
  { f: "gobelin", rep: "Pâtes au beurre", n: 12, cl: "gob" },
];
const TEMPS = ["Un ticket secret chacun", "Une réponse qui colle", "Rangez-vous sans le dire"];

/** La démo de l'accueil de La file : une manche jouée par trois figurines, qui tourne toute seule. */
export function DemoFile() {
  return (
    <CadreDemo largeur={354} hauteur={500} duree={10000} className="lf-d">
      <div className="lf-d-carte">
        <b>Le repas</b>
        <div className="lf-d-bouts">
          <span>
            <b>1</b> Repas de pauvre
          </span>
          <i />
          <span>
            Repas de roi <b>100</b>
          </span>
        </div>
      </div>
      <div className="lf-d-temps">
        {TEMPS.map((t, i) => (
          <div key={t} className={`lf-d-an lf-d-k${i + 1}`}>
            <span>{i + 1}</span>
            {t}
          </div>
        ))}
      </div>
      <div className="lf-d-comptoir">
        <span>Comptoir</span>
        <i />
      </div>
      <div className="lf-d-file">
        {LIGNES.map((l, i) => (
          <div key={l.f} className={`lf-d-ligne lf-d-an lf-d-rang-${l.cl}`} style={{ top: i * 96 }}>
            <img src={portraitFigurine(l.f, 128)} alt="" data-moi={l.moi ? "" : undefined} />
            <span className={`lf-d-rep lf-d-an lf-d-bulle-${i + 1}`}>{l.rep}</span>
            <span className="lf-d-tk">
              <span className={`lf-d-an lf-d-dos lf-d-dos-${l.cl}`}>?</span>
              <span className={`lf-d-an lf-d-face lf-d-face-${l.cl}`}>{l.n}</span>
            </span>
            {l.cl === "par" && <span className="lf-d-an lf-d-nul">Nul</span>}
          </div>
        ))}
      </div>
    </CadreDemo>
  );
}
