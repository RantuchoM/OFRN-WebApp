import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { format } from "date-fns";
import {
  IconAlertCircle,
  IconArrowRight,
  IconAtSign,
  IconBed,
  IconCalendar,
  IconCheckCircle,
  IconEye,
  IconEyeOff,
  IconLink,
  IconLoader,
  IconMessageCircle,
  IconMusic,
  IconSearch,
  IconX,
} from "../ui/Icons";
import { useAuth } from "../../context/AuthContext";
import { useConfirmDialog } from "../../hooks/useConfirmDialog";
import {
  buildCommentLecturaRows,
  buildEntityReadMap,
  buildTopicThreads,
  collectDescendantIds,
  COMMENT_AUTHOR_EMBED,
  commentLecturaTipos,
  commentNavigateTarget,
  countUnreadCommentThreads,
  extractMentionIds,
  getCommentEntityKey,
  getThreadLastReadAt,
  normalizeCommentEntityType,
  normalizeCommentId,
  parseHiloParam,
  sortInboxThreads,
  threadHasUnread,
  threadHasUnreadMention,
  threadIsMine,
  threadMatchesHilo,
  threadMatchesSearch,
  threadMentionsUser,
} from "../../utils/commentThreads";
import {
  CommentComposer,
  CommentDeadline,
  CommentMessageNode,
  ImageLightbox,
} from "./commentUi";
import CommentsManager from "./CommentsManager";

const ENTITY_LABELS = {
  GIRA: "Gira",
  EVENTO: "Evento",
  OBRA: "Obra",
  HABITACION: "Habitación",
};

const attachTreeChildren = (messages, rootId) => {
  const map = {};
  messages.forEach((msg) => {
    map[msg.id] = { ...msg, children: [] };
  });
  messages.forEach((msg) => {
    if (msg.parent_id && map[msg.parent_id]) {
      map[msg.parent_id].children.push(map[msg.id]);
    }
  });
  return map[rootId] || { ...messages[0], children: [] };
};

