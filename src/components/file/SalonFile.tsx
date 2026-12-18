"use client";

/* eslint-disable @next/next/no-img-element -- portraits des membres */
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  CHOIX_ECRIRE,
  CHOIX_MANCHES,
  CHOIX_PATIENCE,
  CHOIX_PLAGE,
  CHOIX_RANGER,
  LONGUEUR_BOUT_FILE,
  LONGUEUR_PSEUDO,
  LONGUEUR_QUESTION,
  MAX_JOUEURS,
  MIN_JOUEURS,
  NOMS_PAQUETS,
  PAQUETS,
  type ChangementReglages,
  type GesteFile,
  type VueFile,
} from "@/lib/file";
import { FIGURINE_BASE, FIGURINES, portraitFigurine } from "@/lib/figurines";
import { Icone } from "@/components/ui/Icone";
import { MessageErreur } from "@/components/ui/Erreur";
import { Coche, Quitter, Sonnette, envoyerFile, type Agir } from "./commun";
import { PartieFile } from "./PartieFile";
import { useSonsFile } from "./sons";
import { useAmbiance } from "@/components/son/useAmbiance";
import { useSaisieRattrapee } from "@/components/ui/useSaisieRattrapee";

type Compte = { nom: string; figurine: string } | null;
const MEMOIRE = "balance:visiteur";

/**
 * Un salon de La file (docs/design/la-file/README.md). Même principe que La balance : on rejoint, puis tout arrive
 * par le flux du serveur (SSE). Plein écran, jamais de défilement pour jouer ; le haut et le bas aux mêmes places partout.
 */
export function SalonFile({ code, compte, present, ferme: dejaFerme, noms }: { code: string; compte: Compte; present: boolean; ferme: boolean; noms: Record<string, string> }) {
  const [rejoint, setRejoint] = useState(present);
  const [vue, setVue] = useState<VueFile | null>(null);
  const [ferme, setFerme] = useState(dejaFerme);
  useAmbiance("file");
  const [erreur, setErreur] = useState<string | null>(null);
  const decalage = useRef(0);
  useSonsFile(vue);

  useEffect(() => {
    if (rejoint || !compte || ferme) return;
    void envoyerFile(code, { type: "rejoindre" }).then((r) => (r.ok ? setRejoint(true) : r.erreur === "INTROUVABLE" ? setFerme(true) : setErreur(r.message)));
  }, [code, compte, rejoint, ferme]);

  useEffect(() => {
    if (!rejoint) return;
    const flux = new EventSource(`/api/file/${code}/flux`);
    flux.onmessage = (e) => {
      const v = JSON.parse(e.data) as VueFile;
      decalage.current = v.maintenant - Date.now();
      setVue(v);
    };
    flux.onerror = () => {
      if (flux.readyState === EventSource.CLOSED) setFerme(true);
    };
    return () => flux.close();
  }, [code, rejoint]);

  const agir = useCallback(
    async (g: GesteFile) => {
      const r = await envoyerFile(code, g);
      if (!r.ok) {
        if (r.erreur === "INTROUVABLE") setFerme(true);
        else if (g.type !== "bouger") setErreur(r.message);
      } else setErreur(null);
      return r;
    },
    [code],
  );

  let ecran: React.ReactNode;
  if (ferme) ecran = <Ferme />;
  else if (!rejoint) ecran = compte ? <Attendre /> : <Rejoindre code={code} onRejoint={() => setRejoint(true)} onFerme={() => setFerme(true)} />;
  else if (!vue) ecran = <Attendre />;
  else if (vue.phase === "attente") ecran = <Lobby vue={vue} agir={agir} />;
  else if (vue.phase === "fin") ecran = <Fin vue={vue} agir={agir} />;
  else ecran = <PartieFile vue={vue} agir={agir} noms={noms} decalage={decalage} />;

  return (
    <div className="bl-plein lf">
      {ecran}
      {erreur && (
        <div className="bl-erreur" role="alert">
          <MessageErreur texte={erreur} />
          <button type="button" className="rond" onClick={() => setErreur(null)} aria-label="Fermer">
            <Icone nom="croix" />
          </button>
        </div>
      )}
    </div>
  );
}

