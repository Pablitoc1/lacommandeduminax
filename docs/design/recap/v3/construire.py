"""Construit maquette.html (autonome) depuis maquette.src.html : polices, figurines et archive 2025 du site en ligne."""
import base64, json, pathlib

ici = pathlib.Path(__file__).resolve().parent
racine = ici.parents[3]


def uri(chemin, type_):
    return f"data:{type_};base64," + base64.b64encode((racine / chemin).read_bytes()).decode()


rempl = {
    "geologica400": uri("public/polices/geologica-400.woff2", "font/woff2"),
    "geologica600": uri("public/polices/geologica-600.woff2", "font/woff2"),
    "bungee": uri("public/polices/bungee.woff2", "font/woff2"),
    "cloche": uri("public/awards/cloche-480.webp", "image/webp"),
    "p_gorille": uri("public/bande/portraits/gorille-256.webp", "image/webp"),
    "p_chat": uri("public/bande/portraits/chat-256.webp", "image/webp"),
}
tetes = {t: uri(f"public/bande/tetes/{t}.webp", "image/webp") for t in ["nain", "gorille", "gobelin", "parrain", "chat", "randonneur", "coureur", "ours", "durag"]}
rempl["tetes"] = json.dumps(list(tetes.values()))
archive = json.loads((racine / "db/editions/2025-the-jungles.json").read_text())
rempl["archive2025"] = json.dumps({"themes": archive["themes"], "resultats": archive["resultats"]}, ensure_ascii=False)

html = (ici / "maquette.src.html").read_text()
for k, v in rempl.items():
    html = html.replace("{{" + k + "}}", v)
assert "{{" not in html, "remplacement oublié"
(ici / "maquette.html").write_text(html)
print(len(html))
