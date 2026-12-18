"use client";

/* eslint-disable @next/next/no-img-element -- portraits des membres */
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { FIGURINE_BASE, FIGURINES, portraitFigurine } from "@/lib/figurines";
import { CHOIX_TEMPS, LONGUEUR_PSEUDO, vainqueur, type GesteNain, type JoueurNainVue, type VueNain } from "@/lib/nain";
import { Icone } from "@/components/ui/Icone";
import { MessageErreur } from "@/components/ui/Erreur";
import { useSaisieRattrapee } from "@/components/ui/useSaisieRattrapee";
import { useAmbiance } from "@/components/son/useAmbiance";
import { Coin, envoyerNain, nombre, type Agir } from "./commun";
import { ligne } from "./lignes";
import { Nain } from "./Nain";
import { PartieNain } from "./PartieNain";
import { useSonsNain } from "./sons";

type Compte = { nom: string; figurine: string } | null;
const MEMOIRE = "balance:visiteur";

/**
 * Un duel du nain (docs/design/nain-5-questions/README.md). Même principe que La balance : on rejoint, puis tout arrive
 * par le flux du serveur (SSE). Plein écran, jamais de défilement ; le haut et le bas aux mêmes places sur chaque écran.
 */
export function SalonNain({ code, compte, present, noms }: { code: string; compte: Compte; present: boolean; noms: Record<string, string> }) {
  const [rejoint, setRejoint] = useState(present);
  const [vue, setVue] = useState<VueNain | null>(null);
  const [ferme, setFerme] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const decalage = useRef(0);
  useSonsNain(vue);
  useAmbiance("nain");

  useEffect(() => {
    if (rejoint || !compte || ferme) return;
    void envoyerNain(code, { type: "rejoindre" }).then((r) => (r.ok ? setRejoint(true) : r.erreur === "INTROUVABLE" ? setFerme(true) : setErreur(r.message)));
  }, [code, compte, rejoint, ferme]);

  useEffect(() => {
    if (!rejoint) return;
    const flux = new EventSource(`/api/nain/${code}/flux`);
    flux.onmessage = (e) => {
      const v = JSON.parse(e.data) as VueNain;
      decalage.current = v.maintenant - Date.now();
      setVue(v);
    };
    flux.onerror = () => {
      if (flux.readyState === EventSource.CLOSED) setFerme(true);
    };
    return () => flux.close();
  }, [code, rejoint]);

  const agir = useCallback(
    async (g: GesteNain) => {
      const r = await envoyerNain(code, g);
      if (!r.ok) {
        if (r.erreur === "INTROUVABLE") setFerme(true);
        else if (r.erreur !== "MAUVAISE_PHASE") setErreur(r.message);
      } else setErreur(null);
      return r;
    },
    [code],
  );

  let ecran: React.ReactNode;
  if (ferme) ecran = <Ferme />;
  else if (!rejoint) ecran = compte ? <Attendre /> : <Rejoindre code={code} noms={noms} onRejoint={() => setRejoint(true)} onFerme={() => setFerme(true)} />;
  else if (!vue) ecran = <Attendre />;
  else if (vue.phase === "attente") ecran = <Lobby vue={vue} agir={agir} />;
  else if (vue.phase === "fin") ecran = <Fin vue={vue} agir={agir} />;
  else ecran = <PartieNain vue={vue} agir={agir} decalage={decalage} />;

  return (
    <div className="bl-plein nn">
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
      <h1 className="bl-titre">Ce duel est terminé</h1>
      <Link href="/jouer/nain" className="bouton">
        Nouveau duel
      </Link>
    </div>
  );
}

// --- Rejoindre (sans compte) -----------------------------------------------------------------

