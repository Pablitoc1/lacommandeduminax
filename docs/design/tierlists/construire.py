# Assemble la maquette en un seul fichier autonome : python3 construire.py
# Le style du comptoir, ses polices et les têtes de la bande sont recopiés dedans.
import base64, json, re
from pathlib import Path

ICI = Path(__file__).parent
C = ICI.parent / "comptoir"

def donnee(chemin, type_):
    return f"data:{type_};base64," + base64.b64encode(chemin.read_bytes()).decode()

tokens = (C / "tokens.css").read_text()
tokens = re.sub(r"url\(polices/(geologica-\d+\.woff2)\)", lambda m: f"url({donnee(C / 'polices' / m.group(1), 'font/woff2')})", tokens)
css = tokens + "\n" + (C / "composants.css").read_text()

tetes = {p.stem.removeprefix("tete-"): donnee(p, "image/webp") for p in sorted((C / "images").glob("tete-*.webp"))}
cloche = donnee(ICI.parents[2] / "public" / "awards" / "cloche-480.webp", "image/webp")

page = (ICI / "maquettes.src.html").read_text()
page = page.replace("/*COMPTOIR*/", css).replace("/*TETES*/{}", json.dumps(tetes)).replace("/*CLOCHE*/", cloche)
(ICI / "maquettes.html").write_text(page)
print("maquettes.html :", len(page) // 1024, "Ko")
