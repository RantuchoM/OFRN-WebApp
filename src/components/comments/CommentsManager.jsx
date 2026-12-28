import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  IconMessageCircle,
  IconCheckCircle,
  IconX,
  IconLoader,
  IconArchive,
  IconRefresh,
  IconArrowRight,
  IconEyeOff,
} from "../ui/Icons";
import { useAuth } from "../../context/AuthContext";
import { useConfirmDialog } from "../../hooks/useConfirmDialog";
import {
  buildCommentLecturaRows,
  buildTopicThreads,
  COMMENT_AUTHOR_EMBED,
  collectDescendantIds,
  commentLecturaTipos,
  extractMentionIds,
  normalizeCommentEntityType,
  normalizeCommentId,
} from "../../utils/commentThreads";
import {
  CommentComposer,
  CommentDeadline,
  CommentMessageNode,
  ImageLightbox,
} from "./commentUi";

export default function CommentsManager({
  supabase,
  entityType,
  entityId,
  title,
  onClose,
  focusThreadId = null,
}) {
  const { user, isAdmin } = useAuth();
  const { confirm, dialog } = useConfirmDialog();
  const [comments, setComments] = useState([]);
  const [replyingTo, setReplyingTo] = useState(null);
  const [newComment, setNewComment] = useState("");
  const [deadline, setDeadline] = useState("");
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [viewMode, setViewMode] = useState("pending");
  const [previewImage, setPreviewImage] = useState(null);
  const [editingDateId, setEditingDateId] = useState(null);
  const [lastReadAt, setLastReadAt] = useState(new Date(0));
  const [usersList, setUsersList] = useState([]);
  const scrollRef = useRef(null);
  const threadRefs = useRef({});
  const [currentUserData, setCurrentUserData] = useState(null);

  const normalizedType = normalizeCommentEntityType(entityType);
  const normalizedEntityId = normalizeCommentId(entityId);

  useEffect(() => {
    if (normalizedEntityId) initialize();
  }, [normalizedEntityId, normalizedType, viewMode]);

  useEffect(() => {
    if (!focusThreadId) return;
    const node = threadRefs.current[String(focusThreadId)];
    if (node) node.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [focusThreadId, comments, viewMode]);

  const initialize = async () => {
    setLoading(true);
    await markAsRead();
    await fetchUsers();
    await fetchComments();
    if (user?.id) {
      const { data } = await supabase
        .from("integrantes")
        .select("nombre, apellido, avatar_url, avatar_color")
        .eq("id", user.id)
        .single();
      if (data) setCurrentUserData(data);
    }
    setLoading(false);
  };

  const notifyUpdate = () => {
    window.dispatchEvent(
      new CustomEvent("comments-updated", {
        detail: {
          entityId: normalizedEntityId,
          entityType: normalizedType,
        },
      }),
    );
  };

  const markAsRead = async () => {
    const now = new Date().toISOString();
    const { error } = await supabase.from("comentarios_lecturas").upsert(
      buildCommentLecturaRows(
        user.id,
        normalizedType,
        normalizedEntityId,
        now,
      ),
      { onConflict: "user_id, entidad_tipo, entidad_id" },
    );
    if (!error) {
      setLastReadAt(new Date());
      notifyUpdate();
    }
  };

  const markAsUnread = async () => {
    await supabase
      .from("comentarios_lecturas")
      .delete()
      .eq("user_id", user.id)
      .eq("entidad_id", normalizedEntityId)
      .in("entidad_tipo", commentLecturaTipos(normalizedType));
    notifyUpdate();
    onClose();
  };

  const fetchComments = async () => {
    const { data, error } = await supabase
      .from("sistema_comentarios")
      .select(`*, ${COMMENT_AUTHOR_EMBED}`)
      .in(
        "entidad_tipo",
        normalizedType === "GIRA" ? ["GIRA", "PROGRAMA"] : [normalizedType],
      )
      .eq("entidad_id", normalizedEntityId)
      .order("created_at", { ascending: true });
    if (!error) setComments(data || []);
  };

  const fetchUsers = async () => {
    const { data } = await supabase
      .from("integrantes")
      .select("id, nombre, apellido, rol_sistema, avatar_url, avatar_color")
      .order("nombre");
    if (data) setUsersList(data);
  };

  const updateCommentDate = async (commentId, newDate) => {
    const val = newDate ? newDate : null;
    const { error } = await supabase
      .from("sistema_comentarios")
      .update({ fecha_limite: val })
      .eq("id", commentId);
    if (!error) {
      setComments((prev) =>
        prev.map((c) => (c.id === commentId ? { ...c, fecha_limite: val } : c)),
      );
      setEditingDateId(null);
      notifyUpdate();
    }
  };

  const threads = useMemo(() => {
    const roots = buildTopicThreads(comments);
    return viewMode === "pending"
      ? roots.filter((thread) => !thread.root.deleted && !thread.root.resuelto)
      : roots.filter((thread) => thread.root.resuelto || thread.root.deleted);
  }, [comments, viewMode]);

  const handleSend = async () => {
    if (!newComment.trim()) return;
    setSending(true);
    const payload = {
      entidad_tipo: normalizedType,
      entidad_id: normalizedEntityId,
      id_autor: user.id,
      contenido: newComment,
      etiquetados: extractMentionIds(newComment, usersList),
      fecha_limite: deadline || null,
      parent_id: replyingTo ? replyingTo.id : null,
    };
    await supabase.from("sistema_comentarios").insert([payload]);
    await markAsRead();
    setNewComment("");
    setDeadline("");
    setReplyingTo(null);
    await fetchComments();
    setSending(false);
    notifyUpdate();
  };

  const toggleResolve = async (comment) => {
    const newVal = !comment.resuelto;
    const resolveDate = newVal ? new Date().toISOString() : null;
    const idsToUpdate = collectDescendantIds(comments, comment.id);
    setComments((prev) =>
      prev.map((c) =>
        idsToUpdate.includes(c.id)
          ? {
              ...c,
              resuelto: newVal,
              fecha_resolucion: resolveDate,
              resuelto_por: newVal ? user.id : null,
            }
          : c,
      ),
    );
    await supabase
      .from("sistema_comentarios")
      .update({
        resuelto: newVal,
        fecha_resolucion: resolveDate,
        resuelto_por: newVal ? user.id : null,
      })
      .in("id", idsToUpdate);
    if (viewMode === "pending" && newVal) setTimeout(fetchComments, 300);
    notifyUpdate();
  };

  const softDeleteComment = async (id, currentStatus) => {
    if (
      !currentStatus &&
      !(await confirm({
        title: "Archivar hilo",
        message: "¿Archivar hilo?",
        destructive: true,
        overlayClassName: "z-[120]",
      }))
    ) {
      return;
    }
    const idsToUpdate = collectDescendantIds(comments, id);
    await supabase
      .from("sistema_comentarios")
      .update({ deleted: !currentStatus })
      .in("id", idsToUpdate);
    fetchComments();
    notifyUpdate();
  };

  const panel = (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 shadow-2xl border-l border-slate-200 dark:border-slate-700 w-full md:w-[450px] animate-in slide-in-from-right duration-300 relative z-[110]">
      {dialog}
      <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex flex-col gap-3 bg-slate-50 dark:bg-slate-800 shrink-0">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <IconMessageCircle className="text-indigo-600" /> Comentarios
            </h3>
            <p className="text-xs text-slate-500 truncate max-w-[220px]">
              {title}
            </p>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={markAsUnread}
              className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded transition-colors"
              title="Marcar como no leído"
            >
              <IconEyeOff size={18} />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded"
              title="Cerrar"
            >
              <IconX size={20} />
            </button>
          </div>
        </div>
        <div className="flex p-1 bg-slate-200 dark:bg-slate-700 rounded-lg">
          <button
            type="button"
            onClick={() => setViewMode("pending")}
            className={`flex-1 py-1 text-xs font-bold rounded-md transition-all ${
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
            className={`flex-1 py-1 text-xs font-bold rounded-md transition-all ${
              viewMode === "history"
                ? "bg-white dark:bg-slate-900 text-indigo-600 shadow-sm"
                : "text-slate-500"
            }`}
          >
            Historial
          </button>
        </div>
      </div>

      <div
        className="flex-1 overflow-y-auto p-4 bg-slate-50/30 dark:bg-slate-950/40"
        ref={scrollRef}
      >
        {loading && (
          <div className="text-center py-4">
            <IconLoader className="animate-spin text-indigo-500 inline" />
          </div>
        )}
        {!loading && threads.length === 0 && (
          <div className="text-center py-10 text-slate-400 italic text-sm">
            {viewMode === "pending"
              ? "No hay temas pendientes."
              : "Historial vacío."}
          </div>
        )}

        {threads.map((thread) => {
          const comment = thread.tree;
          const focused =
            focusThreadId &&
            (String(thread.rootId) === String(focusThreadId) ||
              thread.messages.some(
                (msg) => String(msg.id) === String(focusThreadId),
              ));
          return (
            <div
              key={thread.key}
              ref={(node) => {
                threadRefs.current[String(thread.rootId)] = node;
              }}
              className={`mb-4 rounded-lg ${
                focused ? "ring-2 ring-indigo-300" : ""
              }`}
            >
              <div className="flex justify-end gap-1 mb-1">
                {!comment.deleted && !comment.resuelto && (
                  <button
                    type="button"
                    onClick={() => setReplyingTo(comment)}
                    className="p-1 rounded hover:bg-indigo-50 text-indigo-400"
                    title="Responder"
                  >
                    <IconArrowRight size={14} />
                  </button>
                )}
                {!comment.deleted && (
                  <button
                    type="button"
                    onClick={() => toggleResolve(comment)}
                    className={`p-1 rounded hover:bg-emerald-50 ${
                      comment.resuelto
                        ? "text-emerald-600"
                        : "text-slate-300 hover:text-emerald-500"
                    }`}
                    title={comment.resuelto ? "Reabrir" : "Resolver"}
                  >
                    <IconCheckCircle size={14} />
                  </button>
                )}
                {(String(comment.id_autor) === String(user.id) || isAdmin) && (
                  <button
                    type="button"
                    onClick={() =>
                      softDeleteComment(comment.id, comment.deleted)
                    }
                    className={`p-1 rounded ${
                      comment.deleted
                        ? "text-indigo-400 hover:bg-indigo-50"
                        : "text-slate-300 hover:text-red-500 hover:bg-red-50"
                    }`}
                    title={comment.deleted ? "Restaurar" : "Archivar"}
                  >
                    {comment.deleted ? (
                      <IconRefresh size={14} />
                    ) : (
                      <IconArchive size={14} />
                    )}
                  </button>
                )}
              </div>
              <CommentMessageNode
                msg={comment}
                user={user}
                users={usersList}
                isAdmin={isAdmin}
                lastReadAt={lastReadAt}
                onPreviewImage={setPreviewImage}
              />
              {!comment.resuelto && !comment.deleted && (
                <div className="ml-9 mt-1">
                  <CommentDeadline
                    fechaLimite={comment.fecha_limite}
                    resuelto={comment.resuelto}
                    canEdit={
                      String(comment.id_autor) === String(user.id) || isAdmin
                    }
                    editing={editingDateId === comment.id}
                    onStartEdit={() => setEditingDateId(comment.id)}
                    onSave={(value) => updateCommentDate(comment.id, value)}
                    onClear={() => updateCommentDate(comment.id, null)}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-700 relative shrink-0">
        {replyingTo && (
          <div className="flex justify-between items-center bg-indigo-50 dark:bg-indigo-950 p-2 rounded text-xs text-indigo-700 dark:text-indigo-300 mb-2 border border-indigo-100 dark:border-indigo-800">
            <span>
              Respondiendo a <b>{replyingTo.integrantes?.apellido}</b>
            </span>
            <button type="button" onClick={() => setReplyingTo(null)} title="Cancelar respuesta">
              <IconX size={12} />
            </button>
          </div>
        )}
        <CommentComposer
          value={newComment}
          onChange={setNewComment}
          onSubmit={handleSend}
          users={usersList}
          placeholder={
            replyingTo ? "Escribe una respuesta..." : "Nuevo tema..."
          }
          sending={sending}
          currentUser={currentUserData || user}
          deadline={deadline}
          onDeadlineChange={setDeadline}
        />
      </div>

      <ImageLightbox src={previewImage} onClose={() => setPreviewImage(null)} />
    </div>
  );

  return createPortal(
    <div
      className="fixed inset-0 z-[110] flex justify-end bg-black/20 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <div onClick={(e) => e.stopPropagation()} className="h-full">
        {panel}
      </div>
    </div>,
    document.body,
  );
}
