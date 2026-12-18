# Assemble la maquette du profil en un seul fichier autonome : python3 construire.py [dossier des corps]
# Le style du comptoir (src/styles), ses polices, le moteur 3D du site, les portraits, les figurines entières
# et leurs modèles 3D sont recopiés dedans.
# Le moteur : esbuild src/components/site/tetes3d.ts --bundle --format=iife --global-name=Moteur3D --minify > /tmp/moteur3d.js
# Les modèles des personnages entiers : public/bande/corps/ (le chat et le gobelin aujourd'hui) ; les autres se calculent
# avec docs/design/comptoir/figurines/cuire-corps.mjs <id…> et se donnent ici par le dossier en argument.
import base64, json, re, sys
from pathlib import Path

ICI = Path(__file__).parent
RACINE = ICI.parents[2]
STYLES = RACINE / "src" / "styles"
PUBLIC = RACINE / "public"
FIGURINES = ["base", "nain", "gobelin", "chat", "parrain", "randonneur", "coureur", "gorille", "ours", "durag"]

def donnee(chemin, type_):
    return f"data:{type_};base64," + base64.b64encode(chemin.read_bytes()).decode()

tokens = (STYLES / "tokens.css").read_text()
tokens = re.sub(r"url\(/polices/(geologica-\d+\.woff2)\)", lambda m: f"url({donnee(PUBLIC / 'polices' / m.group(1), 'font/woff2')})", tokens)
css = tokens + "\n" + (STYLES / "composants.css").read_text()
# Le site sert l'icône d'attente depuis /bande : inutile ici.
css = re.sub(r"url\(/bande/[^)]*\)", "none", css)

dossiers = [Path(a) for a in sys.argv[1:]] + [PUBLIC / "bande" / "corps"]
corps = {}
for f in FIGURINES:
    for d in dossiers:
        if (d / f"{f}.corps").exists():
            corps[f] = donnee(d / f"{f}.corps", "application/octet-stream")
            break

donnees = {
    "corps": corps,
    "portraits": {f: donnee(PUBLIC / "bande" / "portraits" / f"{f}-128.webp", "image/webp") for f in FIGURINES},
    "images": {f: donnee(RACINE / "docs" / "design" / "comptoir" / "images" / f"{f}.webp", "image/webp") for f in FIGURINES},
}

moteur = Path("/tmp/moteur3d.js").read_text() if Path("/tmp/moteur3d.js").exists() else ""
page = (ICI / "maquette.src.html").read_text()
page = (page.replace("/*COMPTOIR*/", css)
            .replace("/*BUNGEE*/", donnee(PUBLIC / "polices" / "bungee.woff2", "font/woff2"))
            .replace("/*DONNEES*/{}", json.dumps(donnees))
            .replace("/*MOTEUR*/", moteur))
(ICI / "maquette.html").write_text(page)
print("maquette.html :", len(page) // 1024, "Ko ;", "3D :", ", ".join(corps) or "aucune")
