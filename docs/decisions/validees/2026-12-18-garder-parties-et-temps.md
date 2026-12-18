# Garder toutes les parties et le temps passé

- Date : 18/12/2026
- Décidé par : le PO
- Ses mots : « on garde toutes les parties jouées et temps passé sur le site en base de notre coté ? je pense qu'on pourra réutiliser ça dans le futur », puis « go, on est d'accord que ça n'a pas d'impact sur les performances ? »
- Décision : chaque partie finie est gardée dans notre base (jeu, date, durée, réglages, joueurs avec ou sans compte, scores, rangs, gagnants), ainsi que le temps passé sur le site par compte, par jour et par partie du site. Tout reste sur notre serveur, sans outil de mesure externe. Rien n'est montré pour l'instant : ça servira plus tard (XP, missions, récaps).
- Condition du PO : aucun impact sur les performances. Une seule écriture par partie finie, jamais pendant le jeu ; le temps passé est envoyé une fois par minute par une page visible, additionné en mémoire et écrit d'un coup chaque minute. Mesures dans `docs/taches/T-activite.md`.
- Jamais de réponse secrète dans ce résumé ; les visiteurs sans compte ne sont pas suivis dans le temps passé.
