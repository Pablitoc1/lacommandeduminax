"use client";

import { useRouter } from "next/navigation";
import { createContext, use, useEffect, useEffectEvent, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Prenoms } from "@/lib/bande";
import type { CandidatDTO, MembreDTO } from "@/lib/types";
import { Cloche } from "@/components/awards/Cloche";
import { teinteDe } from "@/components/jungles/couverture";
import { morceauDe } from "@/components/ui/Extrait";
import { Icone } from "@/components/ui/Icone";
import "@/styles/recap.css";
import { themesAnnee, type Chapitre, type Couleur, type Ecran, type Forme, type LigneCarte, type Recit } from "./chapitres";
import { figurineDe, nomDe } from "./contenu";
import { basculerMuet, couper, deverrouiller, jouer, useMusique, type Piste } from "./musique";

/**
 * « Mon année » v2 (maquette validée par le PO le 17/12, `docs/design/recap/v2/`) : couverture, sommaire des thèmes,
 * puis la story en chapitres, chacun avec sa musique et, pour les thèmes, sa carte à télécharger.
 * La même story raconte mon année (`recitPerso`) ou celle de la bande (`recitBande`, le palmarès d'une édition).
 * Toucher à droite : suivant ; à gauche : précédent ; doigt appuyé : pause.
 */

const DUREES = { ouvre: 2400, ecran: 6500, carte: 7000 };
const GLOBAL = "global";

type Ecrans = ({ t: "ouvre" } | { t: "ecran"; e: Ecran } | { t: "carte" })[];
type Vue = { t: "couverture" } | { t: "sommaire" } | { t: "cartes" } | { t: "story"; liste: string[]; li: number; di: number; seul: boolean; avant: Couleur | null };

const imageCarte = (r: Recit, id: string) =>
  `/api/editions/${encodeURIComponent(r.editionId)}/${r.images === "recap" ? "recap/image" : "palmares/carte"}${id === GLOBAL ? "" : `?carte=${encodeURIComponent(id)}`}`;
const fichierCarte = (r: Recit, id: string) => `${id === GLOBAL ? (r.membre ? "mon-annee" : "la-bande") : id}-${r.annee}.png`;
const TETES_BANDE = ["gobelin", "nain", "gorille"];
/** Les prénoms de la bande, lus sur le serveur (`src/lib/bande.ts`) : pour reconnaître la figurine d'un membre. */
const PrenomsBande = createContext<Prenoms>({});

function Affiche({ c, forme = "portrait", rang }: { c: CandidatDTO; forme?: Forme; rang?: number }) {
  const image = c.genre === "membre" ? c.membre.photo : c.oeuvre.affiche;
  const nom = nomDe(c) ?? "";
  return (
    <span className={`r-aff ${forme}`} style={teinteDe(nom)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- images servies par notre serveur, déjà réduites */}
      {image ? <img src={forme === "portrait" ? image.url : image.urlVignette} alt="" /> : <span className="r-aff-titre">{nom}</span>}
      {rang && <span className="r-rang">{rang}</span>}
    </span>
  );
}

function Tete({ membre, taille = 56 }: { membre: Pick<MembreDTO, "nomAffiche" | "photo"> | null; taille?: number }) {
  if (!membre) {
    return (
      <span className="r-tetes">
        {TETES_BANDE.map((t) => (
          // eslint-disable-next-line @next/next/no-img-element -- image du site, déjà réduite
          <img key={t} src={`/bande/tetes/${t}.webp`} alt="" width={taille} height={taille} className="r-tete" />
        ))}
      </span>
    );
  }
  const figurine = figurineDe(membre, use(PrenomsBande));
  const image = figurine ?? membre.photo?.urlVignette;
  if (image) {
    // eslint-disable-next-line @next/next/no-img-element -- image du site ou de notre serveur, déjà réduite
    return <img src={image} alt="" width={taille} height={taille} className={`r-tete${figurine ? "" : " photo"}`} />;
  }
  return (
    <span className="r-tete initiale" style={{ width: taille, height: taille, fontSize: taille * 0.45 }} aria-hidden="true">
      {(membre.nomAffiche.trim()[0] ?? "?").toUpperCase()}
    </span>
  );
}