function Attendre() {
  return (
    <div className="bl-centre" aria-busy="true">
      <span className="bl-points-attente" />
    </div>
  );
}

function Ferme() {
  return (
    <div className="bl-centre">
      <h1 className="bl-titre">Salon fermé</h1>
      <Link href="/jouer/file" className="bouton">
        Nouveau salon
      </Link>
    </div>
  );
}

// --- Rejoindre (sans compte) -----------------------------------------------------------------

function Rejoindre({ code, onRejoint, onFerme }: { code: string; onRejoint: () => void; onFerme: () => void }) {
  const [pseudo, setPseudo] = useState("");
  const champ = useSaisieRattrapee<HTMLInputElement>(pseudo, setPseudo);
  const [figurine, setFigurine] = useState<string>(FIGURINE_BASE);
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);
  useEffect(() => {
    try {
      const m = JSON.parse(localStorage.getItem(MEMOIRE) ?? "null") as { pseudo?: string; figurine?: string } | null;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- relu une fois après l'affichage (localStorage n'existe pas sur le serveur)
      if (m?.pseudo && !champ.current?.value) setPseudo(m.pseudo);
      if (m?.figurine) setFigurine(m.figurine);
    } catch {
      /* rien de gardé */
    }
  }, [champ]);
  return (
    <form
      className="bl-rejoindre"
      onSubmit={async (e) => {
        e.preventDefault();
        setEnCours(true);
        const r = await envoyerFile(code, { type: "rejoindre", pseudo: pseudo.trim(), figurine });
        setEnCours(false);
        if (r.ok) {
          localStorage.setItem(MEMOIRE, JSON.stringify({ pseudo: pseudo.trim(), figurine }));
          onRejoint();
        } else if (r.erreur === "INTROUVABLE") onFerme();
        else setErreur(r.message);
      }}
    >
      <div className="bl-haut">
        <span className="bl-code-petit">{code}</span>
        <Quitter />
      </div>
      <label className="bl-champ">
        <span className="cache">Ton pseudo</span>
        <input ref={champ} className="saisie" value={pseudo} onChange={(e) => setPseudo(e.target.value)} maxLength={LONGUEUR_PSEUDO} placeholder="Ton pseudo" autoComplete="nickname" required />
      </label>
      <div className="bl-figurines" role="radiogroup" aria-label="Ta figurine">
        {[...FIGURINES, FIGURINE_BASE].map((f) => (
          <button key={f} type="button" role="radio" aria-checked={figurine === f} aria-label={f} onClick={() => setFigurine(f)}>
            <img src={portraitFigurine(f, 128)} alt="" />
          </button>
        ))}
      </div>
      <MessageErreur texte={erreur} />
      <div className="bl-bas">
        <button type="submit" className="bouton large" disabled={!pseudo.trim()} aria-busy={enCours}>
          Rejoindre
        </button>
      </div>
    </form>
  );
}

// --- Le salon avant la partie -----------------------------------------------------------------

const secondes = (n: number) => (n ? String(n) : "Sans");

function Segments<T extends string | number | boolean>({
  nom,
  options,
  valeur,
  libelle,
  actif,
  onChoisir,
}: {
  nom: string;
  options: readonly T[];
  valeur: T;
  libelle: (v: T) => string;
  actif: boolean;
  onChoisir: (v: T) => void;
}) {
  return (
    <div className="lf-reglage">
      <span>{nom}</span>
      <div className="bl-segments" role="radiogroup" aria-label={nom}>
        {options.map((o) => (
          <button key={String(o)} type="button" role="radio" aria-checked={o === valeur} disabled={!actif && o !== valeur} onClick={() => actif && onChoisir(o)}>
            {libelle(o)}
          </button>
        ))}
      </div>
    </div>
  );
}

