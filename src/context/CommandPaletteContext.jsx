import React, { createContext, useContext, useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import {
  destinationLeavesSeating,
  requestSeatingLeave,
} from '../utils/seatingLateMailLeaveGuard';
import {
  destinationLeavesRoster,
  requestRosterMailLeave,
} from '../utils/rosterMailLeaveGuard';
import { requestConvocatoriasGruposLeave } from '../utils/convocatoriasGruposLeaveGuard';
import { useAuth } from './AuthContext'; 
import { supabase } from '../services/supabase'; 
import { canAccessMusicTranslation } from '../constants/musicTranslationAccess';
import { isConcertoStaff, musicianCanSeeConcerto } from '../utils/concertoCompeticion';
import {
  MANAGEMENT_PALETTE_ENTRIES,
  managementPaletteDestination,
} from '../constants/managementPalette';
import CommandPalette from '../components/ui/CommandPalette';
import CommandPaletteEntityOverlays from '../components/ui/CommandPaletteEntityOverlays';
import { useDebouncedCallback } from '../hooks/useDebouncedCallback';
import { fetchVisibleProgramIds } from '../hooks/useGirasList';
import {
  PALETTE_ENTITY_MIN_QUERY,
  formatObraComposerLabel,
  formatPersonLabel,
  programaPaletteLabel,
  programaSearchAliases,
  searchPaletteObras,
  searchPalettePeople,
} from '../utils/commandPaletteEntitySearch';
import {
  fetchObraProgramPresence,
  formatObraProgramPresenceLabel,
} from '../services/obraProgramHistoryService';
import { 
    IconSettings, IconMusic, IconCalendar, 
    IconUsers, IconTruck, IconFileText, IconGrid, 
    IconUser, IconUtensils, IconBed, IconLayout, IconDollarSign,
    IconTag, IconDatabase, IconInfo, IconCheckSquare, IconMegaphone,
    IconMusicNote, IconList, IconBell, IconBookOpen, IconEdit,
    IconBulb, IconSpiralNotebook, IconManagement, IconSettingsWheel,
    IconHistory, IconMap, IconClipboardCheck, IconTrophy, IconClock,
    IconMail,
    IconHotel,
    IconCar,
} from '../components/ui/Icons';

const MANAGEMENT_SECTION_ICONS = {
  venues: IconSettingsWheel,
  seating: IconHistory,
  instrumentation: IconMusicNote,
  convocatorias: IconGrid,
  servicios: IconClipboardCheck,
  ensayos: IconMusic,
  asistencia_ensayos: IconUsers,
  conciertos: IconCalendar,
  audiencia: IconUsers,
  viaticos_seguimiento: IconDollarSign,
  contrataciones: IconClipboardCheck,
  constancias: IconFileText,
  plantillas_mails: IconMail,
  modelos_logistica: IconHotel,
  combustible: IconCar,
  horas: IconClock,
};

function buildManagementPaletteCommands(navigate) {
  return MANAGEMENT_PALETTE_ENTRIES.map((entry) => {
    const IconComponent =
      entry.id === "mgmt-horas"
        ? IconClock
        : entry.slug == null
          ? IconManagement
          : MANAGEMENT_SECTION_ICONS[entry.slug] || IconManagement;
    return {
      id: entry.id,
      label: entry.label,
      aliases: entry.aliases,
      icon: <IconComponent size={14} className="text-indigo-500" />,
      section: entry.section,
      run: () => navigate(managementPaletteDestination(entry)),
    };
  });
}

const CommandPaletteContext = createContext();

export const CommandPaletteProvider = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [registeredCommands, setRegisteredCommands] = useState({});
  const [girasCommands, setGirasCommands] = useState([]);
  const [programasCatalog, setProgramasCatalog] = useState([]);
  const [canSeeConcerto, setCanSeeConcerto] = useState(false);
  const [entityActions, setEntityActions] = useState([]);
  const [isSearchingEntities, setIsSearchingEntities] = useState(false);
  const [entitySearchMode, setEntitySearchMode] = useState(null);
  const [paletteWorkId, setPaletteWorkId] = useState(null);
  const [paletteMusicianId, setPaletteMusicianId] = useState(null);
  const entitySearchGen = useRef(0); 
  
  const rawNavigate = useNavigate();
  const location = useLocation();
  const navigate = useCallback(
    (to, opts) => {
      const go = () => rawNavigate(to, opts);
      const afterRoster = () => {
        if (!destinationLeavesSeating(location, to)) {
          go();
          return;
        }
        if (requestSeatingLeave(go)) go();
      };
      const afterGrupos = () => {
        if (
          destinationLeavesRoster(location, to) &&
          !requestRosterMailLeave(afterRoster)
        ) {
          return;
        }
        afterRoster();
      };
      if (!requestConvocatoriasGruposLeave(afterGrupos)) return;
      afterGrupos();
    },
    [rawNavigate, location],
  );
  const [searchParams] = useSearchParams();
  
  const {
    user,
    isManagement,
    isAdmin,
    isEditor,
    isGuest,
    isPersonal,
    isDifusion,
    isArreglador,
    isArchivista,
    isCurador,
    role,
    roles,
  } = useAuth();

  const [isEnsembleCoordinator, setIsEnsembleCoordinator] = useState(false);

  useEffect(() => {
    if (!user) return;

    const roleGrantsCoordinator = (roles || []).some((r) =>
      ["admin", "produccion_general", "coord_general", "curador"].includes(r),
    );
    if (roleGrantsCoordinator) {
      setIsEnsembleCoordinator(true);
      return;
    }

    supabase
      .from("ensambles_coordinadores")
      .select("id", { count: "exact", head: true })
      .eq("id_integrante", user.id)
      .then(({ count }) => setIsEnsembleCoordinator(count > 0));
  }, [user, roles]);

  useEffect(() => {
    if (!user?.id || user.id === "guest-general") {
      setCanSeeConcerto(false);
      return;
    }
    if (isConcertoStaff(roles)) {
      setCanSeeConcerto(true);
      return;
    }
    let cancelled = false;
    setCanSeeConcerto(false);
    musicianCanSeeConcerto(supabase, user.id).then((ok) => {
      if (!cancelled) setCanSeeConcerto(!!ok);
    });
    return () => {
      cancelled = true;
    };
  }, [user?.id, roles]);

  // LEER PARÁMETROS DE URL
  const currentTab = searchParams.get('tab');
  const currentGiraId = searchParams.get('giraId');
  const currentView = searchParams.get('view');
  // eslint-disable-next-line no-unused-vars
  const currentSubTab = searchParams.get('subTab');

  // ===========================================================================
  // 2. CARGA GLOBAL DE GIRAS (Desde DB 'programas')
  // ===========================================================================
  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    const fetchGiras = async () => {
        try {
            const restrictToVisible =
              (role === "personal" ||
                role === "consulta_personal" ||
                role === "musico") &&
              user.id !== "guest-general" &&
              !isDifusion;

            const selectCols =
              "id, nombre_gira, nomenclador, mes_letra, fecha_desde, fecha_hasta, tipo";

            let data = [];
            if (restrictToVisible) {
              const { data: coordRows } = await supabase
                .from("ensambles_coordinadores")
                .select("id_ensamble")
                .eq("id_integrante", user.id);
              const coordinatedEnsembleIds = (coordRows || [])
                .map((row) => Number(row.id_ensamble))
                .filter(Number.isFinite);
              const ids = await fetchVisibleProgramIds(supabase, {
                integranteId: user.id,
                filterDateStart: null,
                filterDateEnd: null,
                coordinatedEnsembleIds,
                incluirAusenteConAbono: false,
              });
              if (cancelled) return;
              if (!ids.length) {
                setProgramasCatalog([]);
                setGirasCommands([]);
                return;
              }
              const CHUNK = 200;
              const rows = [];
              for (let i = 0; i < ids.length; i += CHUNK) {
                const { data: chunk, error } = await supabase
                  .from("programas")
                  .select(selectCols)
                  .in("id", ids.slice(i, i + CHUNK));
                if (error) throw error;
                rows.push(...(chunk || []));
              }
              rows.sort((a, b) =>
                String(b.fecha_desde || "").localeCompare(String(a.fecha_desde || "")),
              );
              data = rows;
            } else {
              const { data: all, error } = await supabase
                .from("programas")
                .select(selectCols)
                .order("fecha_desde", { ascending: false });
              if (error) throw error;
              data = all || [];
            }

            if (cancelled) return;

            if (data) {
                setProgramasCatalog(data);
                const cmds = data.map(gira => {
                    const year = gira.fecha_desde ? gira.fecha_desde.substring(0, 4) : '';
                    
                    return {
                        id: `goto-gira-${gira.id}`,
                        label: programaPaletteLabel(gira),
                        subtitle: year,
                        fechaDesde: gira.fecha_desde || null,
                        fechaHasta: gira.fecha_hasta || null,
                        aliases: programaSearchAliases(gira),
                        icon: <IconMusic size={14} />,
                        programType: gira.tipo || "",
                        section: 'Historial de Giras',
                        // Al cambiar de gira, preservamos la misma "pantalla"
                        // (tab/view/subTab) y solo reemplazamos `giraId`.
                        run: () => {
                          const params = new URLSearchParams(window.location.search);
                          const tab = params.get('tab');
                          const view = params.get('view');
                          
                          // Solo preservamos pantalla si ya estamos dentro de una vista de Giras.
                          if (tab === 'giras' && view && view !== 'LIST') {
                            params.set('giraId', String(gira.id));
                            return navigate(`/?${params.toString()}`);
                          }

                          // Giras del historial (fuera del filtro de fechas): abrir roster
                          // para que GirasView resuelva el programa por id y cargue la nómina.
                          const defaultView = isManagement ? 'ROSTER' : 'AGENDA';
                          return navigate(`/?tab=giras&view=${defaultView}&giraId=${gira.id}`);
                        }
                    };
                });
                setGirasCommands(cmds);
            }
        } catch (err) {
            console.error("Error cargando comandos de giras:", err);
        }
    };

    fetchGiras();
    return () => {
      cancelled = true;
    };
  }, [user, navigate, isManagement, role, isDifusion]);

  // ===========================================================================
  // 3. COMANDOS CONTEXTUALES (Dinámicos según Tab/View y ROL)
  // ===========================================================================
  const contextCommands = useMemo(() => {
      const cmds = [];

      // --- A) CONTEXTO: GIRAS ---
      if (currentTab === 'giras' && currentGiraId) {
          const gid = currentGiraId;
          
          // 3.1 Comandos COMUNES (Todos los ven)
          cmds.push(
              { 
                  id: 'gira-resumen', 
                  label: 'Gira: Dashboard / Resumen', 
                  icon: <IconGrid size={14}/>, 
                  section: 'Gira Actual', 
                  run: () => navigate(`/?tab=giras&view=RESUMEN&giraId=${gid}`) 
              },
              { 
                  id: 'gira-roster', 
                  label: 'Gira: Roster (Personas)', 
                  icon: <IconUsers size={14}/>, 
                  section: 'Gira Actual', 
                  run: () => navigate(`/?tab=giras&view=ROSTER&giraId=${gid}`) 
              }
          );

          // 3.2 Lógica bifurcada por ROL (Management vs Personal)
          if (isManagement) {
              // *** VISTA DE GESTIÓN ***
              cmds.push(
                  { 
                      id: 'gira-agenda-mgr', 
                      label: 'Gira: Agenda Detallada (Gestión)', 
                      icon: <IconCalendar size={14} className="text-red-500"/>, 
                      section: 'Gira (Gestión)', 
                      run: () => navigate(`/?tab=giras&view=AGENDA&giraId=${gid}`) 
                  },
                  { 
                      id: 'gira-repertorio-mgr', 
                      label: 'Gira: Programación y Repertorio', 
                      icon: <IconMusic size={14} className="text-red-500"/>, 
                      section: 'Gira (Gestión)', 
                      run: () => navigate(`/?tab=giras&view=REPERTOIRE&giraId=${gid}`) 
                  },
                  { 
                      id: 'gira-seating-mgr', 
                      label: 'Gira: Seating', 
                      icon: <IconLayout size={14} className="text-red-500"/>, 
                      section: 'Gira (Gestión)', 
                      run: () => navigate(`/?tab=giras&view=REPERTOIRE&giraId=${gid}&subTab=seating`) 
                  },
                  { 
                      id: 'gira-escenario-mgr', 
                      label: 'Gira: Escenario', 
                      icon: <IconLayout size={14} className="text-red-500"/>, 
                      section: 'Gira (Gestión)', 
                      run: () => navigate(`/?tab=giras&view=REPERTOIRE&giraId=${gid}&subTab=seating&seatingView=escenario`) 
                  },
                  { 
                      id: 'gira-difusion-mgr', 
                      label: 'Gira: Difusión y Prensa', 
                      icon: <IconInfo size={14} className="text-red-500"/>, 
                      section: 'Gira (Gestión)', 
                      run: () => navigate(`/?tab=giras&view=DIFUSION&giraId=${gid}`) 
                  },
                  { 
                      id: 'gira-logistics-mgr', 
                      label: 'Gira: Panel Logístico', 
                      icon: <IconTruck size={14} className="text-red-500"/>, 
                      section: 'Gira (Gestión)', 
                      run: () => navigate(`/?tab=giras&view=LOGISTICS&giraId=${gid}`) 
                  },
                  { 
                      id: 'gira-viaticos-mgr', 
                      label: 'Gira: Gestión de Viáticos', 
                      icon: <IconDollarSign size={14} className="text-red-500"/>, 
                      section: 'Gira (Gestión)', 
                      run: () => navigate(`/?tab=giras&view=LOGISTICS&giraId=${gid}&subTab=viaticos`) 
                  }
              );

              // Sub-navegación LOGÍSTICA (Solo Management)
              // Disponible desde cualquier vista dentro de la misma gira.
              cmds.push(
                  {
                      id: 'log-summary',
                      label: 'Logística > Resumen General',
                      icon: <IconGrid size={14} className="text-amber-600"/>,
                      section: 'Navegación Logística',
                      run: () => navigate(`/?tab=giras&view=LOGISTICS&giraId=${gid}&subTab=summary`)
                  },
                  {
                      id: 'log-transport',
                      label: 'Logística > Transportes',
                      icon: <IconTruck size={14} className="text-amber-600"/>,
                      section: 'Navegación Logística',
                      run: () => navigate(`/?tab=giras&view=LOGISTICS&giraId=${gid}&subTab=transporte`)
                  },
                  {
                      id: 'log-meals',
                      label: 'Logística > Comidas (Gestión)',
                      icon: <IconUtensils size={14} className="text-amber-600"/>,
                      section: 'Navegación Logística',
                      run: () => navigate(`/?tab=giras&view=LOGISTICS&giraId=${gid}&subTab=meals`)
                  },
                  {
                    id: 'log-attendance',
                    label: 'Logística > Asistencia Comidas (QR/Lista)',
                    icon: <IconCheckSquare size={14} className="text-amber-600"/>,
                    section: 'Navegación Logística',
                    run: () => navigate(`/?tab=giras&view=LOGISTICS&giraId=${gid}&subTab=attendance`)
                  },
                  {
                      id: 'log-rooming',
                      label: 'Logística > Hotelería (Rooming)',
                      icon: <IconBed size={14} className="text-amber-600"/>,
                      section: 'Navegación Logística',
                      run: () => navigate(`/?tab=giras&view=LOGISTICS&giraId=${gid}&subTab=rooming`)
                  }
              );

          } else {
              // *** VISTA PERSONAL (Músicos / Staff no admin) ***
              cmds.push(
                  { 
                      id: 'gira-agenda-personal', 
                      label: 'Mi Agenda', 
                      icon: <IconCalendar size={14} className="text-emerald-500"/>, 
                      section: 'Mi Gira', 
                      run: () => navigate(`/?tab=giras&view=AGENDA&giraId=${gid}`) 
                  },
                  { 
                      id: 'gira-parts-personal', 
                      label: 'Mis Particellas (PDFs)', 
                      icon: <IconFileText size={14} className="text-emerald-500"/>, 
                      section: 'Mi Gira', 
                      // Redirigimos a la vista de repertorio que renderiza MyPartsViewer si no es admin
                      run: () => navigate(`/?tab=giras&view=REPERTOIRE&giraId=${gid}&subTab=my_parts`) 
                  },
                  {
                      id: 'gira-meals-personal',
                      label: 'Mis Comidas (Confirmación)',
                      icon: <IconUtensils size={14} className="text-emerald-500"/>,
                      section: 'Mi Gira',
                      // Redirigimos a logística que renderiza MealsAttendancePersonal
                      run: () => navigate(`/?tab=giras&view=MEALS_PERSONAL&giraId=${gid}`)
                  }
              );
          }
      }

      // --- B) CONTEXTO: REPERTORIO ---
      if (currentTab === 'repertorio') {
          // Todos ven Obras
          cmds.push(
              {
                  id: 'rep-works',
                  label: 'Repertorio: Obras',
                  icon: <IconFileText size={14}/>,
                  section: 'Repertorio',
                  run: () => navigate('/?tab=repertorio&view=WORKS')
              }
          );
          
          // Solo Management ve configuración de Compositores/Etiquetas
          if (isManagement) {
              cmds.push(
                  {
                      id: 'rep-composers',
                      label: 'Repertorio: Gestión Compositores',
                      icon: <IconUser size={14}/>,
                      section: 'Repertorio (Admin)',
                      run: () => navigate('/?tab=repertorio&view=COMPOSERS')
                  },
                  {
                      id: 'rep-tags',
                      label: 'Repertorio: Gestión Etiquetas',
                      icon: <IconTag size={14}/>,
                      section: 'Repertorio (Admin)',
                      run: () => navigate('/?tab=repertorio&view=TAGS')
                  }
              );
          }
      }

      // --- C) CONTEXTO: ENSAMBLES ---
      if (currentTab === 'ensambles' && isManagement) {
          cmds.push(
              {
                  id: 'ens-calendar',
                  label: 'Ensambles: Calendario',
                  icon: <IconCalendar size={14}/>,
                  section: 'Ensambles',
                  run: () => navigate('/?tab=ensambles&view=CALENDAR')
              },
              {
                  id: 'ens-coord',
                  label: 'Ensambles: Coordinación',
                  icon: <IconUsers size={14}/>,
                  section: 'Ensambles',
                  run: () => navigate('/?tab=ensambles&view=COORDINATOR')
              }
          );
      }

      // --- D) CONTEXTO: USUARIOS (SOLO ADMIN) ---
      if (currentTab === 'usuarios' && isAdmin) {
          cmds.push(
              {
                  id: 'conf-users',
                  label: 'Usuarios: Gestión de cuentas',
                  icon: <IconUsers size={14}/>,
                  section: 'Administración',
                  run: () => navigate('/?tab=usuarios')
              }
          );
      }

      // Gestión (/management/*): los informes ya van en globalCommands (evitar ids duplicados).

      if (currentTab === "giras" && currentGiraId) {
        const programa = programasCatalog.find(
          (row) => String(row.id) === String(currentGiraId),
        );
        const aliases = programaSearchAliases(programa);
        return cmds.map((cmd) => ({
          ...cmd,
          scope: "gira",
          aliases: [...(cmd.aliases || []), ...aliases],
        }));
      }
      return cmds;
  }, [currentTab, currentGiraId, currentView, location.pathname, navigate, isManagement, isAdmin, isEditor, programasCatalog]);

  // ===========================================================================
  // 4. COMANDOS GLOBALES (Filtrados por Rol)
  // ===========================================================================
  const globalCommands = useMemo(() => {
    const isDirector = roles?.includes('director');
    const canAccessArreglos =
      isAdmin || isEditor || isArreglador || user?.mail === 'martin.rantucho@gmail.com';
    const canAccessDifusion =
      isAdmin || (Array.isArray(roles) && roles.includes('editor')) || isDifusion;
    const canAccessAgenda = !isGuest && (isPersonal || isEditor || isManagement);
    const canAccessRepertorio =
      !isGuest &&
      (isArchivista ||
        isEditor ||
        isManagement ||
        isArreglador ||
        isEnsembleCoordinator);
    const canAccessManual = !isGuest && (isPersonal || isEditor || isManagement);

    const cmds = [
        { 
            id: 'global-giras', 
            label: 'Ir a Panel de Giras', 
            icon: <IconMap size={14} />, 
            section: 'General', 
            run: () => navigate('/?tab=giras') 
        },
    ];

    if (isManagement || isDirector) {
      cmds.push({
        id: 'global-dashboard',
        label: 'Ir a Dashboard',
        icon: <IconSpiralNotebook size={14} />,
        section: 'General',
        run: () => navigate('/?tab=dashboard'),
      });
    }

    if (canAccessAgenda) {
      cmds.push({
        id: 'global-agenda',
        label: 'Ir a Agenda General',
        icon: <IconCalendar size={14} />,
        section: 'General',
        run: () => navigate('/?tab=agenda'),
      });
    }

    if (canAccessDifusion) {
      cmds.push({
        id: 'global-difusion',
        label: 'Ir a Difusión',
        icon: <IconMegaphone size={14} className="text-fuchsia-500" />,
        section: 'General',
        run: () => navigate('/?tab=difusion'),
      });
    }

    if (canAccessRepertorio) {
      cmds.push({
        id: 'global-repertorio',
        label: 'Ir a Repertorio',
        icon: <IconFileText size={14} />,
        section: 'General',
        run: () => navigate('/?tab=repertorio'),
      });
    }

    if (canAccessArreglos) {
      cmds.push({
        id: 'global-arreglos',
        label: 'Ir a Arreglos',
        icon: <IconMusicNote size={14} className="text-amber-600" />,
        section: 'General',
        run: () => navigate('/?tab=arreglos'),
      });
    }

    if (canAccessManual) {
      cmds.push({
        id: 'global-manual',
        label: 'Ir a Manual de Usuario',
        icon: <IconBookOpen size={14} />,
        section: 'Ayuda',
        run: () => navigate('/?tab=manual'),
      });
    }

    if (canSeeConcerto) {
      cmds.push({
        id: 'global-concerto',
        label: 'Ir a Concerto Competition',
        icon: <IconTrophy size={14} className="text-amber-600" />,
        section: 'General',
        aliases: ['competencia', 'concurso', 'competition'],
        run: () => navigate('/?tab=competition'),
      });
    }

    cmds.push({
      id: 'global-entradas',
      label: 'Ir a Entradas',
      icon: <IconTag size={14} className="text-indigo-600" />,
      section: 'General',
      run: () => navigate('/entradas'),
    });

    if (!isGuest) {
      cmds.push({
        id: 'global-feedback',
        label: 'Ir a Feedback',
        icon: <IconBulb size={14} className="text-yellow-600" />,
        section: 'Ayuda',
        run: () => navigate('/?tab=feedback'),
      });
    }

    if (isManagement) {
        cmds.push(
            {
                id: 'global-fimba',
                label: 'Ir a FIMBA',
                icon: <IconMusic size={14} className="text-[#94216D]" />,
                section: 'Gestión',
                run: () => navigate('/fimba'),
            },
            { 
                id: 'global-ensambles', 
                label: 'Ir a Ensambles', 
                icon: <IconMusic size={14} />, 
                section: 'Gestión', 
                run: () => navigate('/?tab=ensambles') 
            },
            { 
                id: 'global-musicians', 
                label: 'Ir a Personas', 
                icon: <IconUsers size={14} />, 
                section: 'Gestión', 
                run: () => navigate('/?tab=musicos') 
            },
        );

        if (!isDifusion) {
          cmds.push({
            id: 'global-data',
            label: 'Ir a Datos (Tablas)',
            icon: <IconDatabase size={14} />,
            section: 'Gestión',
            run: () => navigate('/?tab=datos'),
          });
        }

        cmds.push(
            {
              id: 'global-news',
              label: 'Ir a Comunicación',
              icon: <IconBell size={14} className="text-orange-500" />,
              section: 'Gestión',
              run: () => navigate('/?tab=news_manager'),
            },
            {
              id: 'global-manual-admin',
              label: 'Ir a Editor Manual',
              icon: <IconEdit size={14} />,
              section: 'Gestión',
              run: () => navigate('/?tab=manual_admin'),
            },
        );
    }

    if (isEnsembleCoordinator) {
      cmds.push({
        id: 'global-coordinacion',
        label: 'Ir a Coordinación',
        icon: <IconList size={14} className="text-teal-600" />,
        section: 'Gestión',
        run: () => navigate('/?tab=coordinacion'),
      });
    }

    if (isAdmin || isCurador) {
      cmds.push({
        id: 'global-curadoria',
        label: 'Ir a Curaduría',
        icon: <IconMusic size={14} className="text-purple-600" />,
        section: 'Gestión',
        run: () => navigate('/?tab=curadoria'),
      });
    }

    if (isAdmin || isEditor) {
      cmds.push(...buildManagementPaletteCommands(navigate));
    }

    if (isAdmin) {
        cmds.push({ 
            id: 'global-settings', 
            label: 'Ir a Usuarios', 
            icon: <IconSettings size={14} />, 
            section: 'Admin', 
            run: () => navigate('/?tab=usuarios') 
        });
    }

    if (canAccessMusicTranslation(user?.id)) {
        cmds.push({
            id: 'global-music-translation',
            label: 'Ir a Traducción musical (AcroForm)',
            icon: <IconMusic size={14} className="text-violet-500" />,
            section: 'Gestión',
            run: () => navigate('/?tab=music_translation'),
        });
    }

    return cmds;
  }, [
    navigate,
    isManagement,
    isAdmin,
    isEditor,
    isGuest,
    isPersonal,
    isDifusion,
    isArreglador,
    isArchivista,
    isCurador,
    isEnsembleCoordinator,
    roles,
    user?.id,
    user?.mail,
    canSeeConcerto,
  ]);

  // ===========================================================================
  // 5. COMBINACIÓN
  // ===========================================================================
  const canSearchObras = useMemo(() => {
    if (!user || isGuest) return false;
    return !!(
      isArchivista ||
      isEditor ||
      isManagement ||
      isArreglador ||
      isEnsembleCoordinator
    );
  }, [
    user,
    isGuest,
    isArchivista,
    isEditor,
    isManagement,
    isArreglador,
    isEnsembleCoordinator,
  ]);

  const canSearchPeople = useMemo(() => {
    if (!user) return false;
    const isDirector = roles?.includes("director");
    return !!(isManagement || isDirector);
  }, [user, isManagement, roles]);

  const allActions = useMemo(() => {
    const localActions = Object.values(registeredCommands).flat();
    return [
        ...contextCommands,
        ...localActions,
        ...globalCommands,
        ...girasCommands
    ];
  }, [registeredCommands, globalCommands, girasCommands, contextCommands]);

  const openWorkFromPalette = useCallback((obraId) => {
    setIsOpen(false);
    setEntitySearchMode(null);
    setPaletteMusicianId(null);
    setPaletteWorkId(obraId);
  }, []);

  const openPersonFromPalette = useCallback((integranteId) => {
    const numericId = Number(integranteId);
    if (!Number.isFinite(numericId)) return;
    setIsOpen(false);
    setEntitySearchMode(null);
    setPaletteWorkId(null);
    setPaletteMusicianId(numericId);
  }, []);

  const exitEntitySearchMode = useCallback(() => {
    entitySearchGen.current += 1;
    setEntitySearchMode(null);
    setEntityActions([]);
    setIsSearchingEntities(false);
  }, []);

  const enterEntitySearchMode = useCallback((mode) => {
    if (mode !== "obra" && mode !== "persona") return;
    entitySearchGen.current += 1;
    setEntityActions([]);
    setIsSearchingEntities(false);
    setEntitySearchMode(mode);
  }, []);

  const closePalette = useCallback(() => {
    entitySearchGen.current += 1;
    setIsOpen(false);
    setEntitySearchMode(null);
    setEntityActions([]);
    setIsSearchingEntities(false);
  }, []);

  const runEntitySearch = useCallback(
    async (rawQuery, mode, gen) => {
      if (gen !== entitySearchGen.current) return;
      const trimmed = String(rawQuery || "").trim();
      const searchObras = mode === "obra" && canSearchObras;
      const searchPeople = mode === "persona" && canSearchPeople;

      if (trimmed.length < PALETTE_ENTITY_MIN_QUERY || (!searchObras && !searchPeople)) {
        setEntityActions([]);
        setIsSearchingEntities(false);
        return;
      }

      setIsSearchingEntities(true);
      try {
        const [obras, people] = await Promise.all([
          searchObras ? searchPaletteObras(supabase, trimmed) : Promise.resolve([]),
          searchPeople ? searchPalettePeople(supabase, trimmed) : Promise.resolve([]),
        ]);
        if (gen !== entitySearchGen.current) return;

        const presenceMap = await fetchObraProgramPresence(
          supabase,
          (obras || []).map((o) => o.id),
        ).catch((err) => {
          console.warn("CommandPalette: program presence", err);
          return new Map();
        });
        if (gen !== entitySearchGen.current) return;

        const obraActions = (obras || []).map((obra) => {
          const composer = formatObraComposerLabel(obra) || "";
          const presenceLabel = formatObraProgramPresenceLabel(
            presenceMap.get(Number(obra.id)),
          );
          const subtitle = [composer, presenceLabel].filter(Boolean).join(" · ") || undefined;
          return {
            id: `obra-${obra.id}`,
            label: obra.titulo || `Obra ${obra.id}`,
            subtitle,
            obraEstado: obra.estado ?? null,
            icon: <IconMusicNote size={14} className="text-violet-500" />,
            section: "Obras",
            run: () => openWorkFromPalette(obra.id),
          };
        });

        const personActions = (people || []).map((person) => ({
          id: `persona-${person.id}`,
          label: formatPersonLabel(person),
          subtitle: person.instrumentos?.instrumento || person.condicion || undefined,
          icon: <IconUser size={14} className="text-emerald-600" />,
          section: "Personas",
          phone: String(person.telefono || "").trim(),
          mail: String(person.mail || "").trim(),
          run: () => openPersonFromPalette(person.id),
        }));

        setEntityActions([...obraActions, ...personActions]);
      } catch (err) {
        console.error("Error buscando obras/personas en la paleta:", err);
        if (gen === entitySearchGen.current) setEntityActions([]);
      } finally {
        if (gen === entitySearchGen.current) setIsSearchingEntities(false);
      }
    },
    [canSearchObras, canSearchPeople, openWorkFromPalette, openPersonFromPalette],
  );

  const debouncedEntitySearch = useDebouncedCallback(runEntitySearch, 250);

  const handlePaletteQueryChange = useCallback(
    (nextQuery, mode) => {
      const trimmed = String(nextQuery || "").trim();
      entitySearchGen.current += 1;
      const gen = entitySearchGen.current;
      const activeMode = mode === "obra" || mode === "persona" ? mode : null;
      if (!activeMode || trimmed.length < PALETTE_ENTITY_MIN_QUERY) {
        setEntityActions([]);
        setIsSearchingEntities(false);
        debouncedEntitySearch("", null, gen);
        return;
      }
      setIsSearchingEntities(true);
      debouncedEntitySearch(trimmed, activeMode, gen);
    },
    [debouncedEntitySearch],
  );

  const wasPaletteOpen = useRef(false);
  useEffect(() => {
    if (isOpen) {
      wasPaletteOpen.current = true;
      return;
    }
    if (!wasPaletteOpen.current) return;
    wasPaletteOpen.current = false;
    entitySearchGen.current += 1;
    setEntitySearchMode(null);
    setEntityActions([]);
    setIsSearchingEntities(false);
  }, [isOpen]);

  // Teclado: Ctrl/Cmd+K (principal) y Ctrl/Cmd+Shift+K (respaldo si el navegador se queda con Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsOpen(prev => !prev);
      }
    };

    // 2. Manejo de Evento Personalizado (Desde el Trigger)
    const handleCustomOpen = () => {
      setIsOpen(true);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('open-command-palette', handleCustomOpen); // <--- NUEVO LISTENER

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('open-command-palette', handleCustomOpen); // <--- LIMPIEZA
    };
  }, []);

  const registerCommands = (id, commands) => {
    setRegisteredCommands(prev => ({ ...prev, [id]: commands }));
  };

  const unregisterCommands = (id) => {
    setRegisteredCommands(prev => {
      const newState = { ...prev };
      delete newState[id];
      return newState;
    });
  };

  return (
    <CommandPaletteContext.Provider value={{ registerCommands, unregisterCommands, setIsOpen }}>
      {children}
      <CommandPalette 
        isOpen={isOpen} 
        onClose={closePalette} 
        actions={allActions}
        canSearchPeople={canSearchPeople}
        canSearchObras={canSearchObras}
        entityActions={entityActions}
        isSearchingEntities={isSearchingEntities}
        searchMode={entitySearchMode}
        onExitSearchMode={exitEntitySearchMode}
        onSearchModeChange={enterEntitySearchMode}
        onQueryChange={handlePaletteQueryChange}
      />
      <CommandPaletteEntityOverlays
        workId={paletteWorkId}
        musicianId={paletteMusicianId}
        onCloseWork={() => setPaletteWorkId(null)}
        onCloseMusician={() => setPaletteMusicianId(null)}
      />
    </CommandPaletteContext.Provider>
  );
};

export const useCommandPalette = (commands = []) => {
  const { registerCommands, unregisterCommands, setIsOpen } = useContext(CommandPaletteContext);
  // Identificador único para este hook
  const id = useMemo(() => Math.random().toString(36).substr(2, 9), []);

  useEffect(() => {
    if (commands.length > 0) registerCommands(id, commands);
    return () => unregisterCommands(id);
  }, [id, commands]);

  return { openPalette: () => setIsOpen(true) };
};