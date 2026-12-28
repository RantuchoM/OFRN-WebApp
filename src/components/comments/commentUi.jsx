import React, { useEffect, useRef, useState } from "react";
import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import {
  IconArchive,
  IconAtSign,
  IconClock,
  IconEdit,
  IconLoader,
  IconSend,
  IconUser,
  IconX,
} from "../ui/Icons";
import {
  deadlineToneClass,
  filterUsersForMention,
  formatMentionTag,
  formatPersonName,
  insertMentionAtQuery,
  isCommentUnread,
  mentionQueryFromText,
  splitMentionSegments,
} from "../../utils/commentThreads";

export const CommentAvatar = ({ user, size = "sm", onClick }) => {
  if (!user) {
    return (
      <div
        className={`rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center ${
          size === "sm" ? "w-6 h-6" : "w-8 h-8"
        }`}
      >
        <IconUser size={size === "sm" ? 14 : 16} className="text-slate-400" />
      </div>
    );
  }

  const initials =
    `${user.nombre?.[0] || ""}${user.apellido?.[0] || ""}`.toUpperCase();
  const bgColor = user.avatar_color || "#6366f1";
  const hasImage = !!user.avatar_url;

  return (
    <div
      onClick={(e) => {
        if (hasImage && onClick) {
          e.stopPropagation();
          onClick(user.avatar_url);
        }
      }}
      className={`rounded-full flex items-center justify-center text-white font-bold shrink-0 overflow-hidden border border-white dark:border-slate-700 shadow-sm transition-transform hover:scale-105
          ${size === "sm" ? "w-6 h-6 text-[9px]" : "w-8 h-8 text-xs"}
          ${hasImage ? "cursor-zoom-in" : "cursor-default"}
      `}
      style={{ backgroundColor: hasImage ? "transparent" : bgColor }}
      title={hasImage ? "Clic para ampliar" : formatPersonName(user)}
    >
      {hasImage ? (
        <img
          src={user.avatar_url}
          alt={initials}
          className="w-full h-full object-cover"
        />
      ) : (
        <span>{initials}</span>
      )}
    </div>
  );
};

export const MentionText = ({ text, users, className = "" }) => {
  const segments = splitMentionSegments(text, users);
  return (
    <p className={`whitespace-pre-wrap break-words ${className}`}>
      {segments.map((segment, index) =>
        segment.type === "mention" ? (
          <span
            key={`${segment.value}-${index}`}
            className="text-indigo-600 dark:text-indigo-300 font-semibold"
          >
            {segment.value}
          </span>
        ) : (
          <span key={`t-${index}`}>{segment.value}</span>
        ),
      )}
    </p>
  );
};

export const MentionChips = ({ ids, users }) => {
  if (!Array.isArray(ids) || ids.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1">
      {ids.map((tid) => {
        const user = (users || []).find((item) => String(item.id) === String(tid));
        if (!user) return null;
        return (
          <span
            key={tid}
            className="text-[9px] bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300 px-1.5 py-0.5 rounded border border-indigo-100 dark:border-indigo-800 flex items-center gap-0.5"
          >
            <IconAtSign size={10} /> {user.nombre}
          </span>
        );
      })}
    </div>
  );
};