/** Les trois étages d'un écran : la phrase, la grande chose, la légende. */
function EcranVue({ e }: { e: Ecran }) {
  let heros: ReactNode = null;
  let titre: string | undefined;
  let sous: string | undefined;
  let bande: string | undefined;
  switch (e.m) {
    case "heros":
      heros = (
        <span className={`r-h-affiche ${e.forme}`}>
          <Affiche c={e.c} forme={e.forme} />
        </span>
      );
      ({ titre, sous, bande } = e);
      break;
    case "trio":
      heros = (
        <span className={`r-h-trio ${e.forme} n${e.items.length}`}>
          {e.items.map((c, i) => (
            <Affiche key={i} c={c} forme={e.forme} rang={i + 1} />
          ))}
        </span>
      );
      ({ titre, sous, bande } = e);
      break;
    case "mur":
      heros = (
        <span className={`r-h-mur ${e.forme} n${Math.min(e.items.length, 9)}`}>
          {e.items.slice(0, 9).map((c, i) => (
            <span key={i} className="case">
              <Affiche c={c} forme={e.forme} />
              {(c.genre === "membre" ? c.membre.photo : c.oeuvre.affiche) && <small>{nomDe(c)}</small>}
            </span>
          ))}
        </span>
      );
      ({ titre, sous } = e);
      break;
    case "duel":
      heros = (
        <span className="r-h-duel">
          <span className="cote">
            <Affiche c={e.a.c} />
            <span>{e.a.lib}</span>
            <small>{nomDe(e.a.c)}</small>
          </span>
          <span className="vs">contre</span>
          <span className="cote">
            <Affiche c={e.b.c} />
            <span>{e.b.lib}</span>
            <small>{nomDe(e.b.c)}</small>
          </span>
        </span>
      );
      ({ titre, sous } = e);
      break;
    case "chiffre":
      heros = (
        <span className="r-h-chiffre">
          {e.n}
          {e.sur && <small>{e.sur}</small>}
        </span>
      );
      ({ titre, sous, bande } = e);
      break;
    case "mot":
      heros = <span className="r-h-mot">{e.mot}</span>;
      ({ titre, sous, bande } = e);
      break;
    case "barres":
      heros = (
        <span className="r-h-barres">
          {e.items.map((l) => (
            <span key={l.lib} className={`l${l.moi ? " moi" : ""}`}>
              <span>{l.lib}</span>
              <span className="j">
                <b style={{ "--w": `${l.pct}%` } as CSSProperties} />
              </span>
              <span>{l.nb}</span>
            </span>
          ))}
          <span className="cle">
            <span>
              <i /> {e.legende?.[0] ?? "tes choix"}
            </span>
            <span>{e.legende?.[1] ?? "réponses de la bande"}</span>
          </span>
        </span>
      );
      ({ titre, sous } = e);
      break;
    case "tete":
      heros = (
        <span className="r-h-tete">
          <Tete membre={e.membre} taille={160} />
        </span>
      );
      ({ titre, sous } = e);
      break;
    case "photo":
      heros = (
        <figure className="r-h-photo">
          {e.media ? (
            // eslint-disable-next-line @next/next/no-img-element -- image de notre serveur
            <img src={e.media.vignette} alt="" />
          ) : (
            <span className="vide" aria-hidden="true" />
          )}
          {e.texte && <figcaption>{e.texte}</figcaption>}
        </figure>
      );
      break;
  }
  return (
    <>
      <p className="r-etiq r-e">{e.etiq}</p>
      <div className="r-heros r-e r-e2">{heros}</div>
      <div className="r-legende r-e r-e3">
        {titre && <p className="r-titre">{titre}</p>}
        {sous && <p className="r-sous">{sous}</p>}
        {bande && <p className="r-compare">{bande}</p>}
      </div>
    </>
  );
}

function LigneDeCarte({ l, grande = false }: { l: LigneCarte; grande?: boolean }) {
  return (
    <li className={grande ? "une" : undefined}>
      {l.c ? <Affiche c={l.c} forme={grande ? "portrait" : "carre"} /> : <span className="r-aff texte" aria-hidden="true" />}
      <span>
        <small>
          {l.lib}
          {l.gagnant ? " · gagnant" : ""}
        </small>
        {l.c ? nomDe(l.c) : l.texte}
      </span>
    </li>
  );
}

