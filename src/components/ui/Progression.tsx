/** Avancement : la barre du comptoir et le compte. */
export function Progression({ faites, total, libelle }: { faites: number; total: number; libelle: string }) {
  return (
    <div className="avance">
      <progress value={faites} max={Math.max(total, 1)} aria-label={libelle} />
      <span>
        {faites} / {total}
      </span>
    </div>
  );
}