export const CommentDeadline = ({
  fechaLimite,
  resuelto,
  canEdit,
  editing,
  onStartEdit,
  onSave,
  onClear,
}) => {
  const [tempDate, setTempDate] = useState(
    fechaLimite ? String(fechaLimite).split("T")[0] : "",
  );

  useEffect(() => {
    setTempDate(fechaLimite ? String(fechaLimite).split("T")[0] : "");
  }, [fechaLimite]);

  if (editing) {
    return (
      <div className="flex items-center gap-1 bg-white dark:bg-slate-800 border border-indigo-300 rounded px-1 shadow-sm z-10">
        <input
          type="date"
          className="text-[10px] py-0.5 bg-transparent outline-none w-24 dark:text-slate-100"
          value={tempDate}
          onChange={(e) => setTempDate(e.target.value)}
          onBlur={() => onSave(tempDate)}
          onKeyDown={(e) => e.key === "Enter" && onSave(tempDate)}
          autoFocus
        />
        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            onClear();
          }}
          className="text-red-400 hover:text-red-600 p-0.5 hover:bg-red-50 rounded"
          title="Quitar fecha límite"
        >
          <IconX size={12} />
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      className={`text-[9px] px-1.5 py-0.5 rounded border flex items-center gap-1 hover:shadow-sm transition-colors ${deadlineToneClass(
        fechaLimite,
        resuelto,
      )} ${canEdit ? "cursor-pointer" : "cursor-default"}`}
      onClick={() => {
        if (canEdit) onStartEdit();
      }}
      title={canEdit ? "Clic para editar fecha límite" : "Fecha límite"}
    >
      <IconClock size={10} />
      {fechaLimite
        ? `Vence: ${format(parseISO(String(fechaLimite).slice(0, 10)), "dd/MM")}`
        : "Fecha límite"}
      {canEdit && <IconEdit size={8} className="opacity-50 ml-1" />}
    </button>
  );
};

