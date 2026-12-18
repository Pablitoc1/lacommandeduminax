"use client";

/* eslint-disable @next/next/no-img-element -- portraits des joueurs */
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { FIGURINE_BASE, FIGURINES, portraitFigurine } from "@/lib/figurines";
import { CHOIX_RYTHME, LONGUEUR_PSEUDO, NOM_RYTHME, nombreEtage, type GesteEtage, type VueEtage } from "@/lib/etage";
import { Icone } from "@/components/ui/Icone";
import { MessageErreur } from "@/components/ui/Erreur";
import { useSaisieRattrapee } from "@/components/ui/useSaisieRattrapee";
import { useAmbiance } from "@/components/son/useAmbiance";
import { Cadran, Coin, Piece, TitreEtage, envoyerEtage, type Agir } from "./commun";
import { Arche } from "./EntreeEtage";
import { PartieEtage } from "./PartieEtage";
import { useSonsEtage } from "./sons";

type Compte = { nom: string; figurine: string } | null;
const MEMOIRE = "balance:visiteur";

/**
 * Une cabine de Dernier étage (docs/design/quiz-paliers/README.md). Même principe que La balance : on rejoint, puis tout
 * arrive par le flux du serveur (SSE). Plein écran, jamais de défilement ; le haut et le bas aux mêmes places partout.
 */
