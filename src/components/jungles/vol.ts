/**
 * Le vol d'une affiche jusqu'à l'assiette (maquette v5, 17/12) : au toucher, une copie de l'image
 * part de la tuile et se pose sur la première place libre. Décor seulement, coupé en mouvements réduits.
 */
export function volerVersAssiette(depart: Element | null) {
  if (!depart || typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const places = [...document.querySelectorAll<HTMLElement>(".ta-commande .plateau .place")];
  const cible = places.find((p) => p.classList.contains("vide")) ?? places.at(-1);
  if (!cible) return;
  const a = depart.getBoundingClientRect();
  const b = cible.getBoundingClientRect();
  if (!a.width || !b.width) return;
  const copie = depart.cloneNode(true) as HTMLElement;
  copie.querySelectorAll(".tuile-coche,.tuile-nb").forEach((e) => e.remove());
  copie.classList.add("vol-affiche");
  Object.assign(copie.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px` });
  document.body.appendChild(copie);
  const dx = b.left - a.left;
  const dy = b.top - a.top;
  const sx = b.width / a.width;
  const sy = b.height / a.height;
  const arc = Math.min(-50, -Math.abs(dy) * 0.25);
  copie
    .animate(
      [
        { transform: "none" },
        { transform: `translate(${dx / 2}px, ${dy / 2 + arc}px) scale(${(1 + sx) / 2}, ${(1 + sy) / 2}) rotate(-6deg)`, offset: 0.5 },
        { transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` },
      ],
      { duration: 460, easing: "cubic-bezier(.4,0,.2,1)" },
    )
    .finished.catch(() => {})
    .finally(() => copie.remove());
}
