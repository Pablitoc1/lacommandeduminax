"use client";

import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as EvenementPointeur,
} from "react";
import type { Scene, Tete } from "@/components/site/tetes3d";
import corps from "@/components/accueil/corps.json";
import { FIGURINE_BASE, FIGURINES, portraitFigurine } from "@/lib/figurines";
import { surnomDe } from "@/lib/bande";
import { Icone } from "@/components/ui/Icone";

/** Toutes les figurines qu'on peut prendre : la base d'abord, puis les autres. Plusieurs comptes peuvent avoir la même. */
const TOUTES = [FIGURINE_BASE, ...FIGURINES];

/** Cadrage d'une figurine entière, debout, dans une toile en portrait (3 de large pour 4 de haut) : celui de l'accueil. */
const CADRE = { hauteur: 0.02, zoom: 4.85 };
const REPOS = 0.18; // rad : de trois quarts, à peine
const BALANCE = 0.08; // rad : elle respire
const PERIODE = 9400; // ms pour un aller-retour
const PAR_PIXEL = 0.013; // rad de rotation par pixel glissé

/**
 * Le haut du profil (maquette validée par le PO le 18/12, docs/design/profil/) : la figurine entière en 3D, posée sur le comptoir.
 * Elle tourne au doigt et saute quand on la touche. « Changer de figurine » se fait ici même : flèches, glisser ou une tête de la rangée,
 * puis « Prendre ». Le nom du compte en grand, le pseudo de connexion dessous.
 */
export function Vitrine({
  figurine,
  nom,
  identifiant,
  tampon,
  noms,
  enCours,
  onPrendre,
  onModifierNom,
}: {
  figurine: string;
  nom: string;
  identifiant: string;
  tampon: boolean;
  /** Rôle → surnom affiché. */
  noms: Record<string, string>;
  enCours: boolean;
  onPrendre: (figurine: string) => void;
  onModifierNom: () => void;
}) {
  const [enChoix, setEnChoix] = useState(false);
  const [vue, setVue] = useState(figurine);
  const [saut, setSaut] = useState(0);
  const [entree, setEntree] = useState(0);
  const rangee = useRef<HTMLUListElement>(null);
  const montree = enChoix ? vue : figurine;
  const surnom = (f: string) =>
    f === FIGURINE_BASE ? "Figurine de base" : (noms[f] ?? surnomDe(f));

  function voir(f: string) {
    if (f === vue) return;
    setVue(f);
    setEntree((n) => n + 1);
  }
  function avancer(pas: number) {
    const i = TOUTES.indexOf(vue);
    voir(TOUTES[(i + pas + TOUTES.length) % TOUTES.length]);
  }
  function ouvrirChoix() {
    setVue(figurine);
    setEnChoix(true);
  }
  function fermerChoix() {
    setEnChoix(false);
    if (vue !== figurine) setEntree((n) => n + 1);
  }
  function prendre() {
    setEnChoix(false);
    if (vue === figurine) return;
    onPrendre(vue);
    setSaut((n) => n + 1);
  }

  // La tête choisie reste au milieu de la rangée.
  useEffect(() => {
    if (!enChoix) return;
    const b = rangee.current?.querySelector<HTMLElement>("[aria-pressed=true]");
    const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
    b?.scrollIntoView({
      block: "nearest",
      inline: "center",
      behavior: calme ? "auto" : "smooth",
    });
  }, [enChoix, vue]);

  return (
    <section
      className={`pf-vitrine${enChoix ? " en-choix" : ""}`}
      aria-label="Ma figurine"
    >
      <div className="pf-plateau" aria-hidden="true" />
      <Figurine3d
        id={montree}
        saut={saut}
        entree={entree}
        onGlisser={enChoix ? avancer : undefined}
      />
      {enChoix && (
        <>
          <button
            type="button"
            className="pf-fleche g"
            aria-label="Figurine précédente"
            onClick={() => avancer(-1)}
          >
            <Icone nom="gauche" />
          </button>
          <button
            type="button"
            className="pf-fleche d"
            aria-label="Figurine suivante"
            onClick={() => avancer(1)}
          >
            <Icone nom="droite" />
          </button>
        </>
      )}
      <span className="pf-plaque">{surnom(montree)}</span>
      {tampon && (
        <span
          className="pf-tampon"
          role="img"
          aria-label="Tamponné : tu t'es fait avoir par un contrat"
        >
          Eu
        </span>
      )}

      {enChoix ? (
        <>
          <ul ref={rangee} className="pf-tetes" aria-label="Les figurines">
            {TOUTES.map((f) => (
              <li key={f}>
                <button
                  type="button"
                  aria-pressed={vue === f}
                  aria-label={surnom(f)}
                  onClick={() => voir(f)}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- petits portraits fixes servis par notre serveur */}
                  <img
                    src={portraitFigurine(f, 128)}
                    alt=""
                    width={64}
                    height={64}
                    draggable={false}
                  />
                </button>
              </li>
            ))}
          </ul>
          <p className="pf-compteur" aria-live="polite">
            {TOUTES.indexOf(vue) + 1} sur {TOUTES.length}
          </p>
          <div className="pf-actions">
            <button
              type="button"
              className="bouton second"
              onClick={fermerChoix}
            >
              Annuler
            </button>
            <button
              type="button"
              className="bouton"
              onClick={prendre}
              disabled={enCours}
            >
              <Icone nom="coche" />
              {vue === figurine ? "Garder" : "Prendre"}
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="pf-identite">
            <h1 className="pf-nom">
              <span className="cache">Mon profil : </span>
              {nom}
            </h1>
            <p className="pf-pseudo">@{identifiant}</p>
          </div>
          <div className="pf-actions">
            <button
              type="button"
              className="bouton second"
              onClick={ouvrirChoix}
              disabled={enCours}
              aria-busy={enCours}
            >
              <Icone nom="figurine" />
              Changer de figurine
            </button>
            <button
              type="button"
              className="rond pf-crayon"
              aria-label="Modifier mon nom"
              onClick={onModifierNom}
            >
              <Icone nom="crayon" />
            </button>
          </div>
        </>
      )}
    </section>
  );
}

