# Kit · équipe d'agents pour le site entre amis

Ce dossier contient tout ce qu'il faut pour qu'une **équipe d'agents Claude** construise ton site : recherche, design, architecture, développement, tests, sécurité et mise en ligne. L'équipe travaille **dans le cloud** et continue d'avancer **quand ton Mac est éteint**. Toi, tu es le Product Owner : tu choisis l'hébergement et tu approuves chaque mise en production.

---

## 1. Les trois principes du kit

1. **Indépendance** : pas de Vercel, Supabase ou autre plateforme tout-en-un. Notre code, notre base PostgreSQL, nos comptes utilisateurs et nos fichiers tournent sur **un serveur que tu loues** (ou plus tard sur ton serveur maison), dans des conteneurs Docker qu'on peut déménager facilement. Les seules dépendances sont l'hébergeur, le nom de domaine et GitHub, listées dans `docs/dependances.md`.
2. **Hébergement choisi projet par projet** : l'équipe compare 2 à 4 options dans `docs/hebergement.md` (prix, puissance, pays, facilité à partir) et recommande. **C'est toi qui choisis**, crées le compte et paies.
3. **Une équipe qui ne dépend pas de ton Mac** : elle tourne dans un **Projet Claude Code**, sur les serveurs d'Anthropic. Tu la pilotes depuis le site claude.ai/code, l'app de bureau ou ton téléphone.

---

## 2. Ce que contient le kit

| Fichier | À quoi il sert |
|---|---|
| `AGENTS.md` et `CLAUDE.md` | `AGENTS.md` : le règlement de l'équipe (produit, indépendance, stack, environnements, propriété des fichiers, interdits). `CLAUDE.md` l'importe et ajoute ce qui ne concerne que Claude et ses agents. |
| `.claude/agents/*.md` | Une **fiche de poste** par agent (9 rôles, dont la R&D qui propose des idées). |
| `docs/instructions-projet.md` | Le texte à coller dans les instructions de ton Projet Claude Code : il fait de Claude le chef de projet. |
| `docs/briefs/awards-2026.md` | Le brief des Awards 2026. |
| `docs/briefs/_modele.md` | Un modèle pour tes prochaines idées. |
| `AGENTS.md`, `docs/etat.md`, `docs/decisions/`, `docs/taches/`, `docs/journal/`, `docs/dependances.md` | La mémoire commune de l'équipe (voir `AGENTS.md`). `docs/decisions.md` et `docs/journal.md` sont figés. |
| `.claude/skills/` et `.claude/settings.json` | Pour faire tourner l'équipe dans un terminal (voir section 7, option B). |

---

## 3. Comment ça marche (en simple)

```
          TOI (téléphone, web ou app de bureau)
                │  briefs, réponses, approbation de la prod
                ▼
   ┌──────── PROJET CLAUDE CODE (cloud) ────────┐
   │  Conversation principale = chef de projet  │
   │      │ lance des « threads » en parallèle   │
   │      ▼                                      │
   │  chercheur · r&d · designer · architecte    │
   │  devs · testeur · sécurité · mise-en-ligne  │
   └──────────────┬─────────────────────────────┘
                  │ code, pull requests
                  ▼
               GITHUB ── vérifications automatiques
                  │
      fusion dans main ──► PRÉPRODUCTION (automatique)
                  │
      toi, depuis ton Mac ──► PRODUCTION
```

- Un **Projet** est une conversation qui dure. Claude y joue le chef de projet : il découpe le travail et lance des **threads**, c'est-à-dire des sessions d'agents indépendantes, **en parallèle**, dans le cloud. Chaque thread joue un rôle d'après sa fiche dans `.claude/agents/`.
- Chaque thread travaille sur sa propre branche du code et ouvre une **pull request** (une proposition de changement).
- Quand les vérifications automatiques passent, le changement va en **préproduction** : une copie du site en ligne où se font les vrais tests.
- **La production ne part que quand tu la lances toi-même depuis ton Mac**, avec une clé qui n'existe que là (décision du 16/12/2026 : le dépôt est privé, et GitHub n'y permet pas d'approbation obligatoire sans l'offre Enterprise).

---

## 4. Mise en place (une seule fois, environ 30 minutes)

