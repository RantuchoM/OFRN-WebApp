import {
  matchesMultiTokenSearch,
  normalizeForSearch,
  splitSearchTokens,
} from "./sanitize.js";

export const COMMENT_ENTITY_TYPES = ["GIRA", "EVENTO", "OBRA", "HABITACION"];

export const COMMENT_AUTHOR_EMBED =
  "integrantes!sistema_comentarios_id_autor_fkey(nombre, apellido, avatar_url, avatar_color)";

export const normalizeCommentId = (id) => {
  if (id === null || id === undefined) return "";
  return String(id).trim();
};

export const normalizeCommentEntityType = (tipo) => {
  const value = String(tipo || "").trim().toUpperCase();
  if (value === "PROGRAMA") return "GIRA";
  return value;
};

export const getCommentEntityKey = (tipo, id) =>
  `${normalizeCommentEntityType(tipo)}_${normalizeCommentId(id)}`;

export const commentLecturaTipos = (tipo) => {
  const normalized = normalizeCommentEntityType(tipo);
  return normalized === "GIRA" ? ["GIRA", "PROGRAMA"] : [normalized];
};

export const buildCommentLecturaRows = (userId, tipo, id, lastReadAt) =>
  commentLecturaTipos(tipo).map((entidad_tipo) => ({
    user_id: userId,
    entidad_tipo,
    entidad_id: normalizeCommentId(id),
    last_read_at: lastReadAt,
  }));

export const sameCommentUserId = (a, b) =>
  normalizeCommentId(a) !== "" &&
  normalizeCommentId(a) === normalizeCommentId(b);

export const mentionIdsInclude = (etiquetados, userId) => {
  if (!Array.isArray(etiquetados) || userId == null) return false;
  return etiquetados.some((id) => sameCommentUserId(id, userId));
};

export const formatMentionTag = (user) => {
  const nombre = String(user?.nombre || "").trim();
  const apellido = String(user?.apellido || "").trim();
  return `@${[nombre, apellido].filter(Boolean).join(" ")}`;
};

export const formatPersonName = (user) =>
  [user?.nombre, user?.apellido].filter(Boolean).join(" ").trim();

