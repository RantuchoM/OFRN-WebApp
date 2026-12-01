/**
 * Clasifica palabras clave del repertorio (Académico / Popular + específicos).
 * Lee scripts/_all_obras_catalog.json y escribe:
 *   - scripts/_tag_proposals.json
 *   - scripts/_tag_uncertain.json
 *   - supabase/seed_obras_tags_academico_popular_sync.sql
 *
 * Uso: node scripts/classify-obras-tags.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const POPULAR_SPECIFIC = new Set([
  "Tango",
  "Folclore",
  "Folclore Fusión",
  "Jazz",
  "Jazz Fusión",
  "Afro-Cuban Jazz",
  "Bebop",
  "Pop",
  "Pop Latino",
  "Pop Rock",
  "Pop Tradicional",
  "Rock Progresivo",
  "Rock Clásico",
  "Rock Experimental",
  "Rock Nacional",
  "Hard Rock",
  "Art Rock",
  "Metal Industrial",
  "Power Ballad",
  "Bolero",
  "Balada",
  "Balada Romántica",
  "Beatles",
  "Musical",
  "Broadway",
  "Reggaeton",
  "Bahiano",
  "Ambient",
  "Freestyle",
  "Experimental",
  "Chacarera",
  "Chamamé",
  "Cueca",
  "Gato",
  "Huayno",
  "Malambo",
  "Milonga",
  "Rasguido Doble",
  "Zamba",
  "Tonada Llanera",
  "Música Folklórica Venezolana",
  "Canción",
  "Pasodoble",
]);

const ACADEMICO_FORM = new Set([
  "Sinfonía",
  "Concierto",
  "Obertura",
  "Suite",
  "Poema Sinfónico",
  "Oratorio",
  "Ballet",
  "Aria",
  "Cámara",
  "Romanza",
]);

const THEMATIC = new Set([
  "Película",
  "Videojuegos",
  "Navidad",
  "Himno",
  "Patrias",
  "Infantil",
  "Didáctico",
  "Marcha",
  "Manga",
]);

/** apellido normalizado (sin acentos, lower) -> tags específicos o bucket */
const COMPOSER_RULES = [
  // Tango
  { re: /^piazzolla\b/i, tags: ["Tango", "Popular"], conf: "high" },
  { re: /^gardel\b/i, tags: ["Tango", "Popular"], conf: "high" },
  { re: /^troilo\b/i, tags: ["Tango", "Popular"], conf: "high" },
  { re: /^pugliese\b/i, tags: ["Tango", "Popular"], conf: "high" },
  { re: /^gobbi\b/i, tags: ["Tango", "Popular"], conf: "high" },
  { re: /^salg[aá]n\b/i, tags: ["Tango", "Popular"], conf: "high" },
  { re: /^mores\b/i, tags: ["Tango", "Popular"], conf: "high" },
  { re: /^stamponi\b/i, tags: ["Tango", "Popular"], conf: "high" },
  { re: /^villoldo\b/i, tags: ["Tango", "Popular"], conf: "high" },
  { re: /^plaza\b/i, tags: ["Tango", "Popular"], conf: "high" },
  { re: /^dames\b/i, tags: ["Tango", "Popular"], conf: "high" },
  { re: /^baffa\b/i, tags: ["Tango", "Popular"], conf: "high" },
  { re: /^rol[oó]n\b/i, tags: ["Tango", "Popular"], conf: "medium" },
  { re: /^de car[oó]\b/i, tags: ["Tango", "Popular"], conf: "high" },
  { re: /^piro\b/i, tags: ["Tango", "Popular"], conf: "medium" },
  { re: /^pontier\b/i, tags: ["Tango", "Popular"], conf: "high" },
  { re: /^demare\b/i, tags: ["Tango", "Popular"], conf: "high" },
  { re: /^fresedo\b/i, tags: ["Tango", "Popular"], conf: "high" },
  { re: /^d\W*arienzo\b/i, tags: ["Tango", "Popular"], conf: "high" },
  { re: /^cafiero\b/i, tags: ["Tango", "Popular"], conf: "medium" },
  { re: /^ruggiero\b/i, tags: ["Tango", "Popular"], conf: "medium" },
  { re: /^gaito\b/i, tags: ["Tango", "Popular"], conf: "medium" },
  { re: /^retamosa\b/i, tags: ["Tango", "Popular"], conf: "medium" },
  { re: /^agri\b/i, tags: ["Tango", "Popular"], conf: "high" },

  // Folclore
  { re: /^ramirez\b/i, tags: ["Folclore", "Popular"], conf: "high" },
  { re: /^yupanqui\b/i, tags: ["Folclore", "Popular"], conf: "high" },
  { re: /^espel\b/i, tags: ["Folclore", "Popular"], conf: "high" },
  { re: /^spasiuk\b/i, tags: ["Folclore", "Popular"], conf: "high" },
  { re: /^falu\b/i, tags: ["Folclore", "Popular"], conf: "high" },
  { re: /^leguizamon\b/i, tags: ["Folclore", "Popular"], conf: "high" },
  { re: /^hechenleitner\b/i, tags: ["Folclore", "Popular"], conf: "high" },
  { re: /^fandermole\b/i, tags: ["Folclore", "Popular"], conf: "high" },
  { re: /^ayala\b/i, tags: ["Folclore", "Popular"], conf: "medium" },
  { re: /^juncos\b/i, tags: ["Folclore", "Popular"], conf: "high" },
  { re: /^perez\b/i, tags: ["Folclore", "Popular"], conf: "medium" },
  { re: /^gianneo\b/i, tags: ["Folclore", "Académico"], conf: "medium" },
  { re: /^ginastera\b/i, tags: ["Académico"], conf: "high" },
  { re: /^bragato\b/i, tags: ["Folclore", "Popular"], conf: "medium" },
  { re: /^gomez\b/i, tags: ["Folclore", "Popular"], conf: "medium" },
  { re: /^castineira de dios\b/i, tags: ["Folclore", "Popular"], conf: "medium" },
  { re: /^pignoni\b/i, tags: ["Folclore", "Popular"], conf: "medium" },
  { re: /^leon\b/i, tags: ["Folclore", "Popular"], conf: "medium" },
  { re: /^rozo\b/i, tags: ["Folclore", "Popular"], conf: "medium" },
  { re: /^nicoletti\b/i, tags: ["Folclore", "Popular"], conf: "medium" },
  { re: /^aznar\b/i, tags: ["Popular"], conf: "medium" },
  { re: /^sonoridad andina\b/i, tags: ["Folclore", "Popular"], conf: "high" },
  { re: /^el secreto\b/i, tags: ["Popular"], conf: "medium" },
  { re: /^zequinha\b|^abreu\b/i, tags: ["Popular"], conf: "high" },
  { re: /^guerra-?peixe\b/i, tags: ["Académico"], conf: "medium" },
  { re: /^marquez\b/i, tags: ["Académico"], conf: "high" },
  { re: /^gimenez\b|^giménez\b/i, tags: ["Académico"], conf: "medium" },

  // Rock / pop / jazz conocidos
  { re: /^queen\b/i, tags: ["Rock Clásico", "Popular"], conf: "high" },
  { re: /^beatles\b|^harrison\b|^lennon\b|^mccartney\b/i, tags: ["Beatles", "Popular"], conf: "high" },
  { re: /^marley\b/i, tags: ["Bahiano", "Popular"], conf: "high" },
  { re: /^fripp\b/i, tags: ["Rock Progresivo", "Popular"], conf: "high" },
  { re: /^gabriel\b.*juan|^juan gabriel/i, tags: ["Pop Latino", "Popular"], conf: "high" },
  { re: /^estefan\b/i, tags: ["Pop Latino", "Popular"], conf: "high" },
  { re: /^gillespie\b/i, tags: ["Jazz", "Popular"], conf: "high" },
  { re: /^gershwin\b/i, tags: ["Jazz", "Popular"], conf: "medium" },
  { re: /^loewe\b/i, tags: ["Musical", "Popular"], conf: "high" },
  { re: /^prada\b/i, tags: ["Popular"], conf: "high" },
  { re: /^stern\b.*nano|^nano stern/i, tags: ["Popular"], conf: "high" },
  { re: /^s[aá]nchez\b.*dami[aá]n/i, tags: ["Popular"], conf: "high" },
  { re: /^ser[uú] gir[aá]n|^giran\b/i, tags: ["Rock Nacional", "Popular"], conf: "high" },
  { re: /^tyler\b/i, tags: ["Hard Rock", "Popular"], conf: "medium" },
  { re: /^guerschberg\b|^escalandrum/i, tags: ["Jazz", "Popular"], conf: "medium" },

  // Cine
  { re: /^williams\b.*john|^john williams/i, tags: ["Película", "Académico"], conf: "high" },
  { re: /^morricone\b/i, tags: ["Película", "Académico"], conf: "high" },
  { re: /^horner\b/i, tags: ["Película", "Académico"], conf: "high" },
  { re: /^zimmer\b/i, tags: ["Película", "Popular"], conf: "high" },
  { re: /^badelt\b/i, tags: ["Película", "Popular"], conf: "high" },
  { re: /^elfman\b/i, tags: ["Película", "Popular"], conf: "high" },
  { re: /^giacchino\b/i, tags: ["Película", "Popular"], conf: "high" },
  { re: /^silvestri\b/i, tags: ["Película", "Popular"], conf: "high" },
  { re: /^powell\b.*john/i, tags: ["Película", "Popular"], conf: "medium" },
  { re: /^newman\b.*thomas|^thomas newman/i, tags: ["Película", "Popular"], conf: "medium" },

  // Himnos / patrias
  { re: /^parera\b/i, tags: ["Himno", "Académico"], conf: "high" },
  { re: /^tieri\b/i, tags: ["Himno", "Marcha", "Académico"], conf: "high" },

  // Navidad frecuentes
  { re: /^anderson\b.*leroy/i, tags: ["Navidad", "Académico"], conf: "medium" },
  { re: /^gruber\b/i, tags: ["Navidad", "Académico"], conf: "high" },
  { re: /^berlin\b.*irving/i, tags: ["Navidad", "Popular"], conf: "medium" },

  // Académicos canónicos
  { re: /^mozart\b/i, tags: ["Académico"], conf: "high" },
  { re: /^beethoven\b/i, tags: ["Académico"], conf: "high" },
  { re: /^bach\b/i, tags: ["Académico"], conf: "high" },
  { re: /^handel\b/i, tags: ["Académico"], conf: "high" },
  { re: /^haydn\b/i, tags: ["Académico"], conf: "high" },
  { re: /^mendelssohn/i, tags: ["Académico"], conf: "high" },
  { re: /^vivaldi\b/i, tags: ["Académico"], conf: "high" },
  { re: /^verdi\b/i, tags: ["Académico"], conf: "high" },
  { re: /^puccini\b/i, tags: ["Académico"], conf: "high" },
  { re: /^tchaikovsky\b|^chaikovsky\b|^tschaikowsky\b/i, tags: ["Académico"], conf: "high" },
  { re: /^schubert\b/i, tags: ["Académico"], conf: "high" },
  { re: /^wagner\b/i, tags: ["Académico"], conf: "high" },
  { re: /^dvorak\b/i, tags: ["Académico"], conf: "high" },
  { re: /^faure\b/i, tags: ["Académico"], conf: "high" },
  { re: /^glazunov\b/i, tags: ["Académico"], conf: "high" },
  { re: /^strauss\b/i, tags: ["Académico"], conf: "high" },
  { re: /^bizet\b/i, tags: ["Académico"], conf: "high" },
  { re: /^grieg\b/i, tags: ["Académico"], conf: "high" },
  { re: /^holst\b/i, tags: ["Académico"], conf: "high" },
  { re: /^elgar\b/i, tags: ["Académico"], conf: "high" },
  { re: /^ravel\b/i, tags: ["Académico"], conf: "high" },
  { re: /^brahms\b/i, tags: ["Académico"], conf: "high" },
  { re: /^bruch\b/i, tags: ["Académico"], conf: "high" },
  { re: /^chopin\b/i, tags: ["Académico"], conf: "high" },
  { re: /^schumann\b/i, tags: ["Académico"], conf: "high" },
  { re: /^debussy\b/i, tags: ["Académico"], conf: "high" },
  { re: /^mahler\b/i, tags: ["Académico"], conf: "high" },
  { re: /^bruckner\b/i, tags: ["Académico"], conf: "high" },
  { re: /^sibelius\b/i, tags: ["Académico"], conf: "high" },
  { re: /^prokofiev\b/i, tags: ["Académico"], conf: "high" },
  { re: /^shostakovich\b/i, tags: ["Académico"], conf: "high" },
  { re: /^stravinsky\b/i, tags: ["Académico"], conf: "high" },
  { re: /^bartok\b/i, tags: ["Académico"], conf: "high" },
  { re: /^saint-?saens\b/i, tags: ["Académico"], conf: "high" },
  { re: /^pachelbel\b/i, tags: ["Académico"], conf: "high" },
  { re: /^purcell\b/i, tags: ["Académico"], conf: "high" },
  { re: /^weber\b/i, tags: ["Académico"], conf: "high" },
  { re: /^lalo\b/i, tags: ["Académico"], conf: "high" },
  { re: /^massenet\b/i, tags: ["Académico"], conf: "high" },
  { re: /^berlioz\b/i, tags: ["Académico"], conf: "high" },
  { re: /^liszt\b/i, tags: ["Académico"], conf: "high" },
  { re: /^mussorgsky\b/i, tags: ["Académico"], conf: "high" },
  { re: /^rimsky/i, tags: ["Académico"], conf: "high" },
  { re: /^respighi\b/i, tags: ["Académico"], conf: "high" },
  { re: /^villa-?lobos\b/i, tags: ["Académico"], conf: "high" },
  { re: /^revueltas\b/i, tags: ["Académico"], conf: "high" },
  { re: /^monti\b/i, tags: ["Académico"], conf: "high" },
  { re: /^warlock\b/i, tags: ["Académico"], conf: "high" },
  { re: /^rossini\b/i, tags: ["Académico"], conf: "high" },
  { re: /^donizetti\b/i, tags: ["Académico"], conf: "high" },
  { re: /^bellini\b/i, tags: ["Académico"], conf: "high" },
  { re: /^gluck\b/i, tags: ["Académico"], conf: "high" },
  { re: /^telemann\b/i, tags: ["Académico"], conf: "high" },
  { re: /^corelli\b/i, tags: ["Académico"], conf: "high" },
  { re: /^albinoni\b/i, tags: ["Académico"], conf: "high" },
  { re: /^giazotto\b/i, tags: ["Académico"], conf: "high" },
  { re: /^zipoli\b/i, tags: ["Académico"], conf: "high" },
  { re: /^paganini\b/i, tags: ["Académico"], conf: "high" },
  { re: /^sarasate\b/i, tags: ["Académico"], conf: "high" },
  { re: /^wieniawski\b/i, tags: ["Académico"], conf: "high" },
  { re: /^vieuxtemps\b/i, tags: ["Académico"], conf: "high" },
  { re: /^barber\b/i, tags: ["Académico"], conf: "high" },
  { re: /^copland\b/i, tags: ["Académico"], conf: "high" },
  { re: /^bernstein\b/i, tags: ["Académico"], conf: "medium" },
  { re: /^orff\b/i, tags: ["Académico"], conf: "high" },
  { re: /^kalinnikov\b/i, tags: ["Académico"], conf: "high" },
  { re: /^gliere\b/i, tags: ["Académico"], conf: "high" },
  { re: /^de falla\b|^falla\b/i, tags: ["Académico"], conf: "high" },
  { re: /^rodrigo\b/i, tags: ["Académico"], conf: "high" },
  { re: /^ponce\b/i, tags: ["Académico"], conf: "medium" },
  { re: /^charbonnier\b/i, tags: ["Académico"], conf: "medium" },
  { re: /^alsuyet\b/i, tags: ["Académico"], conf: "medium" },
  { re: /^panizza\b/i, tags: ["Académico"], conf: "medium" },
  { re: /^picciuolo\b/i, tags: ["Académico"], conf: "medium" },
  { re: /^lema\b/i, tags: ["Académico"], conf: "medium" },
  { re: /^vaughan williams\b/i, tags: ["Académico"], conf: "high" },
  { re: /^part\b|^paert\b/i, tags: ["Académico"], conf: "high" },
  { re: /^dukas\b/i, tags: ["Académico"], conf: "high" },
  { re: /^finzi\b/i, tags: ["Académico"], conf: "high" },
  { re: /^mascagni\b/i, tags: ["Académico"], conf: "high" },
  { re: /^scriabin\b/i, tags: ["Académico"], conf: "high" },
  { re: /^nielsen\b/i, tags: ["Académico"], conf: "high" },
  { re: /^williams\b/i, tags: ["Académico"], conf: "medium" }, // Alberto Williams / catch-all after John Williams rule
  { re: /^ellington\b/i, tags: ["Jazz", "Popular"], conf: "high" },
  { re: /^armstrong\b/i, tags: ["Jazz", "Popular"], conf: "high" },
  { re: /^di capua\b|^dicapua\b/i, tags: ["Popular"], conf: "medium" },
  { re: /^tradicional\b/i, tags: ["Popular"], conf: "medium" },
  { re: /^ledezma\b/i, tags: ["Popular"], conf: "medium" },
  { re: /^vais\b/i, tags: ["Popular"], conf: "medium" },
  { re: /^calcagno\b/i, tags: ["Académico"], conf: "medium" },
  { re: /^sanchez cassataro\b/i, tags: ["Académico"], conf: "medium" },
  { re: /^fiorentino\b/i, tags: ["Académico"], conf: "medium" },
  { re: /^gold\b/i, tags: ["Popular"], conf: "medium" },
  { re: /^feldstein\b/i, tags: ["Académico"], conf: "medium" },
  { re: /^lams\b/i, tags: ["Académico"], conf: "medium" },
  { re: /^hindemith\b/i, tags: ["Académico"], conf: "high" },
  { re: /^ibert\b/i, tags: ["Académico"], conf: "high" },
  { re: /^danzi\b/i, tags: ["Académico"], conf: "high" },
  { re: /^gounod\b/i, tags: ["Académico"], conf: "high" },
  { re: /^turina\b/i, tags: ["Académico"], conf: "high" },
  { re: /^mouret\b/i, tags: ["Académico"], conf: "high" },
  { re: /^scheidt\b/i, tags: ["Académico"], conf: "high" },
  { re: /^clarke\b/i, tags: ["Académico"], conf: "high" },
  { re: /^bolzoni\b/i, tags: ["Académico"], conf: "high" },
  { re: /^gurney\b/i, tags: ["Académico"], conf: "high" },
  { re: /^borne\b/i, tags: ["Académico"], conf: "medium" },
  { re: /^ripper\b/i, tags: ["Académico"], conf: "medium" },
  { re: /^elizondo\b/i, tags: ["Académico"], conf: "medium" },
  { re: /^montero\b/i, tags: ["Académico"], conf: "medium" },
  { re: /^dal santo\b/i, tags: ["Académico"], conf: "medium" },
  { re: /^lockhart\b/i, tags: ["Académico"], conf: "medium" },
  { re: /^matos rodriguez\b|^matos rodríguez\b/i, tags: ["Tango", "Popular"], conf: "high" },
  { re: /^paez\b|^páez\b/i, tags: ["Rock Nacional", "Popular"], conf: "high" },
  { re: /^cerati\b/i, tags: ["Rock Nacional", "Popular"], conf: "high" },
  { re: /^virus\b/i, tags: ["Rock Nacional", "Popular"], conf: "high" },
  { re: /^brown\b/i, tags: ["Popular"], conf: "medium" },
  { re: /^aristimuno\b|^aristimuño\b/i, tags: ["Popular"], conf: "high" },
  { re: /^jesse y joy\b/i, tags: ["Pop Latino", "Popular"], conf: "high" },
  { re: /^duke\b/i, tags: ["Jazz", "Popular"], conf: "medium" },
  { re: /^juarez\b|^juárez\b/i, tags: ["Folclore", "Popular"], conf: "medium" },
  { re: /^moscardini\b/i, tags: ["Folclore", "Popular"], conf: "medium" },
  { re: /^gallo\b/i, tags: ["Folclore", "Popular"], conf: "medium" },
  { re: /^ferrero\b/i, tags: ["Folclore", "Popular"], conf: "medium" },
  { re: /^peralta\b/i, tags: ["Folclore", "Popular"], conf: "medium" },
  { re: /^cardenas\b|^cárdenas\b/i, tags: ["Folclore", "Popular"], conf: "medium" },
  { re: /^llamazares\b/i, tags: ["Académico"], conf: "medium" },
  { re: /^vinaya\b/i, tags: ["Académico"], conf: "medium" },
  { re: /^romano\b/i, tags: ["Académico"], conf: "medium" },
  { re: /^caruso\b/i, tags: ["Académico"], conf: "medium" },
  { re: /^rodriguez\b|^rodríguez\b/i, tags: ["Académico"], conf: "medium" },
  { re: /^mendoza y cortes\b|^mendoza y cortés\b/i, tags: ["Popular"], conf: "medium" },
  { re: /^kassmayer\b/i, tags: ["Académico"], conf: "medium" },
  { re: /^hermanos diaz\b|^diaz\b/i, tags: ["Folclore", "Popular"], conf: "medium" },
];