export const CommentComposer = ({
  value,
  onChange,
  onSubmit,
  users,
  placeholder,
  sending,
  currentUser,
  deadline,
  onDeadlineChange,
  autoFocus = false,
}) => {
  const inputRef = useRef(null);
  const [mentionQuery, setMentionQuery] = useState(null);
  const suggestions = mentionQuery == null ? [] : filterUsersForMention(users, mentionQuery);

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  const handleChange = (next) => {
    onChange(next);
    setMentionQuery(mentionQueryFromText(next));
  };

  const pickUser = (user) => {
    handleChange(insertMentionAtQuery(value, user));
    setMentionQuery(null);
    inputRef.current?.focus();
  };

  return (
    <div className="relative">
      {mentionQuery != null && (
        <div className="absolute bottom-full left-0 mb-2 w-64 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 shadow-2xl rounded-lg max-h-48 overflow-y-auto z-[120]">
          <div className="text-[10px] font-bold text-slate-400 bg-slate-50 dark:bg-slate-900 px-2 py-1 uppercase">
            Sugerencias
          </div>
          {suggestions.length > 0 ? (
            suggestions.map((user) => (
              <button
                type="button"
                key={user.id}
                onMouseDown={(e) => {
                  e.preventDefault();
                  pickUser(user);
                }}
                className="w-full px-3 py-2 text-sm hover:bg-indigo-50 dark:hover:bg-slate-700 cursor-pointer flex items-center gap-2 text-slate-700 dark:text-slate-100 text-left"
              >
                <CommentAvatar user={user} size="sm" />
                {formatPersonName(user)}
              </button>
            ))
          ) : (
            <div className="p-2 text-xs text-slate-400 italic">No encontrado</div>
          )}
        </div>
      )}
      {onDeadlineChange && (
        <div className="flex items-center gap-2 mb-2">
          <span className="text-[10px] text-slate-400 font-bold uppercase">
            Vencimiento (opcional)
          </span>
          <input
            type="date"
            className="text-xs border border-slate-200 dark:border-slate-600 rounded px-2 py-1 bg-slate-50 dark:bg-slate-800 dark:text-slate-100 outline-none"
            value={deadline || ""}
            onChange={(e) => onDeadlineChange(e.target.value)}
          />
        </div>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
        className="flex gap-2 items-end"
      >
        {currentUser && (
          <div className="mb-1">
            <CommentAvatar user={currentUser} size="md" />
          </div>
        )}
        <textarea
          ref={inputRef}
          className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-lg p-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500 resize-none min-h-[40px] max-h-28 dark:text-slate-100"
          placeholder={placeholder}
          value={value}
          onChange={(e) => handleChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") setMentionQuery(null);
            if (e.key === "Enter" && !e.shiftKey && mentionQuery == null) {
              e.preventDefault();
              onSubmit();
            }
          }}
        />
        <button
          type="submit"
          disabled={sending || !String(value || "").trim()}
          className="bg-indigo-600 text-white p-2.5 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors shadow-sm"
          title="Enviar"
        >
          {sending ? (
            <IconLoader className="animate-spin" size={18} />
          ) : (
            <IconSend size={18} />
          )}
        </button>
      </form>
    </div>
  );
};

export const CommentMessageNode = ({
  msg,
  user,
  users,
  isAdmin,
  lastReadAt,
  onDelete,
  onPreviewImage,
  isChild = false,
}) => {
  const isMine = String(msg.id_autor) === String(user.id);
  const unread = isCommentUnread(msg, lastReadAt, user.id);

  return (
    <div
      className={`flex flex-col ${
        isChild ? "ml-6 mt-1 pl-3 border-l-2 border-slate-100 dark:border-slate-700" : "mt-2"
      }`}
    >
      <div
        className={`flex gap-3 group/msg transition-colors rounded p-2 -mx-1 ${
          unread ? "bg-blue-50/50 dark:bg-blue-950/40" : ""
        }`}
      >
        <div className="mt-0.5">
          <CommentAvatar
            user={msg.integrantes}
            size="sm"
            onClick={onPreviewImage}
          />
        </div>
        <div className="flex-1 flex flex-col gap-0.5 min-w-0">
          <div className="flex justify-between items-baseline">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`text-xs font-bold ${
                  isMine
                    ? "text-indigo-700 dark:text-indigo-300"
                    : "text-slate-700 dark:text-slate-200"
                }`}
              >
                {formatPersonName(msg.integrantes)}
              </span>
              <span className="text-[10px] text-slate-400">
                {format(new Date(msg.created_at), "dd/MM HH:mm", { locale: es })}
              </span>
              {unread && (
                <span className="w-1.5 h-1.5 bg-blue-400 rounded-full shrink-0" />
              )}
            </div>
            {(isMine || isAdmin) && onDelete && !msg.deleted && (
              <button
                type="button"
                onClick={() => onDelete(msg.id)}
                className="opacity-0 group-hover/msg:opacity-100 text-slate-300 hover:text-red-400 transition-opacity p-1"
                title="Eliminar mensaje"
              >
                <IconArchive size={12} />
              </button>
            )}
          </div>
          <MentionText
            text={msg.contenido}
            users={users}
            className="text-sm text-slate-600 dark:text-slate-300"
          />
          <MentionChips ids={msg.etiquetados} users={users} />
        </div>
      </div>
      {msg.children && msg.children.length > 0 && (
        <div className="flex flex-col">
          {msg.children.map((child) => (
            <CommentMessageNode
              key={child.id}
              msg={child}
              user={user}
              users={users}
              isAdmin={isAdmin}
              lastReadAt={lastReadAt}
              onDelete={onDelete}
              onPreviewImage={onPreviewImage}
              isChild
            />
          ))}
        </div>
      )}
    </div>
  );
};

export const ImageLightbox = ({ src, onClose }) => {
  if (!src) return null;
  return (
    <div
      className="fixed inset-0 z-[130] bg-black/90 flex items-center justify-center p-4 animate-in fade-in duration-200 backdrop-blur-sm"
      onClick={onClose}
    >
      <div className="relative max-w-full max-h-full">
        <button
          type="button"
          onClick={onClose}
          className="absolute -top-10 right-0 text-white/80 hover:text-white"
          title="Cerrar"
        >
          <IconX size={32} />
        </button>
        <img
          src={src}
          alt="Vista previa"
          className="max-h-[85vh] max-w-[90vw] object-contain rounded-lg shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        />
      </div>
    </div>
  );
};

export { formatMentionTag };