export default function GlobalCommentsViewer({
  supabase,
  giraId = null,
  onClose,
  onNavigate,
  onCountsChange,
  variant = "modal",
  initialHilo = null,
}) {
  const { user, isAdmin } = useAuth();
  const { confirm, dialog } = useConfirmDialog();
  const isPage = variant === "page";

  const [threads, setThreads] = useState([]);
  const [loading, setLoading] = useState(false);
  const [lastReadMap, setLastReadMap] = useState({});
  const [filterMentioned, setFilterMentioned] = useState(false);
  const [filterUnread, setFilterUnread] = useState(false);
  const [filterMine, setFilterMine] = useState(false);
  const [filterType, setFilterType] = useState("");
  const [filterGira, setFilterGira] = useState("");
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState("pending");
  const [usersList, setUsersList] = useState([]);
  const [previewImage, setPreviewImage] = useState(null);
  const [currentUserData, setCurrentUserData] = useState(null);
  const [editingDateId, setEditingDateId] = useState(null);
  const [replyingKey, setReplyingKey] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [replyDeadline, setReplyDeadline] = useState("");
  const [sending, setSending] = useState(false);
  const [expanded, setExpanded] = useState({});
  const [conversation, setConversation] = useState(null);
  const [counts, setCounts] = useState({ total: 0, mentioned: 0 });
  const threadRefs = useRef({});
  const hilo = parseHiloParam(initialHilo);

  useEffect(() => {
    fetchGlobalComments();
    fetchUsers();
  }, [giraId, viewMode]);

  useEffect(() => {
    if (!hilo) return;
    const match = threads.find((thread) => threadMatchesHilo(thread, hilo));
    if (!match) return;
    setExpanded((prev) => ({ ...prev, [match.key]: true }));
    const node = threadRefs.current[match.key];
    if (node) node.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [hilo, threads]);

  const fetchUsers = async () => {
    const { data } = await supabase
      .from("integrantes")
      .select("id, nombre, apellido, rol_sistema, avatar_url, avatar_color")
      .order("nombre");
    if (data) {
      setUsersList(data);
      const me = data.find((u) => String(u.id) === String(user.id));
      if (me) setCurrentUserData(me);
    }
  };

  const fetchGlobalComments = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from("sistema_comentarios")
        .select(`*, ${COMMENT_AUTHOR_EMBED}`)
        .order("created_at", { ascending: true });

      if (viewMode === "pending") {
        query = query.eq("resuelto", false).eq("deleted", false);
      } else {
        query = query.or("resuelto.eq.true,deleted.eq.true");
      }

      const { data: allComments, error: commentsError } = await query;
      if (commentsError) throw commentsError;
      let rawComments = (allComments || []).map((comment) => ({
        ...comment,
        entidad_tipo: normalizeCommentEntityType(comment.entidad_tipo),
      }));

      const { data: readings } = await supabase
        .from("comentarios_lecturas")
        .select("entidad_tipo, entidad_id, last_read_at")
        .eq("user_id", user.id);

      const readingsMap = buildEntityReadMap(readings);
      setLastReadMap(readingsMap);

      rawComments = await enrichComments(rawComments, giraId);

      const topicThreads = buildTopicThreads(rawComments).map((thread) => ({
        ...thread,
        contextData: thread.root,
      }));

      const sorted = sortInboxThreads(topicThreads, readingsMap, user.id);
      setThreads(sorted);

      if (viewMode === "pending") {
        const nextCounts = countUnreadCommentThreads(
          rawComments,
          readings,
          user.id,
        );
        setCounts(nextCounts);
        if (onCountsChange) onCountsChange(nextCounts);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const enrichComments = async (rawComments, scopedGiraId) => {
    const eventIds = [
      ...new Set(
        rawComments
          .filter((c) => c.entidad_tipo === "EVENTO")
          .map((c) => c.entidad_id),
      ),
    ];
    const workIds = [
      ...new Set(
        rawComments
          .filter((c) => c.entidad_tipo === "OBRA")
          .map((c) => c.entidad_id),
      ),
    ];
    const roomIds = [
      ...new Set(
        rawComments
          .filter((c) => c.entidad_tipo === "HABITACION")
          .map((c) => c.entidad_id),
      ),
    ];

    const contextMap = {};

    if (eventIds.length > 0) {
      const { data: evs } = await supabase
        .from("eventos")
        .select("id, descripcion, fecha, id_gira")
        .in("id", eventIds);
      evs?.forEach((e) => {
        contextMap[getCommentEntityKey("EVENTO", e.id)] = {
          contexto: `${e.descripcion} (${format(new Date(e.fecha), "dd/MM")})`,
          gira_id: e.id_gira,
        };
      });
    }

    if (workIds.length > 0) {
      const { data: reps } = await supabase
        .from("repertorio_obras")
        .select(
          `id, programas_repertorios ( id_programa ), obras ( titulo, obras_compositores ( compositores ( nombre, apellido ) ) )`,
        )
        .in("id", workIds);
      reps?.forEach((r) => {
        const obraData = r.obras;
        const titulo = obraData?.titulo || "Sin Título";
        let autorString = "";
        const compositores = obraData?.obras_compositores || [];
        if (compositores.length > 0 && compositores[0].compositores) {
          const comp = compositores[0].compositores;
          autorString = ` (${comp.apellido}, ${comp.nombre})`;
        }
        contextMap[getCommentEntityKey("OBRA", r.id)] = {
          contexto: `Obra: ${titulo}${autorString}`,
          gira_id: r.programas_repertorios?.id_programa,
        };
      });
    }

    if (roomIds.length > 0) {
      const { data: rooms } = await supabase
        .from("hospedaje_habitaciones")
        .select("id, orden, programas_hospedajes(id_programa, hoteles(nombre))")
        .in("id", roomIds);
      rooms?.forEach((r) => {
        contextMap[getCommentEntityKey("HABITACION", r.id)] = {
          contexto: `Hab. ${r.orden} (${r.programas_hospedajes?.hoteles?.nombre})`,
          gira_id: r.programas_hospedajes?.id_programa,
        };
      });
    }

    const giraIds = new Set();
    rawComments.forEach((c) => {
      if (c.entidad_tipo === "GIRA") giraIds.add(Number(c.entidad_id));
      const info = contextMap[getCommentEntityKey(c.entidad_tipo, c.entidad_id)];
      if (info?.gira_id) giraIds.add(Number(info.gira_id));
    });
    if (scopedGiraId) giraIds.add(Number(scopedGiraId));

    const progMap = {};
    if (giraIds.size > 0) {
      const { data: progs } = await supabase
        .from("programas")
        .select("id, nombre_gira, nomenclador, mes_letra")
        .in("id", [...giraIds]);
      progs?.forEach((p) => {
        progMap[p.id] = p;
      });
    }

    let enriched = rawComments.map((c) => {
      let info = {
        contexto: `${c.entidad_tipo} #${c.entidad_id}`,
        gira_id: null,
      };
      if (c.entidad_tipo === "GIRA") {
        info.gira_id = parseInt(c.entidad_id, 10);
        info.contexto = scopedGiraId ? "General de Gira" : "General";
      } else {
        const key = getCommentEntityKey(c.entidad_tipo, c.entidad_id);
        if (contextMap[key]) info = contextMap[key];
      }
      const progData = progMap[info.gira_id];
      return {
        ...c,
        contexto: info.contexto,
        gira_id: info.gira_id,
        nombre_gira: progData ? progData.nombre_gira : "Sin Asignar",
        nomenclador: progData
          ? `${progData.mes_letra} | ${progData.nomenclador}`
          : "",
      };
    });

    if (scopedGiraId) {
      const normalizedGiraId = normalizeCommentId(scopedGiraId);
      enriched = enriched.filter((c) => {
        if (
          c.entidad_tipo === "GIRA" &&
          normalizeCommentId(c.entidad_id) === normalizedGiraId
        ) {
          return true;
        }
        return normalizeCommentId(c.gira_id) === normalizedGiraId;
      });
    }

    return enriched;
  };

  const giraOptions = useMemo(() => {
    const map = new Map();
    threads.forEach((thread) => {
      const id = thread.contextData?.gira_id;
      if (!id) return;
      map.set(String(id), thread.contextData.nombre_gira || `Gira ${id}`);
    });
    return [...map.entries()].sort((a, b) => a[1].localeCompare(b[1], "es"));
  }, [threads]);

  const filteredThreads = useMemo(() => {
    let result = threads;
    if (hilo) result = result.filter((thread) => threadMatchesHilo(thread, hilo));
    if (filterMentioned) {
      result = result.filter((thread) => threadMentionsUser(thread, user.id));
    }
    if (filterUnread) {
      result = result.filter((thread) =>
        threadHasUnread(thread, lastReadMap, user.id),
      );
    }
    if (filterMine) {
      result = result.filter((thread) => threadIsMine(thread, user.id));
    }
    if (filterType) {
      result = result.filter(
        (thread) =>
          normalizeCommentEntityType(thread.contextData.entidad_tipo) ===
          filterType,
      );
    }
    if (filterGira) {
      result = result.filter(
        (thread) => String(thread.contextData.gira_id) === String(filterGira),
      );
    }
    if (search.trim()) {
      result = result.filter((thread) => threadMatchesSearch(thread, search));
    }
    return result;
  }, [
    threads,
    hilo,
    filterMentioned,
    filterUnread,
    filterMine,
    filterType,
    filterGira,
    search,
    lastReadMap,
    user.id,
  ]);

  const persistRead = async (thread, { reload = true } = {}) => {
    const context = thread.contextData;
    const now = new Date().toISOString();
    const key = getCommentEntityKey(context.entidad_tipo, context.entidad_id);
    setLastReadMap((prev) => ({ ...prev, [key]: now }));
    const { error } = await supabase.from("comentarios_lecturas").upsert(
      buildCommentLecturaRows(
        user.id,
        context.entidad_tipo,
        context.entidad_id,
        now,
      ),
      { onConflict: "user_id, entidad_tipo, entidad_id" },
    );
    if (error) console.error("Error al guardar lectura:", error);
    else if (reload) fetchGlobalComments();
  };

  const persistUnread = async (thread) => {
    const context = thread.contextData;
    const key = getCommentEntityKey(context.entidad_tipo, context.entidad_id);
    setLastReadMap((prev) => ({ ...prev, [key]: new Date(0).toISOString() }));
    const { error } = await supabase
      .from("comentarios_lecturas")
      .delete()
      .eq("user_id", user.id)
      .eq("entidad_id", normalizeCommentId(context.entidad_id))
      .in("entidad_tipo", commentLecturaTipos(context.entidad_tipo));
    if (!error) fetchGlobalComments();
  };

  const markAllRead = async () => {
    const now = new Date().toISOString();
    const seen = new Set();
    const rows = [];
    filteredThreads.forEach((thread) => {
      const key = getCommentEntityKey(
        thread.contextData.entidad_tipo,
        thread.contextData.entidad_id,
      );
      if (seen.has(key)) return;
      seen.add(key);
      rows.push(
        ...buildCommentLecturaRows(
          user.id,
          thread.contextData.entidad_tipo,
          thread.contextData.entidad_id,
          now,
        ),
      );
    });
    if (!rows.length) return;
    await supabase
      .from("comentarios_lecturas")
      .upsert(rows, { onConflict: "user_id, entidad_tipo, entidad_id" });
    fetchGlobalComments();
  };

  const handleNavigate = (thread) => {
    if (!onNavigate) return;
    if (threadHasUnread(thread, lastReadMap, user.id)) persistRead(thread);
    const target = commentNavigateTarget(thread.contextData);
    if (!target.giraId) {
      confirm({
        title: "Sin gira asociada",
        message: "No se pudo determinar la gira de este pendiente.",
        hideCancel: true,
        confirmText: "Entendido",
        overlayClassName: "z-[120]",
      });
      return;
    }
    onNavigate(target.giraId, target.view, target.subTab, target);
  };

  const handleResolveThread = async (thread) => {
    if (
      !(await confirm({
        title: "Resolver hilo",
        message: "¿Marcar este tema y sus respuestas como resuelto?",
        overlayClassName: "z-[120]",
      }))
    ) {
      return;
    }
    const ids = collectDescendantIds(
      thread.messages,
      thread.rootId,
    );
    await supabase
      .from("sistema_comentarios")
      .update({
        resuelto: true,
        fecha_resolucion: new Date().toISOString(),
        resuelto_por: user.id,
      })
      .in("id", ids);
    fetchGlobalComments();
  };

  const handleArchiveMsg = async (id) => {
    if (
      !(await confirm({
        title: "Eliminar mensaje",
        message: "¿Eliminar este mensaje?",
        destructive: true,
        overlayClassName: "z-[120]",
      }))
    ) {
      return;
    }
    const thread = threads.find((item) =>
      item.messages.some((msg) => String(msg.id) === String(id)),
    );
    const ids = thread
      ? collectDescendantIds(thread.messages, id)
      : [id];
    await supabase
      .from("sistema_comentarios")
      .update({ deleted: true })
      .in("id", ids);
    fetchGlobalComments();
  };

  const handleUpdateDate = async (id, date) => {
    await supabase
      .from("sistema_comentarios")
      .update({ fecha_limite: date || null })
      .eq("id", id);
    fetchGlobalComments();
  };

  const handleReplySubmit = async (thread) => {
    if (!replyText.trim()) return;
    setSending(true);
    persistRead(thread, { reload: false });
    const payload = {
      entidad_tipo: normalizeCommentEntityType(thread.contextData.entidad_tipo),
      entidad_id: normalizeCommentId(thread.contextData.entidad_id),
      id_autor: user.id,
      contenido: replyText,
      etiquetados: extractMentionIds(replyText, usersList),
      parent_id: thread.lastMessage.id,
      fecha_limite: replyDeadline || null,
      resuelto: false,
      deleted: false,
    };
    try {
      const { error } = await supabase.from("sistema_comentarios").insert([payload]);
      if (error) throw error;
      setReplyText("");
      setReplyDeadline("");
      setReplyingKey(null);
      await fetchGlobalComments();
    } catch (err) {
      await confirm({
        title: "No se pudo guardar",
        message: err.message,
        hideCancel: true,
        confirmText: "Entendido",
        overlayClassName: "z-[120]",
      });
    } finally {
      setSending(false);
    }
  };

  const getContextIcon = (type) => {
    if (type === "EVENTO") return <IconCalendar size={14} />;
    if (type === "OBRA") return <IconMusic size={14} />;
    if (type === "HABITACION") return <IconBed size={14} />;
    return <IconLink size={14} />;
  };

  const shell = (
    <div
      className={
        isPage
          ? "h-full w-full bg-white dark:bg-slate-900 flex flex-col"
          : "fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in"
      }
    >
      {dialog}
      <div
        className={
          isPage
            ? "bg-white dark:bg-slate-900 w-full h-full flex flex-col"
            : "bg-white dark:bg-slate-900 w-full max-w-4xl h-[85vh] rounded-xl shadow-2xl flex flex-col relative"
        }
      >
        <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex flex-col gap-3 bg-slate-50 dark:bg-slate-800 shrink-0">
          <div className="flex justify-between items-start gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="bg-amber-100 dark:bg-amber-950 p-2 rounded-full text-amber-600">
                <IconAlertCircle size={20} />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 dark:text-slate-100 text-lg">
                  {giraId ? "Pendientes de Gira" : "Gestor General de Pendientes"}
                </h3>
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${
                      counts.total > 0
                        ? "bg-indigo-100 text-indigo-600 border-indigo-200"
                        : "bg-slate-100 text-slate-400 border-slate-200"
                    }`}
                  >
                    {counts.total}{" "}
                    {counts.total === 1 ? "hilo no leído" : "hilos no leídos"}
                  </span>
                  {counts.mentioned > 0 && (
                    <span className="text-[10px] bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-bold border border-red-200 animate-pulse">
                      @{counts.mentioned} menciones no leídas
                    </span>
                  )}
                </div>
              </div>
            </div>
            <div className="flex gap-2 items-center">
              {onClose && (
                <button
                  type="button"
                  onClick={onClose}
                  className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full text-slate-400 hover:text-slate-600 transition-colors"
                  title="Cerrar"
                >
                  <IconX size={20} />
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 items-center">
            <div className="relative flex-1 min-w-[180px]">
              <IconSearch
                size={14}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar gira, persona o texto..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg text-xs border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <button
              type="button"
              onClick={() => setFilterUnread(!filterUnread)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                filterUnread
                  ? "bg-indigo-600 text-white border-indigo-600"
                  : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-200 border-slate-200 dark:border-slate-600 hover:bg-slate-50"
              }`}
              title="Mostrar solo hilos no leídos"
            >
              <IconEyeOff size={14} />
              {filterUnread ? "Solo No Leídos" : "Filtrar No Leídos"}
            </button>
            <button
              type="button"
              onClick={() => setFilterMentioned(!filterMentioned)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                filterMentioned
                  ? "bg-indigo-600 text-white border-indigo-600"
                  : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-200 border-slate-200 dark:border-slate-600 hover:bg-slate-50"
              }`}
              title="Mostrar solo hilos donde te mencionan"
            >
              <IconAtSign size={14} />
              {filterMentioned ? "Mis menciones" : "Filtrar Menciones"}
            </button>
            <button
              type="button"
              onClick={() => setFilterMine(!filterMine)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                filterMine
                  ? "bg-indigo-600 text-white border-indigo-600"
                  : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-200 border-slate-200 dark:border-slate-600"
              }`}
              title="Hilos en los que participaste"
            >
              Míos
            </button>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-2 py-1.5 rounded-lg text-xs border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 dark:text-slate-100"
              title="Filtrar por tipo"
            >
              <option value="">Todos los tipos</option>
              <option value="GIRA">Gira</option>
              <option value="EVENTO">Evento</option>
              <option value="OBRA">Obra</option>
              <option value="HABITACION">Habitación</option>
            </select>
            {!giraId && (
              <select
                value={filterGira}
                onChange={(e) => setFilterGira(e.target.value)}
                className="px-2 py-1.5 rounded-lg text-xs border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 dark:text-slate-100 max-w-[180px]"
                title="Filtrar por gira"
              >
                <option value="">Todas las giras</option>
                {giraOptions.map(([id, name]) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </select>
            )}
            <button
              type="button"
              onClick={markAllRead}
              className="px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-200"
              title="Marcar como leídos los hilos visibles"
            >
              Marcar todo leído
            </button>
          </div>

          <div className="flex p-1 bg-slate-200 dark:bg-slate-700 rounded-lg w-fit">
            <button
              type="button"
              onClick={() => setViewMode("pending")}
              className={`px-3 py-1 text-xs font-bold rounded-md ${
                viewMode === "pending"
                  ? "bg-white dark:bg-slate-900 text-indigo-600 shadow-sm"
                  : "text-slate-500"
              }`}
            >
              Pendientes
            </button>
            <button
              type="button"
              onClick={() => setViewMode("history")}
              className={`px-3 py-1 text-xs font-bold rounded-md ${
                viewMode === "history"
                  ? "bg-white dark:bg-slate-900 text-indigo-600 shadow-sm"
                  : "text-slate-500"
              }`}
            >
              Historial
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/30 dark:bg-slate-950/40">
          {loading && (
            <div className="text-center py-10">
              <IconLoader className="animate-spin inline text-indigo-500" />
            </div>
          )}
          {!loading && filteredThreads.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-slate-400 opacity-60">
              <IconCheckCircle size={64} className="text-emerald-200 mb-4" />
              <p className="font-medium">
                {viewMode === "history" ? "Sin historial" : "¡Todo al día!"}
              </p>
              <p className="text-sm">
                {viewMode === "history"
                  ? "No hay hilos resueltos o archivados."
                  : "No hay mensajes pendientes."}
              </p>
            </div>
          )}

          {filteredThreads.map((thread) => {
            const contextData = thread.contextData;
            const unread = threadHasUnread(thread, lastReadMap, user.id);
            const mentioned = threadMentionsUser(thread, user.id);
            const lastReadAt = getThreadLastReadAt(thread, lastReadMap);
            const isExpanded = expanded[thread.key] ?? thread.messages.length <= 3;
            const tree = attachTreeChildren(thread.messages, thread.rootId);
            const focused = hilo && threadMatchesHilo(thread, hilo);

            return (
              <div
                key={thread.key}
                ref={(node) => {
                  threadRefs.current[thread.key] = node;
                }}
                className={`bg-white dark:bg-slate-900 rounded-lg border shadow-sm flex flex-col transition-all hover:shadow-md relative ${
                  unread
                    ? "border-l-4 border-l-blue-500 ring-1 ring-blue-50"
                    : mentioned
                      ? "border-l-4 border-l-indigo-300"
                      : "border-slate-200 dark:border-slate-700"
                } ${focused ? "ring-2 ring-indigo-400" : ""}`}
              >
                {unread && (
                  <span className="absolute -top-1 -left-1 w-3 h-3 bg-blue-500 rounded-full border-2 border-white shadow-sm z-10 animate-pulse" />
                )}

                <div
                  className={`p-3 border-b border-slate-100 dark:border-slate-700 flex justify-between items-start rounded-t-lg ${
                    unread ? "bg-blue-50/30 dark:bg-blue-950/30" : "bg-slate-50/50 dark:bg-slate-800/60"
                  }`}
                >
                  <div className="flex flex-col gap-1 max-w-[70%]">
                    <div className="flex items-center gap-2 flex-wrap text-[10px] uppercase font-bold text-slate-400">
                      {!giraId && contextData.nombre_gira ? (
                        <>
                          <span className="text-indigo-600 bg-indigo-50 dark:bg-indigo-950 px-1.5 rounded">
                            {contextData.nombre_gira}
                          </span>
                          {contextData.nomenclador && (
                            <span className="text-slate-500 hidden sm:inline">
                              {contextData.nomenclador}
                            </span>
                          )}
                          <span>•</span>
                        </>
                      ) : null}
                      <span>
                        {ENTITY_LABELS[contextData.entidad_tipo] ||
                          contextData.entidad_tipo}
                      </span>
                    </div>
                    <span
                      className={`text-sm truncate ${
                        unread
                          ? "font-black text-slate-900 dark:text-white"
                          : "font-bold text-slate-700 dark:text-slate-200"
                      }`}
                      title={contextData.contexto || "General"}
                    >
                      {contextData.contexto || "General"}
                    </span>
                    <span className="text-xs text-slate-500 line-clamp-2">
                      {thread.root.contenido}
                    </span>
                  </div>

                  <div className="flex gap-1 shrink-0">
                    {unread ? (
                      <button
                        type="button"
                        onClick={() => persistRead(thread)}
                        className="p-1.5 rounded bg-white text-blue-500 hover:bg-blue-100 border border-blue-100"
                        title="Marcar como leído"
                      >
                        <IconEye size={16} />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => persistUnread(thread)}
                        className="p-1.5 rounded text-slate-300 hover:text-blue-500 hover:bg-blue-50"
                        title="Marcar como no leído"
                      >
                        <IconEyeOff size={16} />
                      </button>
                    )}
                    {onNavigate && (
                      <button
                        type="button"
                        onClick={() => handleNavigate(thread)}
                        className="p-1.5 rounded bg-slate-50 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600"
                        title="Ir al detalle"
                      >
                        {getContextIcon(contextData.entidad_tipo)}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        setConversation({
                          type: contextData.entidad_tipo,
                          id: contextData.entidad_id,
                          title:
                            contextData.nombre_gira ||
                            contextData.contexto ||
                            "Conversación",
                          threadId: thread.rootId,
                        })
                      }
                      className="p-1.5 rounded hover:bg-indigo-50 text-slate-500 hover:text-indigo-600"
                      title="Abrir conversación"
                    >
                      <IconMessageCircle size={16} />
                    </button>
                    {viewMode === "pending" && (
                      <button
                        type="button"
                        onClick={() => {
                          setReplyingKey(thread.key);
                          setReplyText("");
                          setReplyDeadline("");
                          setExpanded((prev) => ({ ...prev, [thread.key]: true }));
                        }}
                        className="p-1.5 rounded hover:bg-indigo-50 text-indigo-500"
                        title="Responder al hilo"
                      >
                        <IconArrowRight size={16} />
                      </button>
                    )}
                    {viewMode === "pending" && (
                      <button
                        type="button"
                        onClick={() => handleResolveThread(thread)}
                        className="p-1.5 rounded hover:bg-emerald-50 text-slate-300 hover:text-emerald-600"
                        title="Resolver este tema"
                      >
                        <IconCheckCircle size={16} />
                      </button>
                    )}
                  </div>
                </div>

                <div className="p-3 flex flex-col pb-1">
                  {isExpanded ? (
                    <CommentMessageNode
                      msg={tree}
                      user={user}
                      users={usersList}
                      isAdmin={isAdmin}
                      lastReadAt={lastReadAt}
                      onDelete={handleArchiveMsg}
                      onPreviewImage={setPreviewImage}
                    />
                  ) : (
                    <button
                      type="button"
                      className="text-xs text-indigo-600 text-left"
                      onClick={() =>
                        setExpanded((prev) => ({ ...prev, [thread.key]: true }))
                      }
                    >
                      Ver {thread.messages.length} mensajes
                    </button>
                  )}
                  {thread.messages.length > 3 && isExpanded && (
                    <button
                      type="button"
                      className="text-[10px] text-slate-400 mt-1 text-left"
                      onClick={() =>
                        setExpanded((prev) => ({ ...prev, [thread.key]: false }))
                      }
                    >
                      Compactar hilo
                    </button>
                  )}
                </div>

                {replyingKey === thread.key && (
                  <div className="px-3 pb-3">
                    <CommentComposer
                      value={replyText}
                      onChange={setReplyText}
                      onSubmit={() => handleReplySubmit(thread)}
                      users={usersList}
                      placeholder="Escribe tu respuesta... (Usa @ para mencionar)"
                      sending={sending}
                      currentUser={currentUserData || user}
                      deadline={replyDeadline}
                      onDeadlineChange={setReplyDeadline}
                      autoFocus
                    />
                  </div>
                )}

                <div className="px-3 py-2 border-t border-slate-50 dark:border-slate-800 flex justify-between items-center bg-slate-50/30 dark:bg-slate-800/40 rounded-b-lg">
                  <CommentDeadline
                    fechaLimite={thread.lastMessage.fecha_limite}
                    resuelto={thread.lastMessage.resuelto}
                    canEdit={
                      thread.messages.some(
                        (m) => String(m.id_autor) === String(user.id),
                      ) || isAdmin
                    }
                    editing={editingDateId === thread.key}
                    onStartEdit={() => setEditingDateId(thread.key)}
                    onSave={(value) =>
                      handleUpdateDate(thread.lastMessage.id, value)
                    }
                    onClear={() => handleUpdateDate(thread.lastMessage.id, null)}
                  />
                  {mentioned && (
                    <span className="text-[9px] bg-indigo-600 text-white px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                      <IconAtSign size={10} /> Para mí
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <ImageLightbox src={previewImage} onClose={() => setPreviewImage(null)} />

      {conversation && (
        <CommentsManager
          supabase={supabase}
          entityType={conversation.type}
          entityId={conversation.id}
          title={conversation.title}
          focusThreadId={conversation.threadId}
          onClose={() => {
            setConversation(null);
            fetchGlobalComments();
          }}
        />
      )}
    </div>
  );

  if (isPage) return shell;
  return createPortal(shell, document.body);
}