const TITLE_RULES = [
  { re: /\btango\b|milonga|bandone[oó]n|oblivion|libertango|adios nonino|escualo|fuga y misterio|verano porte[nñ]o|oto[nñ]o porte[nñ]o|invierno porte[nñ]o|primavera porte[nñ]a|concertango/i, tags: ["Tango", "Popular"], conf: "high" },
  { re: /\bzamba\b|chacarera|chamam[eé]|malambo|cueca|huayno|\bgato\b|vidala|baguala|carnavalito|bailecito|folclor|folklor|bambuco|pollera colora|maculel/i, tags: ["Folclore", "Popular"], conf: "high" },
  { re: /\bjazz\b|bebop|swing\b/i, tags: ["Jazz", "Popular"], conf: "high" },
  { re: /\brock\b|\bmetal\b|bohemian rhapsody|neverland|queen\b|sweet child|californication|hysteria\b|spooky scare/i, tags: ["Popular"], conf: "medium" },
  { re: /\bamazing grace\b/i, tags: ["Académico"], conf: "medium" },
  { re: /\bcaravan\b|tico[- ]?tico/i, tags: ["Popular"], conf: "medium" },
  { re: /\bbolero\b/i, tags: ["Bolero", "Popular"], conf: "high" },
  { re: /\bbalada\b/i, tags: ["Balada", "Popular"], conf: "medium" },
  { re: /\breggaeton\b/i, tags: ["Reggaeton", "Popular"], conf: "high" },
  { re: /\bbroadway\b|west side story|phantom of the opera|les mis[eé]|mamma mia|musical\b/i, tags: ["Musical", "Popular"], conf: "medium" },
  { re: /\bnavidad\b|christmas|no[eë]l|villancico|jingle bell|silent night|nochebuena|adeste fideles|white christmas|dulce navidad|burrito sabanero|hallelu/i, tags: ["Navidad"], conf: "high" },
  { re: /\bpel[ií]cula|soundtrack|star wars|harry potter|jurassic|mission:?\s*impossible|indiana jones|disney|pixar|lord of the rings|game of thrones|piratas del caribe|titanic|lion king|imperial march|apollo 13|amistad\b/i, tags: ["Película"], conf: "high" },
  { re: /\bvideojuego|zelda|mario\b|final fantasy|halo\b/i, tags: ["Videojuegos", "Popular"], conf: "high" },
  { re: /\bhimno\b|anthem\b/i, tags: ["Himno"], conf: "high" },
  { re: /\bmarcha\b|\bmarch\b/i, tags: ["Marcha"], conf: "medium" },
  { re: /\binfantil\b|niñ[oa]|kids\b|children/i, tags: ["Infantil"], conf: "medium" },
  { re: /\bdid[aá]ctic/i, tags: ["Didáctico"], conf: "high" },
  { re: /\bsinfon[ií]a\b|symphony\b/i, tags: ["Sinfonía", "Académico"], conf: "high" },
  { re: /\bconcierto\b|concerto\b/i, tags: ["Concierto", "Académico"], conf: "high" },
  { re: /\bobertura\b|ouverture\b|overture\b/i, tags: ["Obertura", "Académico"], conf: "high" },
  { re: /\bsuite\b/i, tags: ["Suite", "Académico"], conf: "high" },
  { re: /\bpoema sinf[oó]nico\b|tone poem\b/i, tags: ["Poema Sinfónico", "Académico"], conf: "high" },
  { re: /\bballet\b/i, tags: ["Ballet", "Académico"], conf: "high" },
  { re: /\boratorio\b|oratorio\b/i, tags: ["Oratorio", "Académico"], conf: "high" },
  { re: /\baria\b|\barie\b/i, tags: ["Aria", "Académico"], conf: "medium" },
  { re: /\bromanza\b|romance\b/i, tags: ["Romanza", "Académico"], conf: "medium" },
  { re: /\bcuarteto de cuerdas\b|string quartet\b|quinteto de cuerdas\b|tr[ií]o de cuerdas\b|c[aá]mara\b/i, tags: ["Cámara", "Académico"], conf: "medium" },
  { re: /\bvals\b|waltz\b/i, tags: ["Vals"], conf: "medium" },
];

