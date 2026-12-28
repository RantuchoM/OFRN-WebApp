import {
  buildEntityReadMap,
  buildTopicThreads,
  collectDescendantIds,
  countUnreadCommentThreads,
  extractMentionIds,
  parseHiloParam,
  threadHasUnread,
  threadMatchesHilo,
} from "./commentThreads.js";

const assert = (cond, msg) => {
  if (!cond) throw new Error(msg);
};

const users = [
  { id: 10, nombre: "Marko Andro", apellido: "Santelices Skorin" },
  { id: 11, nombre: "Ariel", apellido: "Campos" },
  { id: 12, nombre: "Leonardo", apellido: "Spelzini" },
];

assert(
  extractMentionIds("@marko revisar contrafagot", users).includes(10),
  "detecta @marko unico",
);
assert(
  extractMentionIds("@Ariel Campos confirmar furgon", users).includes(11),
  "detecta nombre completo",
);
assert(
  extractMentionIds("@LeonardoSpelzini ensayo", users).includes(12),
  "detecta tag compacto legado",
);

const comments = [
  { id: 1, parent_id: null, contenido: "tema A", created_at: "2026-01-01" },
  { id: 2, parent_id: 1, contenido: "resp A", created_at: "2026-01-02" },
  { id: 3, parent_id: 2, contenido: "nieto A", created_at: "2026-01-03" },
  { id: 4, parent_id: null, contenido: "tema B", created_at: "2026-01-04" },
];

const threads = buildTopicThreads(comments);
assert(threads.length === 2, "dos temas raiz");
assert(collectDescendantIds(comments, 1).join(",") === "1,2,3", "arbol completo");

const counts = countUnreadCommentThreads(
  [
    {
      id: 1,
      parent_id: null,
      entidad_tipo: "GIRA",
      entidad_id: "208",
      id_autor: 11,
      etiquetados: [10],
      created_at: "2026-12-21T12:00:00Z",
    },
  ],
  [],
  10,
);
assert(counts.total === 1 && counts.mentioned === 1, "cuenta hilos y menciones");

const mixedReads = buildEntityReadMap([
  {
    entidad_tipo: "PROGRAMA",
    entidad_id: "6",
    last_read_at: "2026-01-29T21:57:38Z",
  },
  {
    entidad_tipo: "GIRA",
    entidad_id: "6",
    last_read_at: "2026-12-28T11:56:44Z",
  },
]);
assert(
  mixedReads.GIRA_6 === "2026-12-28T11:56:44Z",
  "PROGRAMA y GIRA conservan la lectura mas reciente",
);
assert(
  !threadHasUnread(
    {
      root: { entidad_tipo: "GIRA", entidad_id: "6" },
      messages: [
        {
          id_autor: 11,
          created_at: "2026-02-05T12:17:42Z",
        },
      ],
    },
    mixedReads,
    10,
  ),
  "lectura GIRA reciente gana sobre PROGRAMA viejo",
);

const hilo = parseHiloParam("GIRA_208");
assert(hilo.kind === "entity" && hilo.id === "208", "parsea hilo de entidad");
assert(
  threadMatchesHilo(
    { rootId: 1, root: { entidad_tipo: "GIRA", entidad_id: "208" }, messages: [] },
    hilo,
  ),
  "filtra por entidad",
);

console.log("commentThreads.check: ok");
