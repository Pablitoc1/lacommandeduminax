# 17/12 16h30 · Claude (dev-front) · Accueil : retours du PO

**Fait**
- Figurine « énorme et coupée » au retour sur l'accueil : c'était la photo de secours (un buste de 176 px), affichée quand la 3D échouait. La scène 3D est maintenant gardée pour toute la vie de la toile (plus de fermeture au départ), une 3D reprise par le navigateur (`webglcontextlost`, fréquent sur Safari) ou un raté passager relance une toile neuve (deux fois au plus), et la photo de secours, réservée aux appareils sans WebGL2, est un médaillon en bas, jamais un gros plan. Tests : retour sur l'accueil et perte de la 3D simulée.
- Numéro d'édition en traits après le titre (`NomEdition`, `src/components/accueil/NomEdition.tsx`), utilisé par l'affiche, la liste des éditions et la page des gagnants.
- Bulles : juste au-dessus de la tête, pointe au milieu de la figurine (unités de conteneur `cqi` sur `.perso`).
- « Palmarès » remplacé par « les gagnants » dans les textes vus par les amis et l'admin.

**Pour reprendre** : `LogoBande` ferme encore sa scène au démontage ; il est dans l'en-tête (jamais caché par Next), donc pas concerné.
