"use client";

/* eslint-disable @next/next/no-img-element -- portraits des figurines et image fixe du nain */
import { CadreDemo } from "@/components/jeux/accueil";
import { portraitFigurine } from "@/lib/figurines";

/*
 * Une question en trois temps (10 s) : la question et ses quatre choix, le premier tape vite, l'autre hésite,
 * la bonne réponse apparaît avec le choix de chacun et les points de la vitesse. Le nain anime.
 */
const CHOIX = [
  { l: "A", t: "Vénus" },
  { l: "B", t: "Mercure", juste: true, qui: "gobelin" },
  { l: "C", t: "Mars", faux: true, qui: "parrain" },
  { l: "D", t: "Jupiter" },
];
const TEMPS = ["Une question, 4 choix", "Le plus rapide marque plus", "Juste et vite"];

/** La démo de l'accueil du nain : un duel d'une question, qui tourne tout seul. */
export function DemoNain() {
  return (
    <CadreDemo largeur={354} hauteur={462} duree={10000} className="nn-d">
      <div className="nn-d-joueurs">
        <div className="nn-d-joueur" data-moi="">
          <span className="nn-d-tete">
            <img src={portraitFigurine("gobelin", 128)} alt="" />
            <i className="nn-d-an nn-d-repondu nn-d-repondu-moi" />
          </span>
          <b className="nn-d-score">
            <span className="nn-d-an nn-d-avant">0</span>
            <span className="nn-d-an nn-d-apres">870</span>
          </b>
          <span className="nn-d-an nn-d-gain">+870</span>
        </div>
        <div className="nn-d-joueur">
          <b className="nn-d-score">0</b>
          <span className="nn-d-tete">
            <img src={portraitFigurine("parrain", 128)} alt="" />
            <i className="nn-d-an nn-d-repondu nn-d-repondu-adv" />
          </span>
        </div>
      </div>
      <div className="nn-d-scene">
        <img src="/jeux/nain/nain.webp" alt="" className="nn-d-an nn-d-nain" />
        <p className="nn-d-bulle">
          <span className="nn-d-an nn-d-dit-1">Première question.</span>
          <span className="nn-d-an nn-d-dit-2">Mercure. Évidemment.</span>
        </p>
      </div>
      <div className="nn-d-temps">
        {TEMPS.map((t, i) => (
          <div key={t} className={`nn-d-an nn-d-k${i + 1}`}>
            <span>{i + 1}</span>
            {t}
          </div>
        ))}
      </div>
      <div className="nn-d-question">
        <p>Quelle planète est la plus proche du Soleil ?</p>
        <svg viewBox="0 0 44 44">
          <circle cx="22" cy="22" r="19" className="nn-d-fond" />
          <circle cx="22" cy="22" r="19" className="nn-d-an nn-d-reste" />
        </svg>
      </div>
      <ul className="nn-d-choix">
        {CHOIX.map((c) => (
          <li key={c.l} className={`nn-d-an ${c.juste ? "nn-d-juste" : c.faux ? "nn-d-faux" : "nn-d-eteint"}`}>
            <span className="nn-d-lettre">{c.l}</span>
            {c.t}
            {c.qui && <img className="nn-d-an nn-d-qui" src={portraitFigurine(c.qui, 128)} alt="" />}
          </li>
        ))}
      </ul>
    </CadreDemo>
  );
}