function Lobby({ vue, agir }: { vue: VueFile; agir: Agir }) {
  const moi = vue.joueurs.find((j) => j.id === vue.moi);
  const hote = !!moi?.hote;
  const r = vue.reglages;
  const enLigne = vue.joueurs.filter((j) => j.enLigne).length;
  const [feuille, setFeuille] = useState<"reglages" | "carte" | null>(null);
  const [copie, setCopie] = useState(false);
  const [lance, setLance] = useState(false);
  const libres = Math.max(0, Math.min(MAX_JOUEURS, Math.ceil((vue.joueurs.length + 1) / 4) * 4) - vue.joueurs.length);

  const partager = async () => {
    const url = `${location.origin}/jouer/${vue.code}`;
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) await navigator.share({ url, title: "La file" });
      else {
        await navigator.clipboard.writeText(url);
        setCopie(true);
        setTimeout(() => setCopie(false), 2000);
      }
    } catch {
      /* partage annulé */
    }
  };

  return (
    <div className="bl-ecran lf-lobby">
      <div className="bl-haut">
        <span className="bl-sur">La file</span>
        <Quitter agir={agir} />
      </div>
      <div className="bl-code">
        <h1 aria-label={`Code du salon : ${vue.code.split("").join(" ")}`}>{vue.code}</h1>
        <button type="button" className="bouton second" onClick={partager}>
          <Icone nom={copie ? "coche" : "plus"} />
          {copie ? "Lien copié" : "Inviter"}
        </button>
      </div>
      <ul className="lf-presents" aria-label="Joueurs">
        {vue.joueurs.map((j) => (
          <li key={j.id} data-hors={j.enLigne ? undefined : ""} data-hote={j.hote ? "" : undefined}>
            <img src={portraitFigurine(j.figurine, 128)} alt="" />
            <span>{j.nom}</span>
          </li>
        ))}
        {Array.from({ length: libres }, (_, i) => (
          <li key={`libre-${i}`} data-libre="" aria-hidden="true">
            <i />
          </li>
        ))}
      </ul>
      <button type="button" className="lf-resume" onClick={() => setFeuille("reglages")} aria-label="Réglages de la partie">
        <Icone nom="reglages" />
        <span>
          {r.manches} manches · 1 à {r.plage}
        </span>
        <span className="lf-resume-patience" aria-label={`Patience ${r.patience}`}>
          {Array.from({ length: r.patience }, (_, i) => (
            <Sonnette key={i} pleine />
          ))}
        </span>
        <Icone nom="droite" />
      </button>
      <div className="bl-bas">
        {hote ? (
          <button
            type="button"
            className="bouton large"
            disabled={enLigne < MIN_JOUEURS}
            aria-busy={lance}
            onClick={async () => {
              setLance(true);
              await agir({ type: "lancer" });
              setLance(false);
            }}
          >
            {enLigne < MIN_JOUEURS ? "En attente des joueurs" : "Lancer la partie"}
          </button>
        ) : (
          <p className="bl-statut">
            <span className="bl-points-attente" />
            {vue.joueurs.find((j) => j.hote)?.nom} lance
          </p>
        )}
      </div>
      {feuille === "reglages" && <Reglages vue={vue} agir={agir} hote={hote} onCarte={() => setFeuille("carte")} onFermer={() => setFeuille(null)} />}
      {feuille === "carte" && <NouvelleCarte vue={vue} agir={agir} onFermer={() => setFeuille("reglages")} />}
    </div>
  );
}