/**
 * Le modèle 3D d'une figurine entière, dessiné en direct par le moteur du logo (src/components/site/tetes3d.ts).
 * Glisser : elle tourne (ou passe à la suivante quand `onGlisser` est donné). Toucher : elle saute en faisant un tour.
 * Sans 3D sur l'appareil : le portrait. Mouvements réduits : immobile, sauf au doigt.
 */
function Figurine3d({
  id,
  saut,
  entree,
  onGlisser,
}: {
  id: string;
  saut: number;
  entree: number;
  onGlisser?: (pas: number) => void;
}) {
  const boite = useRef<HTMLDivElement>(null);
  const toile = useRef<HTMLCanvasElement>(null);
  // Une seule scène pour la vie de la toile (comme l'accueil) : la fermer rendrait la toile inutilisable au retour sur la page.
  const scene3d = useRef<{
    toile: HTMLCanvasElement;
    scene: Scene;
    modeles: Map<string, Tete>;
  } | null>(null);
  const modele = useRef<Tete | null>(null);
  const numero = useRef(0); // change avec le modèle montré : il faut le redessiner
  const etat = useRef({
    angle: REPOS,
    vitesse: 0,
    tenu: false,
    geste: 0,
    tour: null as null | { de: number; a: number; t0: number; duree: number },
  });
  const depart = useRef<{
    x: number;
    y: number;
    angle: number;
    t: number;
    dernier: number;
  } | null>(null);
  const premiere = useRef(true);
  const [sans3d, setSans3d] = useState(false);
  const [prete, setPrete] = useState(false);
  const [toileNeuve, setToileNeuve] = useState(0);
  const anim = useRef<HTMLDivElement>(null);
  const essais = useRef(0);

  function tourner(de: number, a: number, duree: number) {
    etat.current.tour = { de, a, t0: performance.now(), duree };
  }
  /** Rejoue une animation de la figurine (classe posée à la main : React ne touche pas à cette boîte). */
  function rejouer(classe: "saute" | "arrive") {
    const a = anim.current;
    if (!a) return;
    a.classList.remove("saute", "arrive");
    void a.offsetWidth;
    a.classList.add(classe);
  }
  function sauter() {
    rejouer("saute");
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      tourner(etat.current.angle, etat.current.angle + Math.PI * 2, 700);
    etat.current.geste = performance.now();
  }

  // Un saut demandé de l'extérieur (une nouvelle figurine prise).
  useEffect(() => {
    if (saut) sauter();
  }, [saut]); // eslint-disable-line react-hooks/exhaustive-deps -- seulement quand on le demande

  // Une autre figurine montrée : elle tombe sur le comptoir.
  useEffect(() => {
    if (!entree) return;
    rejouer("arrive");
    etat.current.angle = REPOS;
    etat.current.vitesse = 0;
    etat.current.tour = null;
  }, [entree]);

  // La scène et le modèle de la figurine montrée.
  useEffect(() => {
    const c = toile.current;
    if (!c || sans3d) return;
    const arret = new AbortController();
    let scene: Scene | null =
      scene3d.current?.toile === c ? scene3d.current.scene : null;
    let relance = 0;
    function rate() {
      if (arret.signal.aborted) return;
      scene3d.current = null;
      if (essais.current++ < 2)
        relance = window.setTimeout(() => setToileNeuve((n) => n + 1), 400);
      else setSans3d(true);
    }
    function perdue(e: Event) {
      e.preventDefault();
      rate();
    }
    c.addEventListener("webglcontextlost", perdue);
    void import("@/components/site/tetes3d").then(async ({ creerScene }) => {
      if (arret.signal.aborted) return;
      if (scene?.perdue()) return rate();
      if (!scene) {
        scene = creerScene(c, CADRE);
        if (!scene)
          return typeof WebGL2RenderingContext === "undefined"
            ? setSans3d(true)
            : rate();
        scene3d.current = { toile: c, scene, modeles: new Map() };
      }
      const modeles = scene3d.current!.modeles;
      try {
        const m =
          modeles.get(id) ??
          (await scene.charger(
            `/bande/corps/${id}.corps?v=${corps.version}`,
            arret.signal,
          ));
        modeles.set(id, m);
        if (arret.signal.aborted) return;
        modele.current = m;
        numero.current++;
      } catch {
        return rate();
      }
      essais.current = 0;
      setPrete(true);
      // La première fois, elle arrive en faisant un tour sur elle-même : on comprend qu'elle tourne.
      if (premiere.current) {
        premiere.current = false;
        if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
          tourner(REPOS - Math.PI * 2, REPOS, 1400);
      }
    }, rate);
    return () => {
      arret.abort();
      clearTimeout(relance);
      c.removeEventListener("webglcontextlost", perdue);
    };
  }, [id, sans3d, toileNeuve]);

  // Le dessin : en continu tant que la vitrine est à l'écran ; en mouvements réduits, seulement quand quelque chose change.
  useEffect(() => {
    const c = toile.current;
    if (!c || sans3d) return;
    const calme = matchMedia("(prefers-reduced-motion: reduce)");
    let boucle = 0;
    let visible = true;
    let debut = 0;
    let dernier = "";
    const adoucir = (x: number) => 1 - (1 - x) ** 3;
    function image(t: number) {
      boucle = requestAnimationFrame(image);
      const scene = scene3d.current?.toile === c ? scene3d.current.scene : null;
      const m = modele.current;
      if (!scene || !m || !visible) return;
      const r = c!.getBoundingClientRect();
      if (r.width < 40) return;
      const largeur = Math.round(r.width * Math.min(devicePixelRatio || 1, 2));
      const hauteur = Math.round((largeur * 4) / 3);
      const e = etat.current;
      debut ||= t;
      if (e.tour) {
        const x = Math.min(1, (t - e.tour.t0) / e.tour.duree);
        e.angle = e.tour.de + (e.tour.a - e.tour.de) * adoucir(x);
        if (x >= 1) e.tour = null;
      } else if (!e.tenu) {
        if (Math.abs(e.vitesse) > 0.0005) {
          e.angle += e.vitesse;
          e.vitesse *= 0.94;
        } else if (t - e.geste > 2200) {
          // Elle revient doucement de trois quarts, et respire.
          const cible = calme.matches
            ? REPOS
            : REPOS + BALANCE * Math.sin(((t - debut) / PERIODE) * 2 * Math.PI);
          let ecart = cible - e.angle;
          ecart -= Math.round(ecart / (2 * Math.PI)) * 2 * Math.PI;
          e.angle += ecart * 0.04;
        }
      }
      const cle = `${largeur}:${e.angle.toFixed(4)}:${numero.current}`;
      if (cle === dernier) return;
      dernier = cle;
      scene.effacer(largeur, hauteur);
      scene.dessiner(m, -e.angle, 1);
    }
    boucle = requestAnimationFrame(image);
    const vue = new IntersectionObserver(([v]) => (visible = v.isIntersecting));
    vue.observe(c);
    return () => {
      cancelAnimationFrame(boucle);
      vue.disconnect();
    };
  }, [sans3d, toileNeuve]);

  function appuyer(e: EvenementPointeur<HTMLDivElement>) {
    depart.current = {
      x: e.clientX,
      y: e.clientY,
      angle: etat.current.angle,
      t: performance.now(),
      dernier: e.clientX,
    };
    etat.current.tenu = true;
    etat.current.vitesse = 0;
    etat.current.tour = null;
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function bouger(e: EvenementPointeur<HTMLDivElement>) {
    const d = depart.current;
    if (!d || onGlisser) return;
    etat.current.angle = d.angle + (e.clientX - d.x) * PAR_PIXEL;
    etat.current.vitesse = (e.clientX - d.dernier) * PAR_PIXEL;
    d.dernier = e.clientX;
  }
  function lacher(e: EvenementPointeur<HTMLDivElement>) {
    const d = depart.current;
    if (!d) return;
    depart.current = null;
    etat.current.tenu = false;
    etat.current.geste = performance.now();
    const dx = e.clientX - d.x;
    if (Math.hypot(dx, e.clientY - d.y) < 8 && performance.now() - d.t < 450)
      sauter();
    else if (onGlisser && Math.abs(dx) > 40) onGlisser(dx < 0 ? 1 : -1);
  }
  function touche(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      if (onGlisser) onGlisser(e.key === "ArrowLeft" ? -1 : 1);
      else {
        etat.current.vitesse = e.key === "ArrowLeft" ? -0.12 : 0.12;
        etat.current.geste = performance.now();
      }
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      sauter();
    }
  }

  return (
    <div
      ref={boite}
      className={`pf-figurine${prete || sans3d ? " prete" : ""}`}
      role="img"
      tabIndex={0}
      aria-label={
        onGlisser
          ? "La figurine montrée. Glisse pour voir la suivante."
          : "Ta figurine. Glisse pour la faire tourner, touche-la pour la faire sauter."
      }
      onPointerDown={appuyer}
      onPointerMove={bouger}
      onPointerUp={lacher}
      onPointerCancel={() => {
        depart.current = null;
        etat.current.tenu = false;
      }}
      onKeyDown={touche}
    >
      <div
        ref={anim}
        className="pf-anim"
        onAnimationEnd={(e) =>
          e.currentTarget.classList.remove("saute", "arrive")
        }
      >
        <span className="pf-ombre" />
        <div className="pf-corps">
          {sans3d ? (
            // eslint-disable-next-line @next/next/no-img-element -- le portrait, quand l'appareil n'a pas la 3D
            <img
              src={portraitFigurine(id, 512)}
              alt=""
              width={512}
              height={512}
              draggable={false}
            />
          ) : (
            <canvas key={toileNeuve} ref={toile} aria-hidden="true" />
          )}
        </div>
      </div>
    </div>
  );
}
