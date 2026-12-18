"use client";
/* eslint-disable @next/next/no-img-element -- têtes et figurines déjà à la bonne taille */

import Link from "next/link";
import { useEffect, useEffectEvent, useRef, useState, useSyncExternalStore } from "react";
import { LienEntree } from "@/components/comptes/LienEntree";
import { BoutonReglages } from "@/components/site/Reglages";
import { attenuer } from "@/components/son/moteur";
import { Icone } from "@/components/ui/Icone";
import { enEuros, type ClassementCourse } from "@/lib/course-du-rat";
import { FIGURINE_BASE, lirePerso, portraitFigurine } from "@/lib/figurines";
import { teteFigurine } from "@/lib/tierlist";
import { enregistrerCourse, noterCourseSansCompte } from "@/server/course-du-rat/actions";
import { demarrerMoteur, type Ecran, type FinDeCourse, type Moteur } from "./moteur";

const IMAGES = { rat: "/jeux/course-du-rat/rat.webp", controleur: "/jeux/course-du-rat/controleur.webp", teteControleur: "/jeux/course-du-rat/controleur-tete.webp" };
const MEMOIRE = "course-du-rat";

type Rang = { rang: number; nom: string; tete: string | null; magot: number; toi: boolean };
type Memo = { record: number; vuTuto: boolean };
type Fin = FinDeCourse & { record: boolean; envoi: "sans-compte" | "en-cours" | "garde" | "refuse" };

function lireMemo(): Memo {
  try {
    const m = JSON.parse(localStorage.getItem(MEMOIRE) ?? "{}") as Partial<Memo>;
    return { record: typeof m.record === "number" ? m.record : 0, vuTuto: m.vuTuto === true };
  } catch {
    return { record: 0, vuTuto: false };
  }
}
/* Le record et le tutoriel vu, gardés sur l'appareil ; lus une fois, puis suivis ici. */
const MEMO_VIDE: Memo = { record: 0, vuTuto: false };
let memoLu: Memo | null = null;
const abonnes = new Set<() => void>();
const memoActuel = () => (memoLu ??= lireMemo());
function changerMemo(suite: Partial<Memo>) {
  memoLu = { ...memoActuel(), ...suite };
  try {
    localStorage.setItem(MEMOIRE, JSON.stringify(memoLu));
  } catch {
    /* navigation privée : tant pis */
  }
  abonnes.forEach((f) => f());
}
const suivreMemo = (rappel: () => void) => {
  abonnes.add(rappel);
  return () => {
    abonnes.delete(rappel);
  };
};

/** Le classement à afficher : celui du serveur, avec mon score glissé à sa place s'il fait mieux. */
function rangs(c: ClassementCourse, monScore: number): Rang[] {
  // Sans figurine de la bande : la figurine de base, comme partout ailleurs sur le site ; une figurine de l'atelier : son portrait.
  const tete = (f: string | null) => (!f ? portraitFigurine(FIGURINE_BASE, 128) : lirePerso(f) ? portraitFigurine(f, 128) : teteFigurine(f));
  let l: Omit<Rang, "rang">[] = c.lignes.map((x) => ({ nom: x.nom, tete: tete(x.figurine), magot: x.magot, toi: x.toi }));
  const moi = c.lignes.find((x) => x.toi) ?? c.moi;
  if (monScore > 0 && monScore > (moi?.magot ?? 0)) {
    l = l.filter((x) => !x.toi);
    l.push({ nom: moi?.nom ?? "Toi", tete: moi ? tete(moi.figurine) : teteFigurine("coureur"), magot: monScore, toi: true });
    l.sort((a, b) => b.magot - a.magot);
  } else if (moi && !l.some((x) => x.toi)) {
    return [...l.map((x, i) => ({ ...x, rang: i + 1 })), { nom: moi.nom, tete: tete(moi.figurine), magot: moi.magot, toi: true, rang: moi.rang }];
  }
  const avecRang: Rang[] = [];
  l.forEach((x, i) => {
    const avant = avecRang[i - 1];
    avecRang.push({ ...x, rang: avant && avant.magot === x.magot ? avant.rang : i + 1 });
  });
  return avecRang;
}
const rangEcrit = (n: number) => (n === 1 ? "1er" : `${n}e`);

/** Les écrans courts de téléphone montrent un rang de moins. */
const ecranCourt = (rappel: () => void) => {
  const m = matchMedia("(max-height: 699px) and (max-width: 899px)");
  m.addEventListener("change", rappel);
  return () => m.removeEventListener("change", rappel);
};

