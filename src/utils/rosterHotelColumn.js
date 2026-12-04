import { formatTramoTitle, isLocalForTramoIndex } from "./giraTramos";
import { bookingBelongsToSegment } from "./roomingInitialOrder";
import { integranteKey } from "./integranteIds";

export const ROSTER_HOTEL_LOCAL = "Local";
export const ROSTER_HOTEL_NO_ALOJADO = "No alojado";
export const ROSTER_HOTEL_SIN_ASIGNAR = "Sin asignar";

/**
 * Mapa integrante → hotel por id de booking, a partir de habitaciones.
 * @returns {Map<string, Map<string, string>>} personKey → (bookingId → hotelNombre)
 */
export function buildPersonHotelByBooking(rooms = [], bookings = []) {
  const bookingHotel = new Map();
  (bookings || []).forEach((b) => {
    if (b?.id == null) return;
    bookingHotel.set(
      String(b.id),
      b.hoteles?.nombre || b.hotel_nombre || "Hotel",
    );
  });

  /** @type {Map<string, Map<string, string>>} */
  const byPerson = new Map();

  (rooms || []).forEach((room) => {
    const bookingId = room?.id_hospedaje;
    if (bookingId == null) return;
    const hotelName =
      bookingHotel.get(String(bookingId)) ||
      room.programas_hospedajes?.hoteles?.nombre ||
      "Hotel";

    const ids = new Set();
    (room.id_integrantes_asignados || []).forEach((id) => {
      if (id != null) ids.add(String(id));
    });
    // También cubrir cunas / config sin duplicar lógica de roomIncludesPerson
    const cfg = Array.isArray(room.asignaciones_config)
      ? room.asignaciones_config
      : [];
    cfg.forEach((c) => {
      if (c?.id != null) ids.add(String(c.id));
    });

    ids.forEach((personKey) => {
      if (!byPerson.has(personKey)) byPerson.set(personKey, new Map());
      byPerson.get(personKey).set(String(bookingId), hotelName);
    });
  });

  return byPerson;
}

/**
 * Resuelve la etiqueta de hotel de un integrante en un tramo.
 * Prioridad: habitación asignada → No alojado → Local → Sin asignar.
 */
export function resolveRosterHotelLabelForTramo({
  person,
  tramoIndice,
  segmentRow,
  segments = [],
  segmentRows = [],
  bookings = [],
  personHotelsByBooking,
  excludedIds,
  defaultSegmentId = null,
}) {
  if (!person || person.estado_gira === "ausente") return "—";

  const personKey = integranteKey(person.id);
  const excluded =
    excludedIds instanceof Set
      ? excludedIds.has(person.id) ||
        excludedIds.has(Number(person.id)) ||
        excludedIds.has(String(person.id))
      : false;

  const hotelsMap = personHotelsByBooking?.get(personKey);
  let hotelName = null;
  const singleTramo = !segmentRows || segmentRows.length <= 1;

  if (hotelsMap?.size) {
    if (segmentRow) {
      for (const booking of bookings || []) {
        if (
          !bookingBelongsToSegment(
            booking,
            segmentRow,
            segmentRows,
            defaultSegmentId,
          )
        ) {
          continue;
        }
        const name = hotelsMap.get(String(booking.id));
        if (name) {
          hotelName = name;
          break;
        }
      }
    }
    if (!hotelName && singleTramo) {
      hotelName = [...hotelsMap.values()][0];
    }
  }

  if (hotelName) return hotelName;
  if (excluded) return ROSTER_HOTEL_NO_ALOJADO;

  const isLocal =
    segmentRows?.length > 0
      ? isLocalForTramoIndex(person, segments, tramoIndice, segmentRows)
      : Boolean(person.is_local);
  if (isLocal) return ROSTER_HOTEL_LOCAL;

  return ROSTER_HOTEL_SIN_ASIGNAR;
}