function stripAccents(s) {
  return String(s || "")
    .normalize("NFD")
    .replace(/\p{M}+/gu, "");
}

function splitComposers(raw) {
  return String(raw || "")
    .split("|")
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Apellido normalizado para matching (sin acentos, lower). */
function composerKey(composer) {
  const base = stripAccents(composer).toLowerCase();
  // "Apellido, Nombre" o "De Falla, Manuel"
  const comma = base.indexOf(",");
  const left = (comma >= 0 ? base.slice(0, comma) : base).trim();
  return left;
}

function existingTags(raw) {
  return new Set(
    String(raw || "")
      .split("|")
      .map((s) => s.trim())
      .filter(Boolean),
  );
}

function addAll(set, tags) {
  for (const t of tags) set.add(t);
}

function hasPopularSignal(tags) {
  for (const t of tags) if (POPULAR_SPECIFIC.has(t) || t === "Popular") return true;
  return false;
}

function hasAcademicoSignal(tags) {
  for (const t of tags) if (ACADEMICO_FORM.has(t) || t === "Académico") return true;
  return false;
}

function resolveUmbrella(proposed) {
  const tags = new Set(proposed);
  const pop = hasPopularSignal(tags);
  const aca = hasAcademicoSignal(tags);
  // Excluyentes por defecto
  if (pop && aca) {
    // Híbridos justificados: Película+Académico, Ginastera Folclore+Académico
    if (tags.has("Película") || tags.has("Folclore") || tags.has("Navidad") || tags.has("Himno")) {
      // keep both only if explicitly both already; else prefer specific combo
      if (tags.has("Folclore") && tags.has("Académico")) {
        tags.delete("Popular");
      } else if (tags.has("Película") && tags.has("Académico")) {
        tags.delete("Popular");
      } else if (tags.has("Navidad") || tags.has("Himno")) {
        // keep Académico if form/academic composer drove it
        tags.delete("Popular");
      } else {
        tags.delete("Académico");
        tags.add("Popular");
      }
    } else {
      tags.delete("Académico");
      tags.add("Popular");
    }
  } else if (pop) {
    tags.add("Popular");
  } else if (aca) {
    tags.add("Académico");
  }
  return tags;
}

function classifyObra(obra) {
  const current = existingTags(obra.tags);
  const proposed = new Set();
  const reasons = [];
  let conf = null;

  const composers = splitComposers(obra.compositores);
  const title = `${obra.titulo || ""} ${obra.obs || ""}`;

  for (const composer of composers) {
    const key = composerKey(composer);
    const matchHaystack = `${key} | ${stripAccents(composer)}`;
    for (const rule of COMPOSER_RULES) {
      if (rule.re.test(composer) || rule.re.test(matchHaystack) || rule.re.test(key)) {
        addAll(proposed, rule.tags);
        reasons.push(`composer:${composer}→${rule.tags.join("+")}`);
        conf = conf === "high" ? "high" : rule.conf;
        break;
      }
    }
  }

  const titleNorm = stripAccents(title);
  for (const rule of TITLE_RULES) {
    if (rule.re.test(title) || rule.re.test(titleNorm)) {
      addAll(proposed, rule.tags);
      reasons.push(`title→${rule.tags.join("+")}`);
      if (!conf || (conf === "medium" && rule.conf === "high")) conf = rule.conf;
      else if (!conf) conf = rule.conf;
    }
  }

  // Backfill from existing specific tags
  if (hasPopularSignal(current)) {
    proposed.add("Popular");
    reasons.push("backfill:Popular");
    if (!conf) conf = "high";
  }
  if (hasAcademicoSignal(current)) {
    proposed.add("Académico");
    reasons.push("backfill:Académico");
    if (!conf) conf = "high";
  }

  // Thematic-only existing: try umbrella from composer/title already done;
  // if still only thematic, leave umbrella to proposed from rules.

  const resolved = resolveUmbrella(new Set([...proposed, ...[...current].filter((t) => POPULAR_SPECIFIC.has(t) || ACADEMICO_FORM.has(t) || THEMATIC.has(t) || t === "Popular" || t === "Académico" || t === "Vals")]));

  // Only propose tags not already present
  const toAdd = [...resolved].filter((t) => !current.has(t)).sort();

  // If no new tags and no current tags → uncertain (unless we intentionally leave)
  if (toAdd.length === 0 && current.size === 0) {
    return { id: obra.id, titulo: obra.titulo, compositores: obra.compositores, current: [], toAdd: [], conf: "uncertain", reasons };
  }

  if (toAdd.length === 0) {
    return null; // nothing to do
  }

  // If we only have medium/high from rules, or backfill
  if (!conf && toAdd.length) conf = "medium";
  if (current.size === 0 && toAdd.length && !reasons.some((r) => r.startsWith("composer:") || r.startsWith("title→"))) {
    return { id: obra.id, titulo: obra.titulo, compositores: obra.compositores, current: [...current], toAdd, conf: "uncertain", reasons };
  }

  return {
    id: obra.id,
    titulo: obra.titulo,
    compositores: obra.compositores,
    current: [...current].sort(),
    toAdd,
    conf: conf || "medium",
    reasons,
  };
}

function buildSql(proposals) {
  const lines = [];
  lines.push("-- Sync palabras clave repertorio: Académico / Popular + específicos");
  lines.push("-- Generado por scripts/classify-obras-tags.mjs");
  lines.push("-- Idempotente: INSERT ... WHERE NOT EXISTS");
  lines.push("BEGIN;");
  lines.push("");
  lines.push("INSERT INTO palabras_clave (tag)");
  lines.push("SELECT 'Académico' WHERE NOT EXISTS (SELECT 1 FROM palabras_clave WHERE tag = 'Académico');");
  lines.push("");

  // Collect unique tags needed
  const needed = new Set();
  for (const p of proposals) for (const t of p.toAdd) needed.add(t);
  for (const t of [...needed].sort()) {
    if (t === "Académico") continue;
    lines.push(
      `INSERT INTO palabras_clave (tag) SELECT ${sqlStr(t)} WHERE NOT EXISTS (SELECT 1 FROM palabras_clave WHERE tag = ${sqlStr(t)});`,
    );
  }
  lines.push("");

  for (const p of proposals) {
    for (const tag of p.toAdd) {
      lines.push(`INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)`);
      lines.push(`SELECT ${p.id}, pc.id FROM palabras_clave pc`);
      lines.push(`WHERE pc.tag = ${sqlStr(tag)}`);
      lines.push(`  AND NOT EXISTS (`);
      lines.push(`    SELECT 1 FROM obras_palabras_clave opc`);
      lines.push(`    WHERE opc.id_obra = ${p.id} AND opc.id_palabra_clave = pc.id`);
      lines.push(`  );`);
    }
  }

  lines.push("");
  lines.push("COMMIT;");
  return lines.join("\n");
}

function sqlStr(s) {
  return `'${String(s).replace(/'/g, "''")}'`;
}

function main() {
  const catalogPath = path.join(ROOT, "scripts/_all_obras_catalog.json");
  const catalog = JSON.parse(fs.readFileSync(catalogPath, "utf8"));

  const proposals = [];
  const uncertain = [];
  let noop = 0;

  for (const obra of catalog) {
    const result = classifyObra(obra);
    if (!result) {
      noop += 1;
      continue;
    }
    if (result.conf === "uncertain") {
      uncertain.push(result);
      continue;
    }
    if (result.toAdd.length) proposals.push(result);
  }

  const high = proposals.filter((p) => p.conf === "high");
  const medium = proposals.filter((p) => p.conf === "medium");
  const apply = [...high, ...medium];

  fs.writeFileSync(path.join(ROOT, "scripts/_tag_proposals.json"), JSON.stringify({ high, medium, applyCount: apply.length }, null, 2));
  fs.writeFileSync(path.join(ROOT, "scripts/_tag_uncertain.json"), JSON.stringify(uncertain, null, 2));

  const sql = buildSql(apply);
  const sqlPath = path.join(ROOT, "supabase/seed_obras_tags_academico_popular_sync.sql");
  fs.writeFileSync(sqlPath, sql);

  // Stats
  const tagAdds = {};
  for (const p of apply) for (const t of p.toAdd) tagAdds[t] = (tagAdds[t] || 0) + 1;

  console.log(
    JSON.stringify(
      {
        catalog: catalog.length,
        proposals: apply.length,
        high: high.length,
        medium: medium.length,
        uncertain: uncertain.length,
        noop,
        topAdds: Object.entries(tagAdds)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 20),
        sqlPath,
      },
      null,
      2,
    ),
  );
}

main();
