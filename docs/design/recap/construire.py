"""Construit maquette.html (autonome) depuis maquette.src.html : images et polices du site en data: URI."""
import base64, pathlib
ici = pathlib.Path(__file__).resolve().parent
racine = ici.parents[2]
def uri(chemin, type_):
    return f"data:{type_};base64," + base64.b64encode((racine / chemin).read_bytes()).decode()
rempl = {
    "geologica400": uri("public/polices/geologica-400.woff2", "font/woff2"),
    "geologica600": uri("public/polices/geologica-600.woff2", "font/woff2"),
    "cloche": uri("public/awards/cloche-480.webp", "image/webp"),
    "assiette": uri("public/awards/assiette-480.webp", "image/webp"),
    "tete_nain": uri("public/bande/tetes/nain.webp", "image/webp"),
    "tete_gorille": uri("public/bande/tetes/gorille.webp", "image/webp"),
}
html = (ici / "maquette.src.html").read_text()
for k, v in rempl.items():
    html = html.replace("{{" + k + "}}", v)
(ici / "maquette.html").write_text(html)
print(len(html))
