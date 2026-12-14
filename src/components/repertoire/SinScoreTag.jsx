/**
 * Tag visible cuando la obra no tiene fila Score/Director en particellas.
 */
export default function SinScoreTag({ className = "", size = "sm" }) {
  const sizeCls =
    size === "xs"
      ? "text-[8px] px-1 py-0.5"
      : "text-[9px] px-1.5 py-0.5";
  return (
    <span
      className={`inline-flex items-center rounded border border-amber-300 bg-amber-50 font-bold uppercase tracking-wide text-amber-800 leading-none ${sizeCls} ${className}`}
      title="No hay particella Score/Director cargada"
    >
      Sin score
    </span>
  );
}