const isMentionBoundary = (char) => !char || /[\s.,;:!?()[\]{}'"«»]/.test(char);

const userAliasEntries = (users) => {
  const list = Array.isArray(users) ? users : [];
  const firstNameCount = new Map();
  const lastNameCount = new Map();

  list.forEach((user) => {
    const first = normalizeForSearch(String(user?.nombre || "").trim().split(/\s+/)[0]);
    const last = normalizeForSearch(user?.apellido);
    if (first) firstNameCount.set(first, (firstNameCount.get(first) || 0) + 1);
    if (last) lastNameCount.set(last, (lastNameCount.get(last) || 0) + 1);
  });

  const aliases = [];
  list.forEach((user) => {
    if (user?.id == null) return;
    const nombre = String(user.nombre || "").trim();
    const apellido = String(user.apellido || "").trim();
    const full = [nombre, apellido].filter(Boolean).join(" ");
    const compact = `${nombre}${apellido}`.replace(/\s+/g, "");
    const push = (label) => {
      const norm = normalizeForSearch(label);
      if (norm) aliases.push({ id: user.id, label, norm, user });
    };
    push(full);
    if (compact && compact !== full) push(compact);
    const firstToken = String(nombre || "").trim().split(/\s+/)[0];
    const first = normalizeForSearch(firstToken);
    if (first && firstNameCount.get(first) === 1) push(firstToken);
    const last = normalizeForSearch(apellido);
    if (last && last.length >= 4 && lastNameCount.get(last) === 1) {
      push(apellido);
    }
  });

  aliases.sort((a, b) => b.norm.length - a.norm.length);
  return aliases;
};

export const extractMentionIds = (text, users) => {
  const source = String(text || "");
  const aliases = userAliasEntries(users);
  const ids = [];
  const seen = new Set();
  let index = 0;

  while (index < source.length) {
    const at = source.indexOf("@", index);
    if (at < 0) break;
    const rest = source.slice(at + 1);
    const restNorm = normalizeForSearch(rest);
    const match = aliases.find((alias) => {
      if (!restNorm.startsWith(alias.norm)) return false;
      const next = restNorm[alias.norm.length];
      return isMentionBoundary(next);
    });
    if (match && !seen.has(normalizeCommentId(match.id))) {
      seen.add(normalizeCommentId(match.id));
      ids.push(match.id);
    }
    index = at + 1;
  }

  return ids;
};

export const splitMentionSegments = (text, users) => {
  const source = String(text || "");
  const aliases = userAliasEntries(users);
  const segments = [];
  let cursor = 0;

  while (cursor < source.length) {
    const at = source.indexOf("@", cursor);
    if (at < 0) {
      segments.push({ type: "text", value: source.slice(cursor) });
      break;
    }
    if (at > cursor) {
      segments.push({ type: "text", value: source.slice(cursor, at) });
    }
    const rest = source.slice(at + 1);
    const restNorm = normalizeForSearch(rest);
    const match = aliases.find((alias) => {
      if (!restNorm.startsWith(alias.norm)) return false;
      const next = restNorm[alias.norm.length];
      return isMentionBoundary(next);
    });
    if (!match) {
      segments.push({ type: "text", value: "@" });
      cursor = at + 1;
      continue;
    }
    const rawLen = consumeAliasLength(rest, match.norm);
    segments.push({
      type: "mention",
      value: `@${rest.slice(0, rawLen)}`,
      user: match.user,
    });
    cursor = at + 1 + rawLen;
  }

  return segments.filter((segment) => segment.value);
};

const consumeAliasLength = (raw, aliasNorm) => {
  let taken = 0;
  let built = "";
  while (taken < raw.length && normalizeForSearch(built) !== aliasNorm) {
    built += raw[taken];
    taken += 1;
  }
  return taken || aliasNorm.length;
};

export const mentionQueryFromText = (text) => {
  const value = String(text || "");
  const at = value.lastIndexOf("@");
  if (at < 0) return null;
  if (at > 0 && !/\s/.test(value[at - 1])) return null;
  const query = value.slice(at + 1);
  if (query.includes("\n")) return null;
  return query;
};

export const filterUsersForMention = (users, query) => {
  const list = Array.isArray(users) ? users : [];
  const q = String(query || "").trim();
  if (!q) return list.slice(0, 12);
  const tokens = splitSearchTokens(q);
  return list
    .filter((user) => {
      const words = normalizeForSearch(
        `${user?.nombre || ""} ${user?.apellido || ""}`,
      )
        .split(/\s+/)
        .filter(Boolean);
      return tokens.every((token) =>
        words.some((word) => word.startsWith(token)),
      );
    })
    .slice(0, 12);
};

export const insertMentionAtQuery = (text, user) => {
  const value = String(text || "");
  const at = value.lastIndexOf("@");
  if (at < 0) return `${value}${formatMentionTag(user)} `;
  return `${value.slice(0, at)}${formatMentionTag(user)} `;
};

export const collectDescendantIds = (comments, rootId) => {
  const list = Array.isArray(comments) ? comments : [];
  const ids = [rootId];
  const queue = [rootId];
  while (queue.length) {
    const current = queue.shift();
    list.forEach((comment) => {
      if (
        comment?.parent_id === current &&
        !ids.includes(comment.id)
      ) {
        ids.push(comment.id);
        queue.push(comment.id);
      }
    });
  }
  return ids;
};

const attachChildren = (comments) => {
  const map = {};
  const roots = [];
  comments.forEach((comment) => {
    map[comment.id] = { ...comment, children: [] };
  });
  comments.forEach((comment) => {
    const node = map[comment.id];
    if (comment.parent_id && map[comment.parent_id]) {
      map[comment.parent_id].children.push(node);
    } else {
      roots.push(node);
    }
  });
  return roots;
};

const flattenTree = (node, acc = []) => {
  acc.push(node);
  (node.children || []).forEach((child) => flattenTree(child, acc));
  return acc;
};

export const buildTopicThreads = (comments) => {
  const list = Array.isArray(comments) ? comments : [];
  return attachChildren(list).map((root) => {
    const messages = flattenTree(root).map(({ children, ...msg }) => msg);
    return {
      key: `msg_${root.id}`,
      rootId: root.id,
      root,
      messages,
      tree: root,
      lastMessage: messages[messages.length - 1] || root,
    };
  });
};

export const buildEntityReadMap = (readings) => {
  const map = {};
  (readings || []).forEach((row) => {
    const key = getCommentEntityKey(row.entidad_tipo, row.entidad_id);
    const prev = map[key];
    if (!prev || new Date(row.last_read_at) > new Date(prev)) {
      map[key] = row.last_read_at;
    }
  });
  return map;
};

export const getThreadLastReadAt = (thread, lastReadMap) => {
  const root = thread?.root || thread?.messages?.[0] || thread;
  const key = getCommentEntityKey(root?.entidad_tipo, root?.entidad_id);
  return lastReadMap?.[key] ? new Date(lastReadMap[key]) : new Date(0);
};

export const isCommentUnread = (comment, lastReadAt, userId) => {
  if (!comment?.created_at) return false;
  if (sameCommentUserId(comment.id_autor, userId)) return false;
  return new Date(comment.created_at) > lastReadAt;
};

export const threadHasUnread = (thread, lastReadMap, userId) => {
  const lastReadAt = getThreadLastReadAt(thread, lastReadMap);
  return (thread.messages || []).some((msg) =>
    isCommentUnread(msg, lastReadAt, userId),
  );
};

export const threadHasUnreadMention = (thread, lastReadMap, userId) => {
  const lastReadAt = getThreadLastReadAt(thread, lastReadMap);
  return (thread.messages || []).some(
    (msg) =>
      mentionIdsInclude(msg.etiquetados, userId) &&
      isCommentUnread(msg, lastReadAt, userId),
  );
};

export const threadMentionsUser = (thread, userId) =>
  (thread.messages || []).some((msg) =>
    mentionIdsInclude(msg.etiquetados, userId),
  );

export const threadIsMine = (thread, userId) =>
  (thread.messages || []).some((msg) =>
    sameCommentUserId(msg.id_autor, userId),
  );

export const countUnreadCommentThreads = (comments, readings, userId) => {
  const lastReadMap = buildEntityReadMap(readings);
  const threads = buildTopicThreads(comments);
  let total = 0;
  let mentioned = 0;
  threads.forEach((thread) => {
    if (!threadHasUnread(thread, lastReadMap, userId)) return;
    total += 1;
    if (threadHasUnreadMention(thread, lastReadMap, userId)) mentioned += 1;
  });
  return { total, mentioned };
};

export const threadSearchParts = (thread) => {
  const root = thread.root || {};
  const authors = (thread.messages || []).map((msg) =>
    formatPersonName(msg.integrantes),
  );
  const bodies = (thread.messages || []).map((msg) => msg.contenido);
  return [
    root.nombre_gira,
    root.nomenclador,
    root.contexto,
    root.entidad_tipo,
    ...authors,
    ...bodies,
  ];
};

export const threadMatchesSearch = (thread, query) =>
  matchesMultiTokenSearch(threadSearchParts(thread), query);

export const sortInboxThreads = (threads, lastReadMap, userId) =>
  [...threads].sort((a, b) => {
    const mentionA = threadHasUnreadMention(a, lastReadMap, userId) ? 1 : 0;
    const mentionB = threadHasUnreadMention(b, lastReadMap, userId) ? 1 : 0;
    if (mentionA !== mentionB) return mentionB - mentionA;
    const unreadA = threadHasUnread(a, lastReadMap, userId) ? 1 : 0;
    const unreadB = threadHasUnread(b, lastReadMap, userId) ? 1 : 0;
    if (unreadA !== unreadB) return unreadB - unreadA;
    return (
      new Date(b.lastMessage?.created_at || 0) -
      new Date(a.lastMessage?.created_at || 0)
    );
  });

export const commentNavigateTarget = (contextData) => {
  const tipo = normalizeCommentEntityType(contextData?.entidad_tipo);
  let view = "AGENDA";
  let subTab = null;
  if (tipo === "OBRA") view = "REPERTOIRE";
  if (tipo === "HABITACION") {
    view = "LOGISTICS";
    subTab = "rooming";
  }
  const giraId =
    contextData?.gira_id ||
    (tipo === "GIRA" ? contextData?.entidad_id : null);
  return { giraId, view, subTab, entidadTipo: tipo, entidadId: contextData?.entidad_id };
};

export const parseHiloParam = (value) => {
  const raw = String(value || "").trim();
  if (!raw) return null;
  if (/^\d+$/.test(raw)) return { kind: "message", id: raw };
  const match = raw.match(/^([A-Za-z]+)_+(.*)$/);
  if (!match) return { kind: "raw", value: raw };
  return {
    kind: "entity",
    tipo: normalizeCommentEntityType(match[1]),
    id: normalizeCommentId(match[2]),
  };
};

export const threadMatchesHilo = (thread, hilo) => {
  if (!hilo) return true;
  const root = thread.root || {};
  if (hilo.kind === "message") {
    return (
      normalizeCommentId(thread.rootId) === hilo.id ||
      (thread.messages || []).some(
        (msg) => normalizeCommentId(msg.id) === hilo.id,
      )
    );
  }
  if (hilo.kind === "entity") {
    return (
      normalizeCommentEntityType(root.entidad_tipo) === hilo.tipo &&
      normalizeCommentId(root.entidad_id) === hilo.id
    );
  }
  return true;
};

export const deadlineToneClass = (fechaLimite, resuelto) => {
  if (!fechaLimite || resuelto) {
    return "bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-600";
  }
  const date = new Date(fechaLimite);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const day = new Date(date);
  day.setHours(0, 0, 0, 0);
  if (day < today) {
    return "bg-red-100 text-red-600 border-red-200 font-bold dark:bg-red-950 dark:text-red-300 dark:border-red-800";
  }
  if (day.getTime() === today.getTime()) {
    return "bg-orange-100 text-orange-600 border-orange-200 font-bold dark:bg-orange-950 dark:text-orange-300 dark:border-orange-800";
  }
  const inThree = new Date(today);
  inThree.setDate(inThree.getDate() + 3);
  if (day < inThree) {
    return "bg-amber-100 text-amber-600 border-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800";
  }
  return "bg-indigo-50 text-indigo-600 border-indigo-200 dark:bg-indigo-950 dark:text-indigo-300 dark:border-indigo-800";
};