export function SalonEtage({ code, compte, present, noms }: { code: string; compte: Compte; present: boolean; noms: Record<string, string> }) {
  const [rejoint, setRejoint] = useState(present);
  const [vue, setVue] = useState<VueEtage | null>(null);
  const [ferme, setFerme] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const decalage = useRef(0);
  useSonsEtage(vue);
  useAmbiance("etage");

  useEffect(() => {
    if (rejoint || !compte || ferme) return;
    void envoyerEtage(code, { type: "rejoindre" }).then((r) => (r.ok ? setRejoint(true) : r.erreur === "INTROUVABLE" ? setFerme(true) : setErreur(r.message)));
  }, [code, compte, rejoint, ferme]);

  useEffect(() => {
    if (!rejoint) return;
    const flux = new EventSource(`/api/etage/${code}/flux`);
    flux.onmessage = (e) => {
      const v = JSON.parse(e.data) as VueEtage;
      decalage.current = v.maintenant - Date.now();
      setVue(v);
    };
    flux.onerror = () => {
      if (flux.readyState === EventSource.CLOSED) setFerme(true);
    };
    return () => flux.close();
  }, [code, rejoint]);

  const agir = useCallback(
    async (g: GesteEtage) => {
      const r = await envoyerEtage(code, g);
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
  else ecran = <PartieEtage vue={vue} agir={agir} decalage={decalage} />;

  return (
    <div className="bl-plein de">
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
      <h1 className="de-titre">Cabine fermée</h1>
      <Link href="/jouer/etage" className="bouton">
        Ouvrir une cabine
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
      className="bl-rejoindre de-rejoindre"
      onSubmit={async (e) => {
        e.preventDefault();
        setEnCours(true);
        const r = await envoyerEtage(code, { type: "rejoindre", pseudo: pseudo.trim(), figurine });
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
      <TitreEtage />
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
          Monter
        </button>
      </div>
    </form>
  );
}

// --- Le salon avant le départ -----------------------------------------------------------------

function Lobby({ vue, agir }: { vue: VueEtage; agir: Agir }) {
  const moi = vue.joueurs.find((j) => j.id === vue.moi);
  const hote = !!moi?.hote;
  const la = vue.joueurs.filter((j) => j.enLigne);
  const [copie, setCopie] = useState(false);
  const [lance, setLance] = useState(false);
  const r = vue.reglages;

  const partager = async () => {
    const url = `${location.origin}/jouer/${vue.code}`;
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) await navigator.share({ url, title: "Dernier étage" });
      else {
        await navigator.clipboard.writeText(url);
        setCopie(true);
        setTimeout(() => setCopie(false), 2000);
      }
    } catch {
      /* partage annulé */
    }
  };

  // Moi au milieu de l'arche, les autres de chaque côté.
  const autres = vue.joueurs.filter((j) => j.id !== vue.moi).map((j) => j.figurine);
  const devant = moi ? [...autres.slice(0, 2), moi.figurine, ...autres.slice(2, 4)] : autres;

  return (
    <div className="de-ecran de-lobby">
      <div className="de-haut">
        <span />
        <Cadran etage={0} surs={vue.surs} />
        <Coin agir={agir} />
      </div>
      <TitreEtage />
      <Arche figurines={devant} ouverte />
      <section className="de-carte de-salon" aria-label="Le salon">
        <div className="de-salon-code">
          <span>
            Salon <b aria-label={`Code ${vue.code.split("").join(" ")}`}>{vue.code}</b>
          </span>
          <button type="button" className="de-lien" onClick={partager}>
            {copie ? "Lien copié" : "Inviter"}
          </button>
        </div>
        <ul className="de-presents" aria-label="Dans la cabine" style={{ "--n": Math.max(5, vue.joueurs.length) } as React.CSSProperties}>
          {vue.joueurs.map((j) => (
            <li key={j.id} data-moi={j.id === vue.moi ? "" : undefined} data-hors={j.enLigne ? undefined : ""}>
              <img src={portraitFigurine(j.figurine, 128)} alt="" width={128} height={128} />
              <span>{j.id === vue.moi ? "Toi" : j.nom}</span>
            </li>
          ))}
        </ul>
      </section>
      <div className="de-reglages">
        <div className="de-reglage">
          <span id="de-r-rythme">Temps</span>
          <div className="bl-segments" role="radiogroup" aria-labelledby="de-r-rythme">
            {CHOIX_RYTHME.map((t) => (
              <button key={t} type="button" role="radio" aria-checked={r.rythme === t} disabled={!hote && r.rythme !== t} onClick={() => hote && void agir({ type: "regler", reglages: { rythme: t } })}>
                {NOM_RYTHME[t]}
              </button>
            ))}
          </div>
        </div>
        <div className="de-reglage">
          <span id="de-r-jokers">Jokers</span>
          <div className="bl-segments" role="radiogroup" aria-labelledby="de-r-jokers">
            {[true, false].map((d) => (
              <button key={String(d)} type="button" role="radio" aria-checked={r.jokers === d} disabled={!hote && r.jokers !== d} onClick={() => hote && void agir({ type: "regler", reglages: { jokers: d } })}>
                {d ? "Avec" : "Sans"}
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
            disabled={!la.length}
            aria-busy={lance}
            onClick={async () => {
              setLance(true);
              await agir({ type: "lancer" });
              setLance(false);
            }}
          >
            Monter
          </button>
        ) : (
          <p className="bl-statut">
            <span className="bl-points-attente" />
            {vue.joueurs.find((j) => j.hote)?.nom} lance la cabine
          </p>
        )}
      </div>
    </div>
  );
}

// --- La fin -----------------------------------------------------------------------------------

function Fin({ vue, agir }: { vue: VueEtage; agir: Agir }) {
  const f = vue.fin;
  const moi = vue.joueurs.find((j) => j.id === vue.moi);
  const hote = !!moi?.hote;
  if (!f) return null;
  const titre = f.comment === "sommet" ? "Dernier étage" : f.comment === "descendu" ? "Bien joué" : f.arrivee ? "Rattrapés" : "Retour en bas";
  const sur =
    f.comment === "sommet"
      ? `Les ${f.atteint} étages, sans tomber`
      : f.comment === "descendu"
        ? `Sortis à l'étage ${f.atteint}`
        : f.arrivee
          ? `Tombés à l'étage ${f.arrivee}, depuis le ${f.atteint + 1}e`
          : `Tombés au rez-de-chaussée, depuis le ${f.atteint ? `${f.atteint + 1}e` : "1er"}`;
  const tampon = f.comment === "sommet" ? "Sommet" : f.comment === "descendu" ? "Descendus" : "Chute";
  const meilleur = Math.max(0, ...vue.joueurs.map((j) => j.justes));
  const total = Math.max(1, f.posees);
  return (
    <div className="de-ecran de-fin">
      <div className="de-haut">
        <span />
        <Cadran etage={f.arrivee} surs={vue.surs} />
        <Coin agir={agir} />
      </div>
      <div className="de-fin-milieu">
        <p className="de-sur">{sur}</p>
        <h1 className="de-fin-titre">{titre}</h1>
        <div className="de-gain-fin" aria-label={`${nombreEtage(f.gain)} pièces`}>
          <Piece />
          <span aria-hidden="true">{nombreEtage(f.gain)}</span>
          <span className="de-tampon" aria-hidden="true">
            {tampon}
          </span>
        </div>
        <ul className="de-carte de-fin-joueurs" aria-label="Bonnes réponses" style={{ "--n": Math.max(5, vue.joueurs.length) } as React.CSSProperties}>
          <li className="de-legende" aria-hidden="true">
            Bonnes réponses
          </li>
          {vue.joueurs.map((j) => (
            <li key={j.id} data-top={j.justes === meilleur && meilleur > 0 ? "" : undefined}>
              <img src={portraitFigurine(j.figurine, 128)} alt="" width={128} height={128} />
              <b>{j.justes}</b>
              <span className="de-barre" aria-hidden="true">
                <i style={{ width: `${(j.justes / total) * 100}%` }} />
              </span>
              <span>{j.id === vue.moi ? "Toi" : j.nom}</span>
            </li>
          ))}
        </ul>
        <p className="de-detail">
          {f.unanimes ? `${f.unanimes} réponse${f.unanimes > 1 ? "s" : ""} à l'unanimité sur ${f.posees}` : `${f.posees} question${f.posees > 1 ? "s" : ""}`}
        </p>
      </div>
      <div className="bl-bas">
        {hote ? (
          <button type="button" className="bouton large" onClick={() => void agir({ type: "lancer" })}>
            Remonter
          </button>
        ) : (
          <p className="bl-statut">
            <span className="bl-points-attente" />
            {vue.joueurs.find((j) => j.hote)?.nom} relance la cabine
          </p>
        )}
      </div>
    </div>
  );
}
