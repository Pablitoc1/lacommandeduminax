# Assemble les deux pistes. python3 construire.py
from pathlib import Path
import sys
sys.path.insert(0,'../comptoir')
I={'coche':'M5 12.5 10 17.5 19 7','plus':'M12 5v14M5 12h14','fermer':'M6 6l12 12M18 6 6 18','recherche':'M10.5 4.5a6 6 0 1 0 .01 0ZM15 15l5 5'}
def ic(n):return f'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="{I[n]}"/></svg>'
C='../comptoir/images/exemple-';A='images/exemple-'
O=[('Arirang','BTS',C+'5.svg'),('Grand garçon','PLK',C+'1.svg'),('Le Nord se souvient','Gims',C+'2.webp'),('Pyramide 2','Werenoi',C+'6.svg'),('M.I.L.S 4','Ninho',C+'3.svg'),('Mega BBL','Theodora',A+'7.svg'),('Numéro d’écrou','La Rvfleuze',A+'4.svg'),('Huitième album','Exemple',A+'8.svg')]
def im(o,c=''):return f'<img class="{c}" src="{o[2]}" alt="">'
def haut(n):return f'<div class="tete-question"><button class="rond" aria-label="Quitter">{ic("fermer")}</button><div class="avance"><progress value="{n}" max="6" aria-label="Avancement"></progress><span>{n} / 6</span></div></div>'
def scene(p,covers=''):
    if p==1:return f'<div class="service"><img class="assiette" src="images/assiette.webp" alt=""><div class="pochettes">{covers}</div><img class="cloche" src="images/cloche.webp" alt=""></div>'
    return '<div class="pousse" data-etape="{}">'+''.join(f'<img src="images/plante-{i}.webp" alt="">' for i in (1,2,3,4))+'</div>'
def proposer(p):
    ch=im(O[1])+im(O[0])
    s=scene(1,ch) if p==1 else f'<div class="jardin">{scene(2).format(2)}<div class="choisies">{ch}<span class="place">{ic("plus")}</span></div></div>'
    li=''.join(f'<li><button class="ligne" data-ajoute><img src="{o[2]}" alt=""><span><b>{o[0]}</b><span class="doux">{o[1]}</span></span>{ic("plus")}</button></li>' for o in O[2:4])
    return f'{haut(3)}<h2 class="titre">Album de l’année</h2>{s}<div class="saisie">{ic("recherche")}<input aria-label="Chercher un album" placeholder="Chercher un album"></div><ul class="lignes">{li}</ul><button class="bouton large" data-valide>Continuer</button>'
def voter(p):
    r={2:1,4:2,0:3}
    li=''.join(f'<li><button class="ligne nomme" data-rang="{r.get(i,"")}" aria-pressed="{"true" if i in r else "false"}"><img src="{o[2]}" alt=""><span><b>{o[0]}</b><span class="doux">{o[1]}</span></span><i class="rang">{r.get(i,"")}</i></button></li>' for i,o in enumerate(O))
    s='<div class="service petit-service"><img class="assiette" src="images/assiette.webp" alt=""><img class="cloche" src="images/cloche.webp" alt=""></div>' if p==1 else scene(2).format(3)
    return f'{haut(3)}<div class="avec-objet"><div><h2 class="titre">Ton podium</h2><p class="doux sous">Album de l’année</p></div>{s}</div><ul class="lignes serrees">{li}</ul><button class="bouton large" data-valide>Voter</button>'
def ceremonie(p):
    nom=''.join(f'<li>{im(o)}<b>{o[0]}</b><span>{o[1]}</span></li>' for o in O)
    if p==1:dec='<div class="service grand"><img class="assiette" src="images/assiette.webp" alt=""><div class="pochettes"></div><img class="cloche" src="images/cloche.webp" alt=""></div>'
    else:
        F=[(-9,62,-38,0,62),(-4,8,-118,1,50),(10,88,12,0,58),(14,-6,-160,0,56),(27,42,-72,1,56),(30,96,18,1,54),(38,10,-150,1,50),(41,66,-30,0,60)]
        dec='<div class="pochettes"></div><div class="rideau">'+''.join(f'<img class="{c}" style="--x:{x if c=="g" else 100-x}%;--y:{y}%;--a:{a if c=="g" else -a}deg;--t:{t}cqw;--d:{i*35}ms" src="images/feuille-{k}.webp" alt="">' for c in 'gd' for i,(x,y,a,k,t) in enumerate(F))+'</div>'
    return f'<div class="scene" data-temps="0" tabindex="0" role="button" aria-label="Avancer la cérémonie"><div class="nommes"><h2>Album de l’année</h2><ul>{nom}</ul></div><div class="annonce">{dec}<div class="texte" aria-live="polite"><span class="place-n"></span><b></b><span class="qui-n"></span></div></div></div>'
NOMS={1:'La cloche',2:'La jungle pousse'}
for p in (1,2):
    Path(f'piste-{p}.html').write_text(f'''<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>The Jungles, piste {p} · {NOMS[p]}</title><link rel="stylesheet" href="../comptoir/tokens.css"><link rel="stylesheet" href="../comptoir/composants.css"><link rel="stylesheet" href="awards.css"></head><body class="piste-{p}"><h1 class="cache">{NOMS[p]}</h1><main><section class="tel"><h2 class="cache">Proposer</h2>{proposer(p)}</section><section class="tel">{voter(p)}</section><section class="grand-ecran">{ceremonie(p)}</section></main><script src="awards.js"></script></body></html>''')