**a. GitHub**
1. Crée un compte sur github.com si tu n'en as pas.
2. Crée un **dépôt privé**, par exemple `site-amis`.
3. Mets-y le contenu du kit, **dossier caché `.claude` compris**. Le plus simple est depuis ton Mac, une seule fois :
   ```bash
   cd ~/Projets/site-amis        # le dossier où tu as décompressé le kit
   git init && git add . && git commit -m "Kit équipe d'agents"
   gh repo create site-amis --private --source=. --push
   ```
   (`gh` s'installe avec `brew install gh`, puis `gh auth login`.)

**b. Le Projet Claude Code**
1. Va sur **claude.ai/code** et cherche **Projects** dans la barre latérale (ou dans le menu **More**). C'est une **bêta** : sur les abonnements Pro et Max, elle est déployée progressivement, et s'il n'apparaît pas, il y a une liste d'attente.
2. **New project** : nomme-le, et ajoute ton dépôt `site-amis` dans **Context**. Si on te le demande, connecte GitHub et installe l'application Claude sur ce dépôt.
3. Dans **Project settings → Instructions**, colle le contenu de `docs/instructions-projet.md`.

**c. Lancer**
Écris dans la conversation du Projet :
> Lance la fonctionnalité `docs/briefs/awards-2026.md`. Commence par la découverte (chercheur, designer, architecte en parallèle) et la comparaison d'hébergement.

Tu peux fermer ton Mac : les threads continuent.

---

## 5. Pendant que l'équipe travaille

- Le volet **Overview** montre chaque thread : *en cours*, *t'attend*, *prêt à relire*, *terminé*.
- Pour parler à un agent précis, ouvre son thread et écris dedans.
- Sur ton téléphone, l'app Claude te permet de suivre et de répondre.
- **Quand l'équipe a besoin de toi** :
  - choisir l'hébergeur et payer ;
  - créer tes comptes et saisir tes secrets dans GitHub (l'agent mise-en-ligne te guide pas à pas, et ne voit jamais tes secrets) ;
  - trancher une décision produit importante ;
  - **lancer la production** depuis ton Mac, avec la commande du guide de mise en ligne.

---

## 6. Des agents qui bossent même sans toi : les tâches programmées

En plus du Projet, tu peux créer des **tâches programmées dans le cloud**. Elles se lancent seules, à heure fixe ou à chaque événement GitHub (une nouvelle pull request, par exemple). Tu les crées sur **claude.ai/code/routines**, ou dans un Projet en demandant « mets ça en tâche programmée ».

Idées pour ton site, une fois en ligne :
- **Chaque nuit** : le testeur rejoue tous les tests sur la préproduction et ouvre une PR s'il trouve un bug.
- **Chaque semaine** : audit de sécurité et mise à jour des bibliothèques, en pull request.
- **À chaque nouvelle pull request** : relecture automatique selon les règles de `CLAUDE.md`.

Ces tâches sont en aperçu (research preview), et chaque exécution compte dans ton abonnement.

---

## 7. Deux façons de faire tourner l'équipe

| | **A. Projet Claude Code** (recommandé) | **B. Ton propre serveur toujours allumé** |
|---|---|---|
| Où tournent les agents | Sur les serveurs d'Anthropic | Sur un VPS loué, ou plus tard ton serveur maison, avec Claude Code lancé en continu (dans `tmux`) |
| Ton Mac doit être allumé ? | Non | Non |
| Mise en place | Facile | Il faut installer et entretenir le serveur |
| Parallélisme | Threads du Projet | « Équipes d'agents » de Claude Code (expérimental), via `/lancer-equipe` |
| Pilotage depuis le téléphone | Oui (app Claude) | Oui, avec Remote Control ou SSH |
| Indépendance | Les agents dépendent d'Anthropic, mais ton site, non | Maximale |

Dans les deux cas, ton **site** reste indépendant : seuls les **agents** (le chantier) sont chez Anthropic. L'option B prend tout son sens quand ton serveur maison sera prêt.

---

## 8. À savoir

- **« Permanent » ne veut pas dire « tourne en boucle »** : le Projet garde la mémoire et le contexte en continu, et les agents travaillent dès qu'il y a une tâche. Entre deux fonctionnalités, ce sont les tâches programmées qui prennent le relais.
- **Consommation** : un Projet avec plusieurs threads consomme ton abonnement plus vite qu'une session seule. Si tu atteins les limites, demande au chef de lancer moins de threads à la fois.
- **Ce que les threads cloud chargent** : `CLAUDE.md`, les fiches de `.claude/agents/` et les skills du dépôt, mais **pas** `.claude/settings.json`. C'est pour ça que la protection de la production ne repose pas sur un réglage d'agent : la clé de production n'existe que sur le Mac du PO.
- **Au début, regarde de près** les premiers threads, puis donne plus de champ à l'équipe.

Documentation officielle :
- Projets : https://code.claude.com/docs/en/claude-projects
- Tâches programmées : https://code.claude.com/docs/en/routines
- Travail en parallèle : https://code.claude.com/docs/en/agents
