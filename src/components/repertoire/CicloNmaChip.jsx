import { IconMusicNote } from "../ui/Icons";
import { cicloNmaFuenteTexto } from "../../utils/cicloCamaraNma";

/**
 * Chip «Ciclo NMA» para obras del catálogo Nueva Música Argentina (Ciclo de Cámara II).
 * `entry` = { instituciones: string[] } (de useCicloNmaObraMap). Tooltip = texto de fuente.
 */
export default function CicloNmaChip({ entry, size = "sm", className = "" }) {
  if (!entry) return null;
  const textCls =
    size === "xs" ? "text-[8px] px-1 py-0.5 gap-0.5" : "text-[10px] px-1.5 py-0.5 gap-1";
  return (
    <span
      className={`inline-flex items-center rounded border border-teal-200 bg-teal-50 font-bold leading-none text-teal-800 ${textCls} ${className}`}
      title={cicloNmaFuenteTexto(entry.instituciones)}
    >
      <IconMusicNote size={size === "xs" ? 8 : 10} />
      Ciclo NMA
    </span>
  );
}
