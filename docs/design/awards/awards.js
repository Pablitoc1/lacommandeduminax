// Démonstration : toucher une ligne, valider, et avancer la cérémonie (clic, espace ou flèche).
const O = [...document.querySelectorAll(".nommes li")].map((l) => [l.querySelector("b").textContent, l.querySelector("span").textContent, l.querySelector("img").src]);
const PODIUM = [["Troisième", 0], ["Deuxième", 4], ["Premier", 2]];
const attendre = (ms) => new Promise((r) => setTimeout(r, ms));
const pochette = (i) => Object.assign(new Image(), { src: O[i][2], alt: "" });

for (const tel of document.querySelectorAll(".tel")) {
  const service = tel.querySelector(".service"), pousse = tel.querySelector(".pousse");
  for (const b of tel.querySelectorAll("[data-ajoute]"))
    b.onclick = () => {
      const img = b.querySelector("img").cloneNode();
      const place = tel.querySelector(".place");
      if (place) place.replaceWith(img);
      else if (tel.querySelectorAll(".pochettes img").length < 3) tel.querySelector(".pochettes").append(img);
      else return;
      b.closest("li").remove();
    };
  for (const b of tel.querySelectorAll(".nomme"))
    b.onclick = () => {
      const tous = [...tel.querySelectorAll(".nomme")], r = +b.dataset.rang, n = tous.filter((x) => x.dataset.rang).length;
      if (r) tous.forEach((x) => (x.dataset.rang = x === b ? "" : +x.dataset.rang > r ? x.dataset.rang - 1 : x.dataset.rang));
      else if (n < 3) b.dataset.rang = n + 1;
      tous.forEach((x) => { x.querySelector(".rang").textContent = x.dataset.rang; x.ariaPressed = String(Boolean(x.dataset.rang)); });
    };
  tel.querySelector("[data-valide]").onclick = () => {
    service?.classList.toggle("ferme");
    if (pousse) pousse.dataset.etape = (pousse.dataset.etape % 4) + 1;
  };
}

const scene = document.querySelector(".scene"), objet = scene.querySelector(".grand, .rideau"), [place, titre, qui] = scene.querySelector(".texte").children;
let occupe = false;
async function avancer() {
  if (occupe) return;
  occupe = true;
  const t = (+scene.dataset.temps + 1) % 7;
  // Temps impairs : on cache. Temps pairs : on découvre.
  if (t % 2) {
    objet.classList.add("ferme");
    scene.classList.add("attend");
    if (t === 1) { scene.dataset.temps = 1; scene.querySelector(".texte .place-n").textContent = PODIUM[0][0]; scene.querySelector(".pochettes").replaceChildren(); }
    await attendre(620);
    const [p, i] = PODIUM[(t - 1) / 2];
    scene.classList.add("cache-nom");
    place.textContent = p; titre.textContent = O[i][0]; qui.textContent = O[i][1];
    scene.querySelector(".pochettes, .annonce .pochettes").replaceChildren(pochette(i));
  } else {
    scene.classList.remove("cache-nom");
    objet.classList.remove("ferme");
    scene.classList.remove("attend");
  }
  scene.dataset.temps = t;
  await attendre(500);
  occupe = false;
}
scene.onclick = avancer;
scene.onkeydown = (e) => { if ([" ", "Enter", "ArrowRight"].includes(e.key)) { e.preventDefault(); avancer(); } };
