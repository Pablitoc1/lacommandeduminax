/** La balance en petit (accueil, entrée) : le demi-cadran, une zone jaune et l'aiguille. Dessin seul, sans texte. */
export function MiniCadran({ className = "" }: { className?: string }) {
  return (
    <svg className={`bl-mini ${className}`} viewBox="0 0 120 72" aria-hidden="true">
      <path className="bl-pied" d="M46 64h28l8 8H38z" />
      <path className="bl-face" d="M8 64a52 52 0 0 1 104 0z" />
      <path className="bl-zone-2" d="M60 64 L84 19 A52 52 0 0 1 100 32 Z" />
      <path className="bl-zone-4" d="M60 64 L89 23 A52 52 0 0 1 94 27 Z" />
      <path className="bl-aiguille" d="M60 64 L34 30" />
      <circle className="bl-pivot" cx="60" cy="64" r="5" />
    </svg>
  );
}
