"use client";

/* eslint-disable @next/next/no-img-element -- portraits des membres et affiches relayées par notre serveur */
import { useState } from "react";
import { LONGUEUR_REPONSE, NOMS_PAQUETS, RYTHME_APPEL_MS, repere, type JoueurFileVue, type ReponseFile, type VueFile } from "@/lib/file";
import { FIGURINES, imageBande, portraitFigurine } from "@/lib/figurines";
import { Icone } from "@/components/ui/Icone";
import { ChercherOeuvre } from "@/components/balance/Salon";
import { Affiche, Bas, Coche, Haut, Membre, Micro, Minuteur, Mot, Oeil, Quitter, Reponse, Sonnette, useMaintenant, type Agir, type Decalage } from "./commun";
import { useSonsAppel } from "./sons";

type Props = { vue: VueFile; agir: Agir; noms: Record<string, string>; decalage: Decalage };

/** L'appel en cours : combien de tickets retournés, et s'il est fini (l'écran appelle un ticket après l'autre). */
function useAppel(vue: VueFile, decalage: Decalage) {
  const m = vue.manche!;
  const n = m.file.length;
  const appelLe = m.appelLe;
  const maintenant = useMaintenant(appelLe !== null, decalage, 150);
  if (appelLe === null) return { appeles: 0, fini: false };
  const appeles = Math.max(0, Math.min(n, Math.floor((maintenant - appelLe) / RYTHME_APPEL_MS) + 1));
  return { appeles, fini: maintenant >= appelLe + RYTHME_APPEL_MS * (n - 1) + 700 };
}

const texteNuls = (n: number) => (n ? (n > 1 ? `${n} nuls` : "1 nul") : "Service parfait");

/**
 * La partie : en haut la manche, la patience du comptoir et mon ticket ; la carte ; le milieu selon le moment
 * (écrire sa réponse, se ranger, l'appel) ; en bas le minuteur et une seule action. Mêmes places sur téléphone et ordinateur.
 */
export function PartieFile({ vue, agir, noms, decalage }: Props) {
  const m = vue.manche!;
  const [vuPour, setVuPour] = useState<number | null>(null);
  const vu = vuPour === m.numero;
  const voir = () => setVuPour(vu ? null : m.numero);
  const appel = useAppel(vue, decalage);
  const fini = vue.phase === "appel" && appel.fini;
  useSonsAppel(appel.appeles, fini);
  const nuls = m.nuls?.length ?? 0;
  const derniereAppelee = vue.phase === "appel" && appel.appeles > 0 ? m.tickets?.[m.file[appel.appeles - 1]] : null;
  const bulle =
    vue.phase === "ranger" ? "Pas de numéro" : vue.phase === "appel" ? (fini ? texteNuls(nuls) : derniereAppelee ? `Numéro ${derniereAppelee}` : "Au suivant") : null;

  return (
    <div className="bl-ecran lf-partie" data-phase={vue.phase}>
      <HautPartie vue={vue} agir={agir} vu={vu} voir={voir} />
      <div className="lf-carte">
        <p>{NOMS_PAQUETS[m.carte.paquet]}</p>
        <h1>{m.carte.question}</h1>
        {fini && (
          <span className="lf-tampon" data-nul={nuls ? "" : undefined}>
            {texteNuls(nuls)}
          </span>
        )}
      </div>
      <aside className="lf-manches" aria-label="Manches jouées">
        <ol>
          {vue.historique
            .filter((h) => !(vue.phase === "appel" && !fini && h.numero === m.numero))
            .map((h) => (
              <li key={h.numero} data-nul={h.nuls ? "" : undefined}>
                <p>{h.question}</p>
                <b>{h.nuls ? texteNuls(h.nuls) : "Parfait"}</b>
              </li>
            ))}
          {!(vue.phase === "appel" && fini) && (
            <li data-encours="">
              <p>{m.carte.question}</p>
              <b>En cours</b>
            </li>
          )}
        </ol>
      </aside>
      <figure className="lf-patron" aria-hidden="true">
        {bulle && (
          <p key={bulle} className="lf-bulle">
            {bulle}
          </p>
        )}
        {FIGURINES.includes("gobelin") && <img src={imageBande("/bande/animateur/gobelin-l.webp")} alt="" />}
      </figure>
      {vue.phase === "ecrire" ? (
        <Ecrire key={m.numero} vue={vue} agir={agir} noms={noms} decalage={decalage} vu={vu} voir={voir} />
      ) : (
        <File vue={vue} agir={agir} noms={noms} decalage={decalage} appeles={appel.appeles} fini={fini} />
      )}
    </div>
  );
}