/** Les réglages, par-dessus le salon : seul l'hôte les change, tout le monde les voit. */
function Reglages({ vue, agir, hote, onCarte, onFermer }: { vue: VueFile; agir: Agir; hote: boolean; onCarte: () => void; onFermer: () => void }) {
  const r = vue.reglages;
  const regler = (p: ChangementReglages) => void agir({ type: "regler", reglages: p });
  return (
    <div className="lf-feuille" role="dialog" aria-modal="true" aria-labelledby="lf-reglages-titre">
      <div className="bl-haut">
        <button type="button" className="bl-rond" onClick={onFermer} aria-label="Retour au salon">
          <Icone nom="gauche" />
        </button>
        <h2 id="lf-reglages-titre" className="bl-sur">
          Réglages
        </h2>
        <span className="lf-vide" />
      </div>
      <div className="lf-reglages">
        <div className="lf-reglage">
          <span>Cartes</span>
          <div className="lf-paquets">
            {PAQUETS.map((p) => (
              <button key={p} type="button" aria-pressed={r.paquets[p]} disabled={!hote} onClick={() => regler({ paquets: { [p]: !r.paquets[p] } })}>
                {NOMS_PAQUETS[p]}
              </button>
            ))}
            <button type="button" aria-pressed={r.perso} disabled={!hote} onClick={() => regler({ perso: !r.perso })}>
              {NOMS_PAQUETS.perso} · {vue.perso.length}
            </button>
            <button type="button" className="lf-ajouter" onClick={onCarte} aria-label="Écrire une carte">
              <Icone nom="plus" />
            </button>
          </div>
        </div>
        <div className="lf-grille-reglages">
          <Segments nom="Manches" options={CHOIX_MANCHES} valeur={r.manches} libelle={String} actif={hote} onChoisir={(v) => regler({ manches: v })} />
          <Segments nom="Patience" options={CHOIX_PATIENCE} valeur={r.patience} libelle={String} actif={hote} onChoisir={(v) => regler({ patience: v })} />
          <Segments nom="Écrire · secondes" options={CHOIX_ECRIRE} valeur={r.tempsEcrire} libelle={secondes} actif={hote} onChoisir={(v) => regler({ tempsEcrire: v })} />
          <Segments nom="Ranger · secondes" options={CHOIX_RANGER} valeur={r.tempsRanger} libelle={secondes} actif={hote} onChoisir={(v) => regler({ tempsRanger: v })} />
          <Segments nom="Tickets" options={CHOIX_PLAGE} valeur={r.plage} libelle={(v) => `1 à ${v}`} actif={hote} onChoisir={(v) => regler({ plage: v })} />
        </div>
        <Segments
          nom="Réponses"
          options={[false, true] as const}
          valeur={r.oral}
          libelle={(v) => (v ? "À l'oral" : "Écrites")}
          actif={hote}
          onChoisir={(v) => regler({ oral: v })}
        />
        {!r.oral && (
          <button type="button" className="lf-interrupteur" role="switch" aria-checked={r.cachees} disabled={!hote} onClick={() => regler({ cachees: !r.cachees })}>
            <i aria-hidden="true" />
            Cachées jusqu&apos;à ce que tous valident
          </button>
        )}
      </div>
      <div className="bl-bas">
        <button type="button" className="bouton second large" onClick={onFermer}>
          OK
        </button>
      </div>
    </div>
  );
}