export function CourseDuRat({ classementInitial }: { classementInitial: ClassementCourse }) {
  const scene = useRef<HTMLDivElement>(null);
  const moteur = useRef<Moteur | null>(null);
  const [ecran, setEcran] = useState<Ecran>("menu");
  // En pause ou à la fin, la musique se fait toute petite.
  useEffect(() => {
    attenuer("course", ecran === "pause" || ecran === "fin");
    return () => attenuer("course", false);
  }, [ecran]);
  const [classement, setClassement] = useState(classementInitial);
  const memo = useSyncExternalStore(suivreMemo, memoActuel, () => MEMO_VIDE);
  const [fin, setFin] = useState<Fin | null>(null);
  const court = useSyncExternalStore(ecranCourt, () => matchMedia("(max-height: 699px) and (max-width: 899px)").matches, () => false);
  const connecte = classement.connecte;

  // Sans compte, le record vit sur l'appareil ; avec un compte, c'est le classement qui le garde.
  const monRecord = connecte ? (classement.lignes.find((l) => l.toi) ?? classement.moi)?.magot ?? 0 : memo.record;
  const liste = rangs(classement, connecte ? 0 : memo.record);

  // La course finie : le record sur l'appareil, ou le score envoyé au classement.
  const quandFin = useEffectEvent((f: FinDeCourse) => {
    const record = f.magot > monRecord;
    setFin({ ...f, record, envoi: connecte ? "en-cours" : "sans-compte" });
    setEcran("fin");
    if (!connecte) {
      if (record) changerMemo({ record: f.magot });
      void noterCourseSansCompte({ magot: f.magot, billets: f.billets, duree: f.duree }).catch(() => {});
      return;
    }
    void enregistrerCourse({ magot: f.magot, billets: f.billets, duree: f.duree }).then(
      (r) => {
        if (r.ok) setClassement(r.donnees.classement);
        setFin((x) => (x ? { ...x, envoi: r.ok ? "garde" : "refuse" } : x));
      },
      () => setFin((x) => (x ? { ...x, envoi: "refuse" } : x)),
    );
  });

  // Le moteur démarre une fois, avec la scène ; il prévient des changements d'écran et de la fin.
  useEffect(() => {
    const m = demarrerMoteur({
      scene: scene.current!,
      images: IMAGES,
      dejaVuTuto: memoActuel().vuTuto,
      surTutoVu: () => changerMemo({ vuTuto: true }),
      surEcran: setEcran,
      surFin: (f) => quandFin(f),
    });
    moteur.current = m;
    return () => m.arreter();
  }, []);

  // Les autres scores, pour « Prochain » pendant la course.
  useEffect(() => {
    moteur.current?.adversaires(rangs(classement, 0).filter((r) => !r.toi).map((r) => ({ nom: r.nom, tete: r.tete, magot: r.magot })));
  }, [classement]);

  // Les légendes se redessinent quand le menu revient.
  useEffect(() => {
    if (ecran === "menu") moteur.current?.legendes();
  }, [ecran]);

  // Au clavier, le focus va sur l'action principale de chaque écran (au doigt, pas de cadre inutile).
  const premier = useRef<HTMLButtonElement>(null);
  const auClavier = useRef(false);
  useEffect(() => {
    const touche = () => (auClavier.current = true);
    const doigt = () => (auClavier.current = false);
    addEventListener("keydown", touche, true);
    addEventListener("pointerdown", doigt, true);
    return () => {
      removeEventListener("keydown", touche, true);
      removeEventListener("pointerdown", doigt, true);
    };
  }, []);
  useEffect(() => {
    if (ecran !== "jeu" && auClavier.current) premier.current?.focus({ preventScroll: true });
  }, [ecran]);

  // Le menu : les premiers, et moi en dernier si je suis plus loin.
  const n = court ? 4 : 5;
  let vue = liste.slice(0, n);
  const iMoi = liste.findIndex((r) => r.toi);
  if (iMoi >= n) vue = [...vue.slice(0, n - 1), liste[iMoi]];

  // La fin : ma ligne et ses voisines, avec le score de la course qui vient de finir.
  const listeFin = fin ? rangs(classement, fin.magot) : [];
  const iFin = listeFin.findIndex((r) => r.toi);
  const debut = Math.max(0, Math.min(iFin - 1, listeFin.length - 3));
  const moiFin = listeFin[iFin];

  return (
    <div ref={scene} className="cr-scene" data-ecran={ecran}>
      <canvas data-jeu className="cr-toile" aria-label="Le rat qui court dans la rue, le contrôleur des impôts à ses trousses" />

      {ecran === "menu" && (
        <section className="cr-couche cr-menu" aria-label="Accueil du jeu">
          <div className="cr-coin">
            <Link href="/jeux" className="rond cr-rond" aria-label="Retour aux jeux">
              <Icone nom="gauche" />
            </Link>
            <BoutonReglages className="rond cr-rond" />
          </div>
          <div className="cr-col cr-col-g">
            <div className="cr-panneau cr-carte">
              <h2>Meilleurs magots</h2>
              {vue.length ? (
                <ol className="cr-rangs">
                  {vue.map((r) => (
                    <LigneRang key={`${r.rang}-${r.nom}-${r.toi}`} r={r} />
                  ))}
                </ol>
              ) : (
                <p className="cr-vide">Personne n&apos;a encore couru.</p>
              )}
            </div>
          </div>
          <div className="cr-centre">
            <div className="cr-haut">
              <h1 className="cr-titre">
                La course
                <br />
                du rat
              </h1>
              <p className="cr-sous">Ton record : {monRecord ? enEuros(monRecord) : "aucun"}</p>
            </div>
            <div className="cr-bas">
              <button ref={premier} className="bouton" type="button" onClick={() => moteur.current?.lancer()}>
                Courir
              </button>
              {!connecte && <p className="cr-note">Sans compte, ton score reste sur cet appareil</p>}
            </div>
          </div>
          <div className="cr-col cr-lecons">
            <div className="cr-panneau cr-carte">
              <h2>Ce qui t&apos;attend</h2>
              <Legende items={[...OBSTACLES, ...BONUS]} />
            </div>
            <div className="cr-panneau cr-carte">
              <h2>Commandes</h2>
              <ul className="cr-touches">
                <li>
                  <span>
                    <i className="cr-touche">&larr;</i>
                    <i className="cr-touche">&rarr;</i>
                  </span>
                  <b>Changer de couloir</b>
                </li>
                <li>
                  <span>
                    <i className="cr-touche">&uarr;</i>
                    <i className="cr-touche">Espace</i>
                  </span>
                  <b>Sauter</b>
                </li>
                <li>
                  <span>
                    <i className="cr-touche">&darr;</i>
                  </span>
                  <b>Glisser</b>
                </li>
                <li>
                  <span>
                    <i className="cr-touche">P</i>
                  </span>
                  <b>Pause</b>
                </li>
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* Le haut de l'écran de jeu : toujours là, le moteur l'écrit à chaque image. */}
      <section className="cr-couche cr-hud" aria-label="Partie en cours">
        <div className="cr-hud-g">
          <div className="cr-pts" data-r="pts" role="status" aria-live="off">
            0 €
          </div>
          <div className="cr-cible" data-r="cible" hidden>
            <img alt="" data-r="cible-tete" />
            <i data-initiale="" hidden />
            <span>
              Prochain : <b data-r="cible-nom" /> <span data-r="cible-magot" />
            </span>
          </div>
          <div className="cr-bonus" data-r="bonus">
            <span>Cote x2</span>
            <i />
          </div>
        </div>
        <div className="cr-hud-d">
          <div className="cr-billets" aria-label="Billets">
            <svg viewBox="0 0 22 16" aria-hidden="true">
              <rect x="1" y="2" width="20" height="12" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
              <circle cx="11" cy="8" r="3" fill="none" stroke="currentColor" strokeWidth="1.4" />
            </svg>
            <span data-r="billets">0</span>
          </div>
          <div className="cr-boutons">
            <button className="cr-pause" type="button" aria-label="Pause" data-son="toucher" onClick={() => moteur.current?.pause()}>
              <Icone nom="pause" />
            </button>
            {/* Les réglages, sous la pause : les ouvrir met la course en pause. */}
            <BoutonReglages className="cr-pause" avantOuvrir={() => moteur.current?.pause()} />
          </div>
        </div>
        <div className="cr-bulle" data-r="bulle">
          <img alt="" data-r="bulle-tete" />
          <i data-initiale="" hidden />
          <span data-r="bulle-texte" />
        </div>
        <div className="cr-decompte" data-r="decompte" aria-live="assertive" />
        <div className="cr-tuto cr-carte" data-r="tuto" hidden>
          <ul className="cr-gestes">
            <li>
              <Geste d="M12 22h20M16 17l-5 5 5 5M28 17l5 5-5 5" />
              <b>Couloir</b>glisse sur le côté
            </li>
            <li>
              <Geste d="M22 32V12M17 17l5-5 5 5" />
              <b>Sauter</b>vers le haut
            </li>
            <li>
              <Geste d="M22 12v20M17 27l5 5 5-5" />
              <b>Glisser</b>vers le bas
            </li>
          </ul>
          <Legende items={OBSTACLES} />
        </div>
      </section>

      {ecran === "pause" && (
        <section className="cr-couche cr-voile" aria-label="Pause">
          <div className="cr-fenetre cr-carte" role="dialog" aria-modal="true" aria-labelledby="cr-t-pause">
            <h2 id="cr-t-pause">Pause</h2>
            <div className="cr-actions">
              <button ref={premier} className="bouton" type="button" onClick={() => moteur.current?.reprendre()}>
                Reprendre
              </button>
              <button className="bouton second" type="button" onClick={() => moteur.current?.menu()}>
                Quitter
              </button>
            </div>
          </div>
        </section>
      )}

      {ecran === "fin" && fin && (
        <section className="cr-couche cr-voile cr-fin" aria-label="Fin de la course">
          <div className="cr-fenetre cr-carte" role="dialog" aria-modal="true" aria-labelledby="cr-t-fin">
            <img className="cr-ctrl-fin" src="/jeux/course-du-rat/controleur-attrape.webp" alt="Le contrôleur, tampon levé" />
            {fin.record && <div className="cr-tampon">Record</div>}
            <h2 id="cr-t-fin">{fin.titre}</h2>
            <p className="cr-score">{enEuros(fin.magot)}</p>
            <p className="cr-detail">
              {fin.billets} billet{fin.billets > 1 ? "s" : ""} · {fin.duree} s{moiFin ? ` · ${rangEcrit(moiFin.rang)}` : ""}
            </p>
            {listeFin.length > 0 && (
              <div className="cr-panneau">
                <ol className="cr-rangs">
                  {listeFin.slice(debut, debut + 3).map((r) => (
                    <LigneRang key={`${r.rang}-${r.nom}-${r.toi}`} r={r} />
                  ))}
                </ol>
              </div>
            )}
            {fin.envoi === "sans-compte" && (
              <p className="cr-compte">
                <LienEntree vers="/connexion">Connecte-toi</LienEntree> pour que les autres voient ton magot
              </p>
            )}
            {fin.envoi === "refuse" && (
              <p className="cr-compte" role="alert">
                Score non gardé. Réessaie plus tard.
              </p>
            )}
            <div className="cr-actions">
              <button ref={premier} className="bouton" type="button" onClick={() => moteur.current?.lancer()}>
                Rejouer
              </button>
              <button className="bouton second" type="button" onClick={() => moteur.current?.menu()}>
                Classement
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

function LigneRang({ r }: { r: Rang }) {
  return (
    <li className={r.toi ? "toi" : undefined}>
      <span className="n">{r.rang}</span>
      {r.tete ? <img alt="" src={r.tete} /> : <i className="cr-initiale">{r.nom.slice(0, 1).toUpperCase()}</i>}
      <span className="nom">{r.nom}</span>
      <span className="pts">{enEuros(r.magot)}</span>
    </li>
  );
}

type ItemLegende = { d: string; b: string; t: string };
const OBSTACLES: ItemLegende[] = [
  { d: "factures", b: "Sauter", t: "factures" },
  { d: "peage", b: "Glisser", t: "péage" },
  { d: "guichet", b: "Éviter", t: "guichet, fourgon" },
];
const BONUS: ItemLegende[] = [
  { d: "billet", b: "+10 €", t: "billet" },
  { d: "carte", b: "x2", t: "cote en hausse" },
  { d: "controleur", b: "2 faux pas", t: "il t'attrape" },
];
function Legende({ items }: { items: ItemLegende[] }) {
  return (
    <ul className="cr-legende">
      {items.map((i) => (
        <li key={i.d}>
          <canvas width={128} height={112} data-legende={i.d} aria-hidden="true" />
          <b>{i.b}</b>
          {i.t}
        </li>
      ))}
    </ul>
  );
}

function Geste({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 44 44" aria-hidden="true">
      <circle cx="22" cy="22" r="21" fill="var(--fond)" />
      <path d={d} fill="none" stroke="var(--texte)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
