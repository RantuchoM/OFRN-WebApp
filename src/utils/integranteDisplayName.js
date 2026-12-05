import { isCondicionEstable } from "./vacantesLogistics";

/**
 * Nombre para mostrar en la interfaz:
 * `nombre_preferencia` / `apellido_preferencia` si hay valor; si no, el legal.
 * Cada campo se resuelve por separado.
 * Documentación oficial (constancias PDF/mail, CNRT, viáticos exportados, etc.)
 * debe usar `legalNombre` / `legalApellido` — nunca `seatingNombre` / `seatingApellido`.
 */

export const SEATING_INTEGRANTES_EMBED =
  "nombre, apellido, nombre_preferencia, apellido_preferencia, es_simulacion, instrumentos(instrumento)";

export const SEATING_INTEGRANTES_EMBED_MIN =
  "nombre, apellido, nombre_preferencia, apellido_preferencia, es_simulacion";

function trimText(value) {
  return String(value ?? "").trim();
}

export function seatingNombre(person) {
  const pref = trimText(person?.nombre_preferencia);
  if (pref) return pref;
  if (person?.nombre_legal != null) return trimText(person.nombre_legal);
  return trimText(person?.nombre);
}

export function seatingApellido(person) {
  const pref = trimText(person?.apellido_preferencia);
  if (pref) return pref;
  if (person?.apellido_legal != null) return trimText(person.apellido_legal);
  return trimText(person?.apellido);
}

export function seatingApellidoNombre(person) {
  const apellido = seatingApellido(person);
  const nombre = seatingNombre(person);
  if (apellido && nombre) return `${apellido}, ${nombre}`;
  return apellido || nombre || "";
}

export function seatingApellidoInicial(person) {
  const apellido = seatingApellido(person);
  const nombre = seatingNombre(person);
  const inicial = nombre ? `${nombre.charAt(0)}.` : "";
  if (apellido && inicial) return `${apellido}, ${inicial}`;
  return apellido || inicial || "";
}

/**
 * Nacionalidad para cartel de director/solista de gira.
 * Vacío si es planta estable (`condicion === Estable`) o no hay dato en ficha.
 * Acepta fila de `giras_integrantes` (con `integrantes` anidado) o el integrante plano.
 */
export function giraGuestArtistNationality(personOrRow) {
  if (!personOrRow || isCondicionEstable(personOrRow)) return "";
  const nested = personOrRow.integrantes;
  if (nested && isCondicionEstable(nested)) return "";
  const nat = trimText(
    nested?.nacionalidad ?? personOrRow.nacionalidad ?? "",
  );
  return nat;
}

/** Agrega `(Nacionalidad)` al nombre si aplica (solo no estables). */
export function withGiraGuestNationality(name, personOrRow) {
  const label = trimText(name);
  const nat = giraGuestArtistNationality(personOrRow);
  if (!nat) return label;
  if (!label) return `(${nat})`;
  return `${label} (${nat})`;
}

export function legalNombre(person) {
  if (person?.nombre_legal != null) return trimText(person.nombre_legal);
  return trimText(person?.nombre);
}

export function legalApellido(person) {
  if (person?.apellido_legal != null) return trimText(person.apellido_legal);
  return trimText(person?.apellido);
}

export function legalApellidoNombre(person) {
  const apellido = legalApellido(person);
  const nombre = legalNombre(person);
  if (apellido && nombre) return `${apellido}, ${nombre}`;
  return apellido || nombre || "";
}

/**
 * Copia el integrante sobreescribiendo nombre/apellido con los de seating.
 * Conserva los legales en `nombre_legal` / `apellido_legal`.
 */
export function applySeatingDisplayNames(person) {
  if (!person || typeof person !== "object") return person;
  const nombre = seatingNombre(person);
  const apellido = seatingApellido(person);
  const nombreLegal = legalNombre(person);
  const apellidoLegal = legalApellido(person);
  return {
    ...person,
    nombre_legal: nombreLegal,
    apellido_legal: apellidoLegal,
    nombre,
    apellido,
    nombre_completo: [apellido, nombre].filter(Boolean).join(", "),
  };
}

export function mapRosterForSeating(roster) {
  return (roster || []).map(applySeatingDisplayNames);
}

export function applySeatingNamesOnItem(item) {
  if (!item || typeof item !== "object") return item;
  if (!item.integrantes) return item;
  return { ...item, integrantes: applySeatingDisplayNames(item.integrantes) };
}

export function mapSeatingItemsWithDisplayNames(items) {
  return (items || []).map(applySeatingNamesOnItem);
}

export function mapSeatingContainersWithDisplayNames(containers) {
  return (containers || []).map((container) => {
    if (!container || typeof container !== "object") return container;
    const next = { ...container };
    if (Array.isArray(container.items)) {
      next.items = mapSeatingItemsWithDisplayNames(container.items);
    }
    if (Array.isArray(container.validItems)) {
      next.validItems = mapSeatingItemsWithDisplayNames(container.validItems);
    }
    return next;
  });
}
