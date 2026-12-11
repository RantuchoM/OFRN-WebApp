/**
 * Resuelve compositor por apellido+nombre plegados.
 * Prefiere exacto; si no, un único canónico más largo (Pyotr → Pyotr Ilyich).
 * Con nombre dado NO cae al primer homónimo de apellido (evita Bach/Strauss cruzados).
 *
 * @param {Array<{id?:number,apellido?:string,nombre?:string,id_pais?:number|null}>} composers
 * @param {string} apellido
 * @param {string|null|undefined} nombre
 * @param {(s: string) => string} fold
 */
export function matchComposer(composers, apellido, nombre, fold) {
  const a = fold(apellido);
  if (!a) return null;
  const n = fold(nombre || "");
  const same = (composers || []).filter((c) => fold(c.apellido) === a);
  if (!same.length) return null;

  const pickBest = (list) =>
    [...list].sort((x, y) => {
      const xp = x.id_pais != null ? 1 : 0;
      const yp = y.id_pais != null ? 1 : 0;
      if (yp !== xp) return yp - xp;
      const xl = fold(x.nombre || "").length;
      const yl = fold(y.nombre || "").length;
      if (yl !== xl) return yl - xl;
      return (x.id || 0) - (y.id || 0);
    })[0] || null;

  if (!n) return pickBest(same);

  const exact = same.filter((c) => fold(c.nombre) === n);
  if (exact.length) return pickBest(exact);

  const longer = same.filter((c) => {
    const cn = fold(c.nombre || "");
    return cn.length > n.length && cn.startsWith(n + " ");
  });
  if (longer.length === 1) return longer[0];
  if (longer.length > 1) return pickBest(longer);

  const shorter = same.filter((c) => {
    const cn = fold(c.nombre || "");
    return cn && n.length > cn.length && n.startsWith(cn + " ");
  });
  if (shorter.length === 1) return shorter[0];

  return null;
}