/**
 * Líneas de hotel por integrante para la columna / export.
 * Varios tramos → una línea por tramo con prefijo corto "T1:" / "T2:".
 * Un solo tramo → solo el valor.
 *
 * @returns {Map<string, { lines: string[], text: string }>}
 */
export function buildRosterHotelColumnMap({
  people = [],
  bookings = [],
  rooms = [],
  excludedIds = new Set(),
  segments = [],
  segmentRows = [],
} = {}) {
  const personHotelsByBooking = buildPersonHotelByBooking(rooms, bookings);
  const rows =
    segmentRows?.length > 0
      ? [...segmentRows].sort((a, b) => (a.indice ?? 0) - (b.indice ?? 0))
      : [{ id: null, indice: 0, fecha_desde: null, fecha_hasta: null }];
  const multi = rows.length > 1;
  const defaultSegmentId = rows[0]?.id ?? null;
  const excludedSet =
    excludedIds instanceof Set ? excludedIds : new Set(excludedIds || []);

  /** @type {Map<string, { lines: string[], text: string }>} */
  const out = new Map();

  (people || []).forEach((person) => {
    if (person?.id == null) return;
    const lines = rows.map((segRow) => {
      const value = resolveRosterHotelLabelForTramo({
        person,
        tramoIndice: segRow.indice ?? 0,
        segmentRow: segRow.id != null ? segRow : null,
        segments,
        segmentRows: rows,
        bookings,
        personHotelsByBooking,
        excludedIds: excludedSet,
        defaultSegmentId,
      });
      if (!multi) return value;
      const n = Number(segRow.indice ?? 0) + 1;
      return `T${n}: ${value}`;
    });
    out.set(integranteKey(person.id), {
      lines,
      text: lines.join("\n"),
      title: multi
        ? rows
            .map((segRow, i) => {
              const full = formatTramoTitle(
                segRow.indice ?? i,
                segRow.fecha_desde,
                segRow.fecha_hasta,
              );
              return `${full}: ${lines[i]?.replace(/^T\d+:\s*/, "") || ""}`;
            })
            .join(" · ")
        : lines[0] || "",
    });
  });

  return out;
}

/** Fetch liviano para la columna Hoteles del roster. */
export async function fetchRosterHotelColumnData(supabase, giraId) {
  if (!supabase || giraId == null) {
    return {
      bookings: [],
      rooms: [],
      excludedIds: new Set(),
      segments: [],
      segmentRows: [],
    };
  }

  const { fetchGiraSegmentosBundle } = await import(
    "../services/giraSegmentosService"
  );

  const [bookingsRes, excludedRes, segmentBundle] = await Promise.all([
    supabase
      .from("programas_hospedajes")
      .select("id, id_segmento, hoteles(nombre)")
      .eq("id_programa", giraId),
    supabase
      .from("giras_hospedajes_excluidos")
      .select("id_integrante")
      .eq("id_programa", giraId),
    fetchGiraSegmentosBundle(supabase, giraId).catch(() => ({
      segments: [],
      segmentRows: [],
      cortesCount: 0,
    })),
  ]);

  const bookings = bookingsRes.data || [];
  const bookingIds = bookings.map((b) => b.id).filter((id) => id != null);
  let rooms = [];
  if (bookingIds.length) {
    const { data } = await supabase
      .from("hospedaje_habitaciones")
      .select("id, id_hospedaje, id_integrantes_asignados, asignaciones_config")
      .in("id_hospedaje", bookingIds);
    rooms = data || [];
  }

  const excludedIds = new Set();
  (excludedRes.data || []).forEach((row) => {
    if (row?.id_integrante != null) {
      excludedIds.add(row.id_integrante);
      excludedIds.add(String(row.id_integrante));
      excludedIds.add(Number(row.id_integrante));
    }
  });

  return {
    bookings,
    rooms,
    excludedIds,
    segments: segmentBundle?.segments || [],
    segmentRows: segmentBundle?.segmentRows || [],
  };
}