function Rejoindre({ code, noms, onRejoint, onFerme }: { code: string; noms: Record<string, string>; onRejoint: () => void; onFerme: () => void }) {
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
        const r = await envoyerNain(code, { type: "rejoindre", pseudo: pseudo.trim(), figurine });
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
        <Coin />
      </div>
      <label className="bl-champ">
        <span className="cache">Ton pseudo</span>
        <input ref={champ} className="saisie" value={pseudo} onChange={(e) => setPseudo(e.target.value)} maxLength={LONGUEUR_PSEUDO} placeholder="Ton pseudo" autoComplete="nickname" required />
      </label>
      <div className="bl-figurines" role="radiogroup" aria-label="Ta figurine">
        {[...FIGURINES, FIGURINE_BASE].map((f) => (
          <button key={f} type="button" role="radio" aria-checked={figurine === f} aria-label={noms[f] ?? f} onClick={() => setFigurine(f)}>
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

// --- Le salon avant le duel -------------------------------------------------------------------

function Place({ joueur, nom, figurine, etat }: { joueur?: JoueurNainVue; nom?: string; figurine?: string; etat: "moi" | "la" | "invite" | "vide" }) {
  if (etat === "vide")
    return (
      <div className="nn-place" data-etat="vide">
        <span className="nn-place-vide" aria-hidden="true">
          <span className="bl-points-attente" />
        </span>
        <span className="nn-place-nom">En attente</span>
      </div>
    );
  const f = joueur?.figurine ?? figurine ?? FIGURINE_BASE;
  return (
    <div className="nn-place" data-etat={etat} data-hors={joueur && !joueur.enLigne ? "" : undefined}>
      <span className="nn-place-tete">
        <img src={portraitFigurine(f, 128)} alt="" width={128} height={128} />
        {etat === "invite" && <span className="nn-badge" aria-hidden="true"><span className="bl-points-attente" /></span>}
      </span>
      <span className="nn-place-nom">{etat === "moi" ? "Toi" : (joueur?.nom ?? nom)}</span>
      <small>{etat === "invite" ? "Invité" : joueur?.hote ? "Ouvre le salon" : "Prêt"}</small>
    </div>
  );
}

function Lobby({ vue, agir }: { vue: VueNain; agir: Agir }) {
  const moi = vue.joueurs.find((j) => j.id === vue.moi);
  const autre = vue.joueurs.find((j) => j.id !== vue.moi);
  const hote = !!moi?.hote;
  const prets = vue.joueurs.filter((j) => j.enLigne).length >= 2;
  const [copie, setCopie] = useState(false);
  const [lance, setLance] = useState(false);
  const r = vue.reglages;

  const partager = async () => {
    const url = `${location.origin}/jouer/${vue.code}`;
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) await navigator.share({ url, title: "Le nain et les 5 questions" });
      else {
        await navigator.clipboard.writeText(url);
        setCopie(true);
        setTimeout(() => setCopie(false), 2000);
      }
    } catch {
      /* partage annulé */
    }
  };

  const texte = autre ? ligne("arrive", vue.code, autre.nom) : vue.invite ? ligne("invite", vue.code, vue.invite.nom) : ligne("salon", vue.code);

  return (
    <div className="bl-ecran nn-lobby">
      <div className="bl-haut">
        <span className="bl-sur">Le nain et les 5 questions</span>
        <Coin agir={agir} />
      </div>
      <div className="bl-code">
        <h1 className="nn-code" aria-label={`Code du salon : ${vue.code.split("").join(" ")}`}>
          {vue.code}
        </h1>
        <button type="button" className="bouton second" onClick={partager}>
          <Icone nom={copie ? "coche" : "plus"} />
          {copie ? "Lien copié" : "Inviter"}
        </button>
      </div>
      <div className="nn-places" aria-label="Joueurs">
        <Place joueur={moi} etat="moi" />
        <span className="nn-contre">contre</span>
        {autre ? <Place joueur={autre} etat="la" /> : vue.invite ? <Place nom={vue.invite.nom} figurine={vue.invite.figurine} etat="invite" /> : <Place etat="vide" />}
      </div>
      <Nain texte={texte} humeur={autre ? "saute" : "parle"} cle={texte} />
      <div className="nn-reglages">
        <div className="nn-reglage">
          <span id="nn-r-temps">Temps</span>
          <div className="bl-segments" role="radiogroup" aria-labelledby="nn-r-temps">
            {CHOIX_TEMPS.map((t) => (
              <button key={t} type="button" role="radio" aria-checked={r.temps === t} disabled={!hote && r.temps !== t} onClick={() => hote && void agir({ type: "regler", reglages: { temps: t } })}>
                {t} s
              </button>
            ))}
          </div>
        </div>
        <div className="nn-reglage">
          <span id="nn-r-derniere">Dernière</span>
          <div className="bl-segments" role="radiogroup" aria-labelledby="nn-r-derniere">
            {[true, false].map((d) => (
              <button key={String(d)} type="button" role="radio" aria-checked={r.double === d} disabled={!hote && r.double !== d} onClick={() => hote && void agir({ type: "regler", reglages: { double: d } })}>
                {d ? "Compte double" : "Normale"}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="bl-bas">
        {hote ? (
          <button
            type="button"
            className="bouton large"
            disabled={!prets}
            aria-busy={lance}
            onClick={async () => {
              setLance(true);
              await agir({ type: "lancer" });
              setLance(false);
            }}
          >
            {prets ? "Lancer la partie" : "En attente d'un adversaire"}
          </button>
        ) : (
          <p className="bl-statut">
            <span className="bl-points-attente" />
            {vue.joueurs.find((j) => j.hote)?.nom} lance
          </p>
        )}
      </div>
    </div>
  );
}

// --- La fin -----------------------------------------------------------------------------------

function stat(j: JoueurNainVue) {
  const justes = j.resultats.filter((x) => x?.juste);
  if (!justes.length) return "0 sur 5";
  const moy = justes.reduce((s, x) => s + (x.ms ?? 0), 0) / justes.length / 1000;
  return `${justes.length} sur 5 · ${moy.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} s en moyenne`;
}

function Fin({ vue, agir }: { vue: VueNain; agir: Agir }) {
  const moi = vue.joueurs.find((j) => j.id === vue.moi);
  const autre = vue.joueurs.find((j) => j.id !== vue.moi);
  const hote = !!moi?.hote;
  const gagnant = autre ? vainqueur(vue.joueurs) : vue.moi;
  const verdict = gagnant === null ? "Égalité" : gagnant === vue.moi ? "Gagné" : "Perdu";
  const texte = !autre
    ? ligne("abandon", vue.code, "Ton adversaire")
    : gagnant === null
      ? ligne("egal", vue.code)
      : ligne(gagnant === vue.moi ? "gagne" : "perd", vue.code, autre.nom);
  return (
    <div className="bl-ecran nn-fin">
      <div className="bl-haut">
        <span className="bl-sur">Le nain et les 5 questions</span>
        <Coin agir={agir} />
      </div>
      <div className="nn-fin-milieu">
        <h1 className="nn-verdict">{verdict}</h1>
        <Nain texte={texte} humeur={gagnant === vue.moi ? "tourne" : gagnant === null ? "parle" : "boude"} cle={`fin-${vue.code}-${verdict}`} />
        <div className="nn-podium">
          {[moi, autre].map(
            (j, i) =>
              j && (
                <div key={j.id} className="nn-bloc" data-moi={i === 0 ? "" : undefined} data-gagne={gagnant === j.id ? "" : undefined}>
                  <span className="nn-vainqueur" aria-hidden={gagnant !== j.id}>
                    Vainqueur
                  </span>
                  <img src={portraitFigurine(j.figurine, 128)} alt="" width={128} height={128} />
                  <span className="nn-bloc-nom">{i === 0 ? "Toi" : j.nom}</span>
                  <b className="nn-bloc-score">{nombre(j.score)}</b>
                  <small>{stat(j)}</small>
                </div>
              ),
          )}
        </div>
      </div>
      <div className="bl-bas">
        {hote ? (
          <button type="button" className="bouton large" disabled={!autre?.enLigne} onClick={() => void agir({ type: "lancer" })}>
            {autre?.enLigne ? "Revanche" : "En attente d'un adversaire"}
          </button>
        ) : (
          <p className="bl-statut">
            <span className="bl-points-attente" />
            {vue.joueurs.find((j) => j.hote)?.nom} lance la revanche
          </p>
        )}
      </div>
    </div>
  );
}