function CarteTheme({ r, ch }: { r: Recit; ch: Chapitre }) {
  const [une, ...autres] = ch.carte ?? [];
  return (
    <div className={`r-carte r-c-${ch.couleur}`}>
      <div className="ct">
        <span>
          {r.auteur} · {r.annee}
        </span>
        <Tete membre={r.membre} taille={28} />
      </div>
      <h3>{ch.titreCarte}</h3>
      <ol>
        {une && <LigneDeCarte l={une} grande />}
        {autres.map((l, i) => (
          <LigneDeCarte key={i} l={l} />
        ))}
      </ol>
      <div className="cb">
        <span>{r.nomEdition}</span>
        <span>lacommandeduminax.com</span>
      </div>
    </div>
  );
}

function CarteAnnee({ r }: { r: Recit }) {
  const a = { ...r.annuel, themes: themesAnnee(r.chapitres) };
  return (
    <div className="r-carte r-c-jaune globale">
      <div className="ct">
        <span>{r.auteur}</span>
        <Tete membre={r.membre} taille={28} />
      </div>
      <h3>{r.titre}</h3>
      <div className="gros">
        {a.chiffre && <b>{a.chiffre}</b>}
        <span>
          {a.mot && (
            <>
              {a.mot}
              <br />
            </>
          )}
          {a.ligne}
        </span>
      </div>
      <div className="grille6">
        {a.themes.map((t) => (
          <div key={t.id}>
            {t.ligne.c ? <Affiche c={t.ligne.c} /> : <span className="r-aff texte" aria-hidden="true" />}
            <span>{t.court}</span>
          </div>
        ))}
      </div>
      <div className="cb">
        <span>{r.nomEdition}</span>
        <span>lacommandeduminax.com</span>
      </div>
    </div>
  );
}

function BoutonMusique() {
  const { piste, muet } = useMusique();
  if (!piste) return null;
  return (
    <button type="button" className={`r-lecteur${muet ? " muet" : ""}`} onClick={basculerMuet} aria-label={muet ? "Remettre la musique" : "Couper la musique"} aria-pressed={muet}>
      <span className="dq" aria-hidden="true" />
      <span className="t">
        <b>{piste.titre}</b>
        {piste.sousTitre && <span>{piste.sousTitre}</span>}
      </span>
    </button>
  );
}

/** `prenoms` : les prénoms de la bande, lus sur le serveur (`src/lib/bande.ts`). */
export function Story({ prenoms, ...props }: { recit: Recit; retour: string; prenoms: Prenoms }) {
  return (
    <PrenomsBande value={prenoms}>
      <StoryContenu {...props} />
    </PrenomsBande>
  );
}