function HautPartie({ vue, agir, vu, voir }: { vue: VueFile; agir: Agir; vu: boolean; voir: () => void }) {
  const m = vue.manche!;
  const total = Math.max(vue.reglages.patience, vue.patience);
  return (
    <div className="bl-haut lf-haut">
      <span className="lf-haut-gauche">
        <Quitter agir={agir} />
        <span className="lf-manche">
          {m.numero}/{m.total}
        </span>
      </span>
      <span className="lf-patience" role="img" aria-label={`Patience ${vue.patience} sur ${vue.reglages.patience}`}>
        {Array.from({ length: total }, (_, i) => (
          <Sonnette key={i} pleine={i < vue.patience} />
        ))}
      </span>
      {m.ticket !== null ? (
        <button type="button" className="lf-ticket-petit" onClick={voir} aria-label={vu ? `Mon ticket : ${m.ticket}, cacher` : "Voir mon ticket"}>
          {vu ? <span className="lf-pop">{m.ticket}</span> : <Oeil />}
        </button>
      ) : (
        <span className="lf-ticket-petit" data-vide="" aria-hidden="true" />
      )}
    </div>
  );
}

// --- Écrire sa réponse ------------------------------------------------------------------------

type Genre = ReponseFile["genre"];

function Ecrire({ vue, agir, noms, decalage, vu, voir }: Props & { vu: boolean; voir: () => void }) {
  const m = vue.manche!;
  const r = vue.reglages;
  const moi = vue.joueurs.find((j) => j.id === vue.moi);
  const joue = m.ticket !== null;
  const valide = !!moi?.valide;
  const [genre, setGenre] = useState<Genre>(m.carte.oeuvre ? "oeuvre" : "mot");
  const [mot, setMot] = useState("");
  const [membre, setMembre] = useState<string | null>(null);
  const [oeuvre, setOeuvre] = useState<{ titre: string; image: string | null } | null>(null);
  const [envoi, setEnvoi] = useState(false);
  const reponse: ReponseFile | null =
    genre === "mot" ? (mot.trim() ? { genre, texte: mot.trim() } : null) : genre === "membre" ? (membre ? { genre, figurine: membre } : null) : oeuvre ? { genre, ...oeuvre } : null;
  const pret = r.oral || !!reponse;
  const joueurs = vue.joueurs.filter((j) => j.joue);

  const valider = async () => {
    if (!joue || (!valide && !pret)) return;
    setEnvoi(true);
    await agir({ type: "repondre", reponse: r.oral ? null : reponse, valide: !valide });
    setEnvoi(false);
  };

  return (
    <>
      <form
        className="lf-ecrire"
        onSubmit={(e) => {
          e.preventDefault();
          void valider();
        }}
      >
        <div className="lf-echelle" aria-hidden={!vu}>
          <b className="lf-borne">1</b>
          <p>{m.carte.bas}</p>
          <div className="lf-rail">{vu && m.ticket !== null && <i className="lf-pop" style={{ top: `${repere(m.ticket, r.plage)}%` }} />}</div>
          <p>{m.carte.haut}</p>
          <b className="lf-borne">{r.plage}</b>
        </div>
        <div className="lf-saisie">
          {joue ? (
            <button type="button" className="lf-ticket" onClick={voir} aria-label={vu ? `Mon ticket : ${m.ticket}, cacher` : "Voir mon ticket"}>
              {vu ? <span className="lf-pop">{m.ticket}</span> : <Oeil />}
            </button>
          ) : (
            <p className="lf-prochaine">Prochaine manche</p>
          )}
          {joue && !r.oral && (
            <>
              <div className="bl-segments lf-genres" role="radiogroup" aria-label="Sorte de réponse">
                {(
                  [
                    ["mot", "Un mot", Mot],
                    ["membre", "Un membre", Membre],
                    ["oeuvre", "Une œuvre", Affiche],
                  ] as const
                ).map(([g, t, Dessin]) => (
                  <button key={g} type="button" role="radio" aria-checked={genre === g} aria-label={t} title={t} disabled={valide} onClick={() => setGenre(g)}>
                    <Dessin />
                  </button>
                ))}
              </div>
              {genre === "mot" && (
                <label className="lf-mot">
                  <span className="cache">Ta réponse</span>
                  <input className="saisie" value={mot} onChange={(e) => setMot(e.target.value)} disabled={valide} maxLength={LONGUEUR_REPONSE} placeholder="Ta réponse" autoComplete="off" />
                </label>
              )}
              {genre === "membre" && (
                <div className="lf-membres" role="radiogroup" aria-label="Un membre">
                  {FIGURINES.map((f) => (
                    <button key={f} type="button" role="radio" aria-checked={membre === f} aria-label={noms[f] ?? f} disabled={valide} onClick={() => setMembre(f)}>
                      <img src={portraitFigurine(f, 128)} alt="" />
                    </button>
                  ))}
                </div>
              )}
              {genre === "oeuvre" &&
                (valide && oeuvre ? (
                  <div className="lf-oeuvre-choisie">
                    <Reponse reponse={{ genre: "oeuvre", ...oeuvre }} noms={noms} />
                  </div>
                ) : (
                  <div className="lf-oeuvre">
                    <ChercherOeuvre choisie={oeuvre} onChoisir={setOeuvre} />
                  </div>
                ))}
            </>
          )}
          {joue && r.oral && (
            <div className="lf-oral" role="img" aria-label="À l'oral">
              <Micro />
            </div>
          )}
          <ul className="lf-statuts" aria-label="Réponses validées">
            {joueurs.map((j) => (
              <Statut key={j.id} j={j} reponse={j.id === vue.moi ? undefined : m.reponses[j.id]} noms={noms} />
            ))}
          </ul>
        </div>
      </form>
      <div className="bl-bas">
        <Minuteur finLe={m.finLe} duree={r.tempsEcrire} decalage={decalage} />
        {joue ? (
          <button type="button" className={valide ? "bouton second large" : "bouton large"} aria-pressed={valide} disabled={!valide && !pret} aria-busy={envoi} onClick={() => void valider()}>
            {valide ? "Validé" : r.oral ? "Prêt" : "Valider"}
          </button>
        ) : (
          <p className="bl-statut">
            {joueurs.filter((j) => j.valide).length}/{joueurs.length}
          </p>
        )}
        <Passer vue={vue} agir={agir} />
      </div>
    </>
  );
}

