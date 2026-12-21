import { useEffect, useState } from "react";
import {
  escucharConsumoUnidadVista,
  guardarConsumoUnidadVista,
  leerConsumoUnidadVista,
} from "../utils/combustibleRuta";

/** Unidad de vista del consumo: km/L (guardado) o L/100 km. Compartida en la sesión. */
export function useConsumoUnidadVista() {
  const [vista, setVista] = useState(() => leerConsumoUnidadVista());

  useEffect(() => escucharConsumoUnidadVista(setVista), []);

  const cambiar = (next) => {
    setVista(guardarConsumoUnidadVista(next));
  };

  return [vista, cambiar];
}