function StoryContenu({ recit: r, retour }: { recit: Recit; retour: string }) {
  const router = useRouter();
  const chs = r.chapitres;
  const themes = chs.filter((c) => c.carte);
  const [{ vue, vus }, setEtat] = useState<{ vue: Vue; vus: string[] }>({ vue: { t: "couverture" }, vus: [] });
  // Changer d'écran ; un thème est « vu » quand on arrive sur sa carte.
  const setVue = (suite: Vue | ((v: Vue) => Vue)) =>
    setEtat((e) => {
      const v = typeof suite === "function" ? suite(e.vue) : suite;
      const id = v.t === "story" ? v.liste[v.li] : null;
      const surCarte = id && id !== GLOBAL && v.t === "story" && v.di === ecransDe(id).length - 1 && chs.find((c) => c.id === id)?.carte;
      return { vue: v, vus: surCarte && !e.vus.includes(id) ? [...e.vus, id] : e.vus };
    });
  const [pause, setPause] = useState(false);
  const [leve, setLeve] = useState(false);
  const barre = useRef<HTMLElement | null>(null);
  const appui = useRef<{ minuteur: number; tenu: boolean }>({ minuteur: 0, tenu: false });

  // La musique : les sons du chapitre, sinon ceux de la personne puis ceux de la bande, un différent par chapitre.
  const pistes = useMemo(() => {
    const vers = (c: CandidatDTO): Piste | null => {
      const m = morceauDe(c);
      return m ? { cle: m.cle, titre: m.titre, sousTitre: m.sousTitre } : null;
    };
    const reserve: Piste[] = [];
    for (const c of [...chs.flatMap((x) => x.musique), ...r.sons]) {
      const p = vers(c);
      if (p && !reserve.some((x) => x.cle === p.cle)) reserve.push(p);
    }
    const parChapitre = new Map<string, Piste | null>();
    [...chs.map((c) => c.id), GLOBAL].forEach((id, i) => {
      const propre = chs.find((c) => c.id === id)?.musique.map(vers).find(Boolean);
      parChapitre.set(id, propre ?? (reserve.length ? reserve[i % reserve.length] : null));
    });
    return parChapitre;
  }, [chs, r.sons]);

  function ecransDe(id: string): Ecrans {
    if (id === GLOBAL) return [{ t: "carte" }];
    const ch = chs.find((c) => c.id === id)!;
    return [{ t: "ouvre" }, ...ch.ecrans.map((e) => ({ t: "ecran" as const, e })), ...(ch.carte ? [{ t: "carte" as const }] : [])];
  }

  const story = vue.t === "story" ? vue : null;
  const idIci = story ? story.liste[story.li] : null;
  const chIci = idIci && idIci !== GLOBAL ? chs.find((c) => c.id === idIci)! : null;
  const ecrans = idIci ? ecransDe(idIci) : [];
  const ecranIci = story ? ecrans[story.di] : null;
  const duree = !ecranIci ? 0 : ecranIci.t === "ouvre" ? DUREES.ouvre : ecranIci.t === "ecran" ? DUREES.ecran : story!.seul || idIci === GLOBAL ? 0 : DUREES.carte;

  useEffect(() => {
    if (idIci) jouer(pistes.get(idIci) ?? null);
    else jouer(null);
  }, [idIci, pistes]);
  useEffect(() => () => couper(), []);
  // La couverture : la cloche se soulève sur la tête de la personne.
  useEffect(() => {
    if (vue.t !== "couverture") return;
    const t = window.setTimeout(() => setLeve(true), 450);
    return () => clearTimeout(t);
  }, [vue.t]);

  const ouvrir = (liste: string[], seul: boolean) => {
    deverrouiller();
    setPause(false);
    setVue({ t: "story", liste, li: 0, di: 0, seul, avant: null });
  };
  const toutVoir = () => ouvrir([...chs.map((c) => c.id), GLOBAL], false);

  function avancer(pas: 1 | -1) {
      setVue((v) => {
        if (v.t !== "story") return v;
        const n = ecransDe(v.liste[v.li]).length;
        if (pas === 1) {
          if (v.di < n - 1) return { ...v, di: v.di + 1, avant: null };
          if (v.li < v.liste.length - 1) {
            const avant = chs.find((c) => c.id === v.liste[v.li])?.couleur ?? "jaune";
            return { ...v, li: v.li + 1, di: 0, avant };
          }
          return v.seul ? { t: "sommaire" } : v;
        }
        if (v.di > 0) return { ...v, di: v.di - 1, avant: null };
        if (v.li > 0) return { ...v, li: v.li - 1, di: 0, avant: null };
        return { ...v, di: 0 };
      });
  }
  const finDuTemps = useEffectEvent(() => avancer(1));

  // Avancement : la barre du chapitre se remplit, puis l'écran suivant (les cartes à part attendent).
  useEffect(() => {
    if (!story || pause || !duree) {
      if (barre.current && story) barre.current.style.transform = `scaleX(${(story.di + (duree ? 0 : 1)) / ecrans.length})`;
      return;
    }
    let raf = 0;
    const debut = performance.now();
    const boucle = (t: number) => {
      const p = Math.min(1, (t - debut) / duree);
      if (barre.current) barre.current.style.transform = `scaleX(${(story.di + p) / ecrans.length})`;
      if (p >= 1) finDuTemps();
      else raf = requestAnimationFrame(boucle);
    };
    raf = requestAnimationFrame(boucle);
    return () => cancelAnimationFrame(raf);
  }, [story, pause, duree, ecrans.length]);

  function fermer() {
    if (vue.t === "story" || vue.t === "cartes") return setVue({ t: "sommaire" });
    couper();
    router.push(retour);
  }

  const clavier = useEffectEvent((e: KeyboardEvent) => {
      if (e.key === "Escape") fermer();
      if (vue.t !== "story") return;
      if (e.key === "ArrowRight") avancer(1);
      else if (e.key === "ArrowLeft") avancer(-1);
      else if (e.key === " ") {
        e.preventDefault();
        setPause((p) => !p);
      }
  });
  useEffect(() => {
    const ecoute = (e: KeyboardEvent) => clavier(e);
    addEventListener("keydown", ecoute);
    return () => removeEventListener("keydown", ecoute);
  }, []);

  const debutAppui = () => {
    deverrouiller();
    appui.current.tenu = false;
    appui.current.minuteur = window.setTimeout(() => {
      appui.current.tenu = true;
      setPause(true);
    }, 220);
  };
  const finAppui = (pas: 1 | -1) => {
    clearTimeout(appui.current.minuteur);
    if (appui.current.tenu) setPause(false);
    else avancer(pas);
  };
  const annulerAppui = () => {
    clearTimeout(appui.current.minuteur);
    if (appui.current.tenu) setPause(false);
  };

  const numeroDe = (id: string) => themes.findIndex((c) => c.id === id);

  if (vue.t === "couverture") {
    return (
      <div className="r-page">
        <div className="recap r-c-jaune r-fixe">
          <div className="r-tete-ecran">
            <button type="button" className="rond" onClick={fermer} aria-label="Fermer le récap">
              <Icone nom="gauche" />
            </button>
            <span className="r-etiq">{r.couverture.surtitre}</span>
            <span className="r-cale" />
          </div>
          <div className="r-couv">
            <Cloche className="r-couv-cloche" ferme={!leve}>
              <span className="poses">
                <Tete membre={r.membre} taille={96} />
              </span>
            </Cloche>
            <h1>{r.couverture.titre}</h1>
            <p className="r-etiq">{r.couverture.accroche}</p>
          </div>
          <div className="r-couv-bas">
            <button type="button" className="bouton" onClick={toutVoir}>
              {r.couverture.lancer}
            </button>
            <button
              type="button"
              className="bouton texte"
              onClick={() => {
                deverrouiller();
                setVue({ t: "sommaire" });
              }}
            >
              Choisir un thème
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (vue.t === "sommaire" || vue.t === "cartes") {
    const cartes = vue.t === "cartes";
    return (
      <div className="r-page">
        <div className="recap r-c-gris r-defile">
          <div className="r-tete-ecran">
            <button type="button" className="rond" onClick={() => (cartes ? setVue({ t: "sommaire" }) : setVue({ t: "couverture" }))} aria-label="Retour">
              <Icone nom="gauche" />
            </button>
            {!cartes && (
              <button type="button" className="bouton texte" onClick={() => setVue({ t: "cartes" })}>
                {r.membre ? "Toutes mes cartes" : "Toutes les cartes"}
              </button>
            )}
          </div>
          <h1 className="r-h1">{cartes ? (r.membre ? "Mes cartes" : "Les cartes") : r.titre}</h1>
          {cartes ? (
            <div className="r-cartes">
              <a href={imageCarte(r, GLOBAL)} download={fichierCarte(r, GLOBAL)} aria-label={`Télécharger la carte ${r.titre}`}>
                <CarteAnnee r={r} />
                <span>L&apos;année</span>
              </a>
              {themes.map((ch) => (
                <a key={ch.id} href={imageCarte(r, ch.id)} download={fichierCarte(r, ch.id)} aria-label={`Télécharger la carte ${ch.titreCarte}`}>
                  <CarteTheme r={r} ch={ch} />
                  <span>{ch.nom}</span>
                </a>
              ))}
            </div>
          ) : (
            <div className="r-tuiles">
              {themes.map((ch, i) => (
                <button key={ch.id} type="button" className={`r-tuile r-c-${ch.couleur}`} onClick={() => ouvrir([ch.id], true)}>
                  {vus.includes(ch.id) && (
                    <span className="vu" aria-label="Vu">
                      <Icone nom="coche" />
                    </span>
                  )}
                  <span>
                    <span className="n">{String(i + 1).padStart(2, "0")}</span>
                    <b>{ch.nom}</b>
                  </span>
                  <span className="pile" aria-hidden="true">
                    {(ch.carte ?? []).flatMap((l) => (l.c ? [l.c] : [])).slice(0, 3).map((c, i) => (
                      <Affiche key={i} c={c} />
                    ))}
                  </span>
                </button>
              ))}
              <button type="button" className="r-tuile large r-c-nuit" onClick={() => ouvrir([...chs.filter((c) => !c.carte).map((c) => c.id), GLOBAL], false)}>
                <span>
                  <span className="n">Le global</span>
                  <b>{r.titre}</b>
                </span>
                <Tete membre={r.membre} taille={56} />
              </button>
            </div>
          )}
          {!cartes && (
            <div className="r-collant">
              <button type="button" className="bouton" onClick={toutVoir}>
                Tout voir
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // La story.
  const s = vue;
  const couleur: Couleur = chIci?.couleur ?? "jaune";
  const num = chIci?.carte ? numeroDe(chIci.id) + 1 : 0;
  return (
    <div className="r-page">
      <div className={`recap r-c-${couleur}${pause ? " en-pause" : ""}`}>
        <div className="r-barres" aria-hidden="true">
          {s.liste.map((id, i) => (
            <i key={id} style={{ flexGrow: ecransDe(id).length }}>
              <b
                ref={
                  i === s.li
                    ? (el) => {
                        barre.current = el;
                      }
                    : undefined
                }
                style={{ transform: `scaleX(${i < s.li ? 1 : 0})` }}
              />
            </i>
          ))}
        </div>
        <div className="r-haut">
          <p className="ou">
            {chIci?.nom ?? r.titre}
            <span>
              {s.liste.length > 1 ? `${s.li + 1} sur ${s.liste.length} · ` : ""}
              {s.di + 1}/{ecrans.length}
            </span>
          </p>
          <BoutonMusique />
          <button type="button" className="rond" onClick={fermer} aria-label="Fermer">
            <Icone nom="croix" />
          </button>
        </div>
        <p className="cache" aria-live="polite">
          {chIci?.nom ?? `${r.membre ? "Ta" : "La"} carte de l'année`}, écran {s.di + 1} sur {ecrans.length}
        </p>
        <div className="r-corps">
          <article key={`${idIci}-${s.di}`} className={`r-diapo${ecranIci?.t === "ouvre" ? " ouvre" : ""}${ecranIci?.t === "carte" ? " carte" : ""}`}>
            {num > 0 && ecranIci?.t !== "ouvre" && (
              <span className="r-filigrane" aria-hidden="true">
                {String(num).padStart(2, "0")}
              </span>
            )}
            {ecranIci?.t === "ouvre" && chIci && (
              <>
                <div className="r-ouvre">
                  {num > 0 && <p className="num">{String(num).padStart(2, "0")}</p>}
                  <p className="nom">{chIci.nom}</p>
                  {pistes.get(chIci.id) && <p className="piste">En fond : {pistes.get(chIci.id)!.titre}</p>}
                </div>
                <span className="r-leve" aria-hidden="true">
                  {/* eslint-disable-next-line @next/next/no-img-element -- image du site, déjà réduite */}
                  <img src="/awards/cloche-480.webp" alt="" />
                </span>
              </>
            )}
            {ecranIci?.t === "ecran" && <EcranVue e={ecranIci.e} />}
            {ecranIci?.t === "carte" && (
              <>
                <p className="r-etiq r-e">{`${r.membre ? "Ta" : "La"} carte ${chIci ? chIci.court : "de l'année"}`}</p>
                <div className="r-heros r-e r-e2">{chIci ? <CarteTheme r={r} ch={chIci} /> : <CarteAnnee r={r} />}</div>
                <div className="r-legende r-e r-e3 r-actions">
                  <a href={imageCarte(r, idIci!)} download={fichierCarte(r, idIci!)} className="bouton">
                    Télécharger
                  </a>
                  {(s.seul || !chIci) && (
                    <button type="button" className="bouton second" onClick={() => setVue({ t: "sommaire" })}>
                      {chIci ? "Autres thèmes" : "Mes cartes"}
                    </button>
                  )}
                </div>
              </>
            )}
          </article>
          {s.avant && <span key={`rideau-${s.li}`} className={`r-rideau r-c-${s.avant}`} aria-hidden="true" />}
        </div>
        {ecranIci?.t !== "carte" && (
          <div className="r-zones">
            <button type="button" aria-label="Écran précédent" onPointerDown={debutAppui} onPointerUp={() => finAppui(-1)} onPointerLeave={annulerAppui} onContextMenu={(e) => e.preventDefault()} />
            <button type="button" aria-label="Écran suivant" onPointerDown={debutAppui} onPointerUp={() => finAppui(1)} onPointerLeave={annulerAppui} onContextMenu={(e) => e.preventDefault()} />
          </div>
        )}
        {ecranIci?.t === "carte" && (
          <div className="r-zones etroites">
            <button type="button" aria-label="Écran précédent" onClick={() => avancer(-1)} />
            {!s.seul && chIci && <button type="button" aria-label="Écran suivant" onClick={() => avancer(1)} />}
          </div>
        )}
        <span className="r-pause" aria-hidden="true">
          En pause
        </span>
      </div>
    </div>
  );
}
