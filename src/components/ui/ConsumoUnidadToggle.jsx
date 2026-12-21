import {
  CONSUMO_VISTA_100,
  CONSUMO_VISTA_KM,
} from "../../utils/combustibleRuta";

const OPCIONES = [
  { key: CONSUMO_VISTA_KM, label: "km/L o km/m³" },
  { key: CONSUMO_VISTA_100, label: "L/100 km o m³/100 km" },
];

export default function ConsumoUnidadToggle({ value, onChange, className = "" }) {
  return (
    <div
      className={`inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 ${className}`}
      role="group"
      aria-label="Unidad de consumo"
    >
      {OPCIONES.map(({ key, label }) => {
        const active = value === key;
        return (
          <button
            key={key}
            type="button"
            onClick={() => onChange(key)}
            className={`px-2 py-1 rounded-md text-[10px] sm:text-xs font-bold transition-all whitespace-nowrap ${
              active
                ? "bg-white shadow-sm text-slate-800"
                : "text-slate-400 hover:text-slate-600"
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
