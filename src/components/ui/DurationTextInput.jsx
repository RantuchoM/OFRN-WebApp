import React from "react";

/**
 * Duración como texto libre («5», «4:30»). El valor es el texto tal cual;
 * quien guarda lo pasa por `inputToSeconds` (entero solo = minutos) y lo
 * vuelve a mostrar con `formatSecondsToTime`.
 */
export default function DurationTextInput({ value, onChange, placeholder = "00:00", ...props }) {
  return (
    <input
      type="text"
      {...props}
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
    />
  );
}
