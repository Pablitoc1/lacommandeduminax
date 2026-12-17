"use client";

import { useRef, useState, useTransition } from "react";
import type { CompteAdminDTO, Id, LienReinitialisationDTO } from "@/lib/types";
import { attribuerFigurine, changerRole, creerLienReinitialisation, desactiverCompte, reactiverCompte } from "@/server/actions/comptes";
import { FIGURINE_BASE, FIGURINES } from "@/lib/figurines";
import { Avatar } from "@/components/ui/Avatar";
import { MessageErreur } from "@/components/ui/Erreur";
import { Icone } from "@/components/ui/Icone";

const NOM_ROLE = { proprietaire: "Propriétaire", organisateur: "Organisateur", membre: "Membre" } as const;

/** Les comptes : lien de récupération, désactivation, organisateurs. */
/** `noms` : rôle de chaque figurine → prénom affiché (variable du serveur). */
export function Comptes({ comptes, moiId, adminSite, noms }: { comptes: CompteAdminDTO[]; moiId: Id; adminSite: boolean; noms: Record<string, string> }) {
  const [lien, setLien] = useState<{ compteId: Id; lien: LienReinitialisationDTO } | null>(null);
  const [copie, setCopie] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, demarrer] = useTransition();
  const [choisiId, setChoisiId] = useState<Id | null>(null);
  const feuille = useRef<HTMLDialogElement>(null);

  function agir(travail: () => Promise<{ ok: boolean; message?: string }>) {
    setErreur(null);
    demarrer(async () => {
      const r = await travail();
      if (!r.ok) setErreur(r.message ?? "Action impossible.");
    });
  }

  function genererLien(compteId: Id) {
    setErreur(null);
    setCopie(false);
    demarrer(async () => {
      const r = await creerLienReinitialisation(compteId);
      if (r.ok) setLien({ compteId, lien: r.donnees });
      else setErreur(r.message);
    });
  }

  async function copier(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopie(true);
    } catch {
      setCopie(false);
    }
  }

  const choisi = comptes.find((c) => c.compteId === choisiId) ?? null;
  function ouvrir(id: Id) {
    setChoisiId(id);
    setLien(null);
    setCopie(false);
    setErreur(null);
    feuille.current?.showModal();
  }

  return (
    <section className="pile-serree" aria-labelledby="titre-comptes">
      <h2 id="titre-comptes" className="section">
        Comptes
      </h2>
      <ul className="lignes">
        {comptes.map((c) => (
          <li key={c.compteId}>
            <button type="button" className="ligne" onClick={() => ouvrir(c.compteId)}>
              <Avatar membre={c} grande />
              <span>
                <b className={`truncate ${c.desactive ? "doux line-through" : ""}`}>{c.nomAffiche}</b>
                <span className="petit doux block truncate">
                  {c.identifiant} · {c.adminSite ? "Admin" : NOM_ROLE[c.role]}
                  {c.desactive ? " · désactivé" : ""}
                </span>
              </span>
              <Icone nom="droite" />
            </button>
          </li>
        ))}
      </ul>

      <dialog ref={feuille} className="feuille" aria-label={choisi ? choisi.nomAffiche : "Compte"}>
        {choisi && (
          <>
            <header>
              <h2 className="section truncate">{choisi.nomAffiche}</h2>
              <button type="button" className="rond" aria-label="Fermer" onClick={() => feuille.current?.close()}>
                <Icone nom="croix" />
              </button>
            </header>
            <div className="pile">
              {lien?.compteId === choisi.compteId ? (
                <div className="pile-serree">
                  <div className="champ">
                    <label htmlFor="lien-recuperation">Lien à lui envoyer</label>
                    <div className="saisie">
                      <input id="lien-recuperation" className="petit" readOnly value={lien.lien.url} onFocus={(e) => e.target.select()} />
                    </div>
                  </div>
                  <button type="button" className="bouton large" onClick={() => copier(lien.lien.url)}>
                    {copie ? <Icone nom="coche" /> : null}
                    {copie ? "Copié" : "Copier le lien"}
                  </button>
                  <p className="petit doux">
                    Valable une fois, jusqu&apos;au{" "}
                    {new Date(lien.lien.expireLe).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" })}.
                  </p>
                </div>
              ) : (
                <div className="pile-serree">
                  <button
                    type="button"
                    className="bouton large"
                    onClick={() => genererLien(choisi.compteId)}
                    disabled={enCours || choisi.desactive}
                    aria-busy={enCours}
                  >
                    Créer un lien de récupération
                  </button>
                  <p className="petit doux">Pour un mot de passe oublié.</p>
                </div>
              )}
              {(choisi.compteId !== moiId && !choisi.adminSite) || (adminSite && choisi.role !== "proprietaire") ? (
                <ul className="lignes">
                  {adminSite && choisi.compteId !== moiId && !choisi.adminSite && choisi.role !== "proprietaire" && (
                    <li>
                      <button
                        type="button"
                        className="ligne"
                        onClick={() => agir(() => changerRole(choisi.compteId, choisi.role === "organisateur" ? "membre" : "organisateur"))}
                        disabled={enCours}
                      >
                        <span>
                          <b>{choisi.role === "organisateur" ? "Retirer organisateur" : "Nommer organisateur"}</b>
                        </span>
                      </button>
                    </li>
                  )}
                  {choisi.compteId !== moiId && !choisi.adminSite && (
                    <li>
                      <button
                        type="button"
                        className="ligne"
                        onClick={() => agir(() => (choisi.desactive ? reactiverCompte(choisi.compteId) : desactiverCompte(choisi.compteId)))}
                        disabled={enCours}
                      >
                        <span>
                          <b>{choisi.desactive ? "Réactiver le compte" : "Désactiver le compte"}</b>
                        </span>
                      </button>
                    </li>
                  )}
                </ul>
              ) : null}
              {adminSite && (
                <section className="pile-serree" aria-labelledby="titre-figurine">
                  <h3 id="titre-figurine" className="fort">
                    Figurine
                  </h3>
                  <ul className="figurines">
                    {[...FIGURINES, FIGURINE_BASE].map((f) => (
                      <li key={f}>
                        <button
                          type="button"
                          className="figurine"
                          aria-pressed={choisi.figurine === f}
                          onClick={() => agir(() => attribuerFigurine(choisi.compteId, f))}
                          disabled={enCours}
                        >
                          <Avatar membre={{ figurine: f }} taille="xl" />
                          <span className="truncate">{f === FIGURINE_BASE ? "Base" : (noms[f] ?? f)}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              <MessageErreur texte={erreur} />
            </div>
          </>
        )}
      </dialog>
    </section>
  );
}