/** Écrire une carte pour ce salon : une question, ce que veut dire le 1, ce que veut dire le plus grand. */
function NouvelleCarte({ vue, agir, onFermer }: { vue: VueFile; agir: Agir; onFermer: () => void }) {
  const [question, setQuestion] = useState("");
  const [bas, setBas] = useState("");
  const [haut, setHaut] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const vide = !question.trim() || !bas.trim() || !haut.trim();
  return (
    <form
      className="lf-feuille"
      aria-labelledby="lf-carte-titre"
      onSubmit={async (e) => {
        e.preventDefault();
        if (vide) return;
        setEnvoi(true);
        const r = await agir({ type: "carte", question: question.trim(), bas: bas.trim(), haut: haut.trim() });
        setEnvoi(false);
        if (r.ok) {
          setQuestion("");
          setBas("");
          setHaut("");
        }
      }}
    >
      <div className="bl-haut">
        <button type="button" className="bl-rond" onClick={onFermer} aria-label="Retour aux réglages">
          <Icone nom="gauche" />
        </button>
        <h2 id="lf-carte-titre" className="bl-sur">
          Nouvelle carte
        </h2>
        <span className="lf-vide" />
      </div>
      <div className="lf-carte lf-carte-edition">
        <label className="lf-champ-q">
          <span className="cache">La question</span>
          <input value={question} onChange={(e) => setQuestion(e.target.value)} maxLength={LONGUEUR_QUESTION} placeholder="Le pire endroit pour dormir" required />
        </label>
        <label className="lf-champ-bout">
          <b aria-hidden="true">1</b>
          <span className="cache">Le ticket 1</span>
          <input value={bas} onChange={(e) => setBas(e.target.value)} maxLength={LONGUEUR_BOUT_FILE} placeholder="Hôtel 5 étoiles" required />
        </label>
        <label className="lf-champ-bout">
          <b aria-hidden="true">{vue.reglages.plage}</b>
          <span className="cache">Le ticket {vue.reglages.plage}</span>
          <input value={haut} onChange={(e) => setHaut(e.target.value)} maxLength={LONGUEUR_BOUT_FILE} placeholder="Sur l'autoroute" required />
        </label>
      </div>
      <ul className="lf-perso" aria-label="Cartes perso">
        {vue.perso.map((c) => (
          <li key={c.id}>
            <span>
              <b>{c.question}</b>
              <small>
                {c.bas} · {c.haut} · {c.par}
              </small>
            </span>
            {c.peutRetirer && (
              <button type="button" className="bl-rond" aria-label={`Retirer ${c.question}`} onClick={() => void agir({ type: "retirerCarte", id: c.id })}>
                <Icone nom="poubelle" />
              </button>
            )}
          </li>
        ))}
      </ul>
      <div className="bl-bas">
        <button type="submit" className="bouton large" disabled={vide} aria-busy={envoi}>
          Ajouter à la pile
        </button>
      </div>
    </form>
  );
}

// --- La fin -----------------------------------------------------------------------------------

function Fin({ vue, agir }: { vue: VueFile; agir: Agir }) {
  const f = vue.fin;
  const hote = !!vue.joueurs.find((j) => j.id === vue.moi)?.hote;
  const ferme = f?.issue === "ferme";
  return (
    <div className="bl-ecran lf-fin">
      <div className="bl-haut">
        <span className="bl-sur">La file</span>
        <Quitter agir={agir} />
      </div>
      <div className="lf-fin-milieu">
        <p className="lf-gros-tampon" data-ferme={ferme ? "" : undefined}>
          {ferme ? "Comptoir fermé" : "Service terminé"}
        </p>
        <dl className="lf-chiffres">
          <div>
            <dt>services parfaits</dt>
            <dd>{f?.parfaits ?? 0}</dd>
          </div>
          <div data-nul="">
            <dt>nuls</dt>
            <dd>{f?.nuls ?? 0}</dd>
          </div>
          <div>
            <dt>manches</dt>
            <dd>
              {f?.manches ?? 0}/{vue.reglages.manches}
            </dd>
          </div>
        </dl>
        {f && f.pires.length > 0 && (
          <div className="lf-pire">
            <span className="lf-pire-tetes">
              {f.pires.slice(0, 3).map((p) => (
                <img key={p.nom} src={portraitFigurine(p.figurine, 128)} alt="" />
              ))}
            </span>
            <span>
              <small>Le nul de la soirée</small>
              <b>
                {f.pires.map((p) => p.nom).join(", ")} · {f.fois} fois
              </b>
            </span>
          </div>
        )}
        <ol className="lf-pastilles" aria-label="Manches">
          {vue.historique.map((h) => (
            <li key={h.numero} data-nul={h.nuls ? "" : undefined} aria-label={`Manche ${h.numero} : ${h.nuls ? `${h.nuls} nul${h.nuls > 1 ? "s" : ""}` : "parfaite"}`}>
              {h.nuls ? h.nuls : <Coche />}
            </li>
          ))}
        </ol>
      </div>
      <div className="bl-bas">
        {hote ? (
          <>
            <button type="button" className="bouton second" onClick={() => void agir({ type: "salon" })}>
              Salon
            </button>
            <button type="button" className="bouton large" onClick={() => void agir({ type: "lancer" })}>
              Rejouer
            </button>
          </>
        ) : (
          <p className="bl-statut">
            <span className="bl-points-attente" />
            {vue.joueurs.find((j) => j.hote)?.nom}
          </p>
        )}
      </div>
    </div>
  );
}
