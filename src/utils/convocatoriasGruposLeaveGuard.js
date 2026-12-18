/** @type {null | ((proceed: () => void) => boolean)} */
let leaveHandler = null;

export function registerConvocatoriasGruposLeaveGuard(handler) {
  leaveHandler = handler;
  return () => {
    if (leaveHandler === handler) leaveHandler = null;
  };
}

/**
 * @param {() => void} proceed
 * @returns {boolean} true si se puede salir ya
 */
export function requestConvocatoriasGruposLeave(proceed) {
  if (!leaveHandler) return true;
  return leaveHandler(proceed) !== false;
}