function Statut({ j, reponse, noms }: { j: JoueurFileVue; reponse: ReponseFile | null | undefined; noms: Record<string, string> }) {
  return (
    <li data-ok={j.valide ? "" : undefined} data-hors={j.enLigne ? undefined : ""} aria-label={`${j.nom}${j.valide ? " : validé" : ""}`}>
      <img src={portraitFigurine(j.figurine, 128)} alt="" />
      {j.valide && (
        <i className="lf-pop">
          <Coche />
        </i>
      )}
      {reponse && (
        <small>
          <Reponse reponse={reponse} noms={noms} />
        </small>
      )}
    </li>
  );
}

function Passer({ vue, agir }: { vue: VueFile; agir: Agir }) {
  const hote = !!vue.joueurs.find((j) => j.id === vue.moi)?.hote;
  if (!hote || (vue.phase !== "ecrire" && vue.phase !== "ranger")) return null;
  return (
    <button type="button" className="bl-rond" aria-label="Ne plus attendre" title="Ne plus attendre" onClick={() => void agir({ type: "passer" })}>
      <Icone nom="droite" />
    </button>
  );
}

// --- La file : se ranger, puis l'appel --------------------------------------------------------

function File({ vue, agir, noms, decalage, appeles, fini }: Props & { appeles: number; fini: boolean }) {
  const m = vue.manche!;
  const r = vue.reglages;
  const appel = vue.phase === "appel";
  const moi = vue.joueurs.find((j) => j.id === vue.moi);
  const joue = m.ticket !== null;
  const hote = !!moi?.hote;
  const [suite, setSuite] = useState(false);
  const derniere = vue.patience <= 0 || m.numero >= m.total;
  const nuls = new Set(fini ? (m.nuls ?? []) : []);
  const prets = vue.joueurs.filter((j) => j.joue && j.pret).length;
  const derniereAppelee = appeles > 0 ? m.tickets?.[m.file[appeles - 1]] : null;

  return (
    <>
      <ol className="lf-file" style={{ "--n": m.file.length } as React.CSSProperties} data-serre={m.file.length > 6 ? "" : undefined} aria-label="La file, du comptoir à la fin">
        <li className="lf-borne-ligne" aria-hidden="true">
          <b className="lf-borne">1</b>
          <p>{m.carte.bas}</p>
        </li>
        {m.file.map((id, i) => {
          const j = vue.joueurs.find((x) => x.id === id);
          if (!j) return null;
          const estMoi = id === vue.moi;
          const ticket = m.tickets?.[id];
          const retourne = appel && i < appeles;
          return (
            <li key={id} className="lf-rang" data-moi={estMoi ? "" : undefined} data-nul={nuls.has(id) ? "" : undefined} data-hors={j.enLigne ? undefined : ""}>
              <span className="lf-tete">
                <img src={portraitFigurine(j.figurine, 128)} alt={j.nom} />
              </span>
              <div className="lf-rep">
                {r.oral ? <span className="lf-rep-texte">{j.nom}</span> : <Reponse reponse={m.reponses[id]} noms={noms} />}
                {nuls.has(id) && <span className="lf-nul">Nul</span>}
              </div>
              {appel ? (
                <span className="lf-ticket-rang" data-retourne={retourne ? "" : undefined}>
                  {retourne ? ticket : "?"}
                </span>
              ) : estMoi ? (
                <span className="lf-fleches">
                  <button type="button" aria-label="Avancer dans la file" disabled={i === 0} onClick={() => void agir({ type: "bouger", sens: -1 })}>
                    <Haut />
                  </button>
                  <button type="button" aria-label="Reculer dans la file" disabled={i === m.file.length - 1} onClick={() => void agir({ type: "bouger", sens: 1 })}>
                    <Bas />
                  </button>
                </span>
              ) : (
                <span className="lf-pret" data-pret={j.pret ? "" : undefined} role={j.pret ? "img" : undefined} aria-label={j.pret ? "Bien placé" : undefined}>
                  {j.pret && <Coche />}
                </span>
              )}
            </li>
          );
        })}
        <li className="lf-borne-ligne" aria-hidden="true">
          <b className="lf-borne">{r.plage}</b>
          <p>{m.carte.haut}</p>
        </li>
      </ol>
      <div className="bl-bas">
        {appel ? (
          <span className="lf-cloche" aria-hidden="true">
            <Sonnette pleine />
          </span>
        ) : (
          <Minuteur finLe={m.finLe} duree={r.tempsRanger} decalage={decalage} />
        )}
        {appel ? (
          fini ? (
            hote ? (
              <button
                type="button"
                className="bouton large"
                aria-busy={suite}
                onClick={async () => {
                  setSuite(true);
                  await agir({ type: "suivante" });
                  setSuite(false);
                }}
              >
                {derniere ? "Voir la fin" : "Manche suivante"}
              </button>
            ) : (
              <p className="bl-statut">
                <span className="bl-points-attente" />
                {vue.joueurs.find((j) => j.hote)?.nom}
              </p>
            )
          ) : (
            <p className="bl-statut lf-appel" aria-live="polite">
              {derniereAppelee ? `Numéro ${derniereAppelee}` : "Au suivant"}
            </p>
          )
        ) : joue ? (
          <button type="button" className={moi?.pret ? "bouton second large" : "bouton large"} aria-pressed={!!moi?.pret} onClick={() => void agir({ type: "pret", pret: !moi?.pret })}>
            {moi?.pret ? "Je bouge encore" : "Je suis bien placé"}
          </button>
        ) : (
          <p className="bl-statut">
            {prets}/{m.file.length}
          </p>
        )}
        <Passer vue={vue} agir={agir} />
      </div>
    </>
  );
}
