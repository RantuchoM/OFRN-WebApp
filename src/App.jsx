import React, {
  useState,
  useEffect,
  useLayoutEffect,
  useMemo,
  useCallback,
  useRef,
  lazy,
  Suspense,
} from "react";
import { createPortal } from "react-dom";
import {
  Routes,
  Route,
  Link,
  useSearchParams,
  useLocation,
  useNavigate,
} from "react-router-dom";
import AppNavLink from "./components/ui/AppNavLink";
import { MODE_TO_TAB } from "./utils/appNavigation";
import {
  destinationLeavesSeating,
  isModifiedClick,
  isSeatingSearch,
  requestSeatingLeave,
} from "./utils/seatingLateMailLeaveGuard";
import {
  destinationLeavesRoster,
  requestRosterMailLeave,
} from "./utils/rosterMailLeaveGuard";
import { requestUnsavedLeave } from "./utils/unsavedWork";
import { requestConvocatoriasGruposLeave } from "./utils/convocatoriasGruposLeaveGuard";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { getRolesDisplay } from "./utils/authRolesDisplay";
import { seatingApellidoNombre } from "./utils/integranteDisplayName";
import { supabase } from "./services/supabase";
import ReloadPrompt from "./components/ui/ReloadPrompt";
import PwaOrientationHint from "./components/ui/PwaOrientationHint";
import BirthdayBanner from "./components/ui/BirthdayBanner";
import GlobalRehearsalAttendanceBanner from "./components/agenda/GlobalRehearsalAttendanceBanner";
import EnsayoLocalRemindersSync from "./components/agenda/EnsayoLocalRemindersSync";
import BirthdaySidebarControl from "./components/ui/BirthdaySidebarControl";
import AppVersionSidebarControl from "./components/ui/AppVersionSidebarControl";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import NewsModal from "./components/news/NewsModal";
import FeedbackWidget from "./components/ui/FeedbackWidget";
import AIAssistant from "./components/ui/AIAssistant";
import DesktopDestroyerEasterEgg from "./components/easter-egg/DesktopDestroyerEasterEgg";
import { ManualProvider } from "./context/ManualContext";
import ManualTrigger from "./components/manual/ManualTrigger";
import { useManual } from "./context/ManualContext";
import NotificationsListener from "./components/ui/NotificationsListener";
import { Toaster } from "sonner";
import ThemeController from "./components/ui/ThemeController";
import { CommandPaletteProvider } from "./context/CommandPaletteContext";
import CommandBarTrigger from "./components/ui/CommandBarTrigger";
import { canAccessMusicTranslation } from "./constants/musicTranslationAccess";
import {
  isConcertoStaff,
  musicianCanSeeConcerto,
  systemRolesOf,
} from "./utils/concertoCompeticion";
import {
  IconLayoutDashboard,
  CuratorIcon,
  IconDownload,
  IconSettingsWheel,
  IconManagement,
  IconMap,
  IconMusic,
  IconMusicNote,
  IconTrophy,
  IconUsers,
  IconMapPin,
  IconFileText,
  IconDatabase,
  IconSettings,
  IconLogOut,
  IconCalendar,
  IconMessageCircle,
  IconMenu,
  IconX,
  IconCheck,
  IconUtensils,
  IconChevronLeft,
  IconChevronRight,
  IconSpiralNotebook,
  IconList,
  IconMessageSquare,
  IconBell,
  IconCopy,
  IconBulb,
  IconDrive,
  IconBookOpen,
  IconEdit,
  IconAlertTriangle,
  IconArrowRight,
  IconUser,
  IconEye,
  IconEyeOff,
  IconSun,
  IconMoon,
  IconBookOff,
  IconMegaphone,
  IconTag,
} from "./components/ui/Icons";
import ProfileEditModal from "./components/users/ProfileEditModal";
import ConstanciasModal from "./components/users/ConstanciasModal";
import {
  countConstanciasPendientes,
  countMisConstanciasNoVistas,
} from "./services/constanciasService";
import SearchableSelect from "./components/ui/SearchableSelect";
import { useDocumentTitle } from "./hooks/useDocumentTitle";

const LoginView = lazy(() => import("./views/LoginView/LoginView"));
const GirasView = lazy(() => import("./views/Giras/GirasView"));
const EnsemblesView = lazy(() => import("./views/Ensembles/EnsemblesView"));
const MusiciansView = lazy(() => import("./views/Musicians/MusiciansView"));
const LocationsView = lazy(() => import("./views/Locations/LocationsView"));
const RepertoireView = lazy(() => import("./views/Repertoire/RepertoireView"));
const CuradoriaView = lazy(() => import("./views/Curadoria/CuradoriaView"));
const ArreglosDashboard = lazy(() => import("./views/Arreglos/ArreglosDashboard"));
const DataView = lazy(() => import("./views/Data/DataView"));
const UsersManager = lazy(() => import("./views/Users/UsersManager"));
const AgendaGeneral = lazy(() => import("./views/Giras/AgendaGeneral"));
const GlobalCommentsViewer = lazy(
  () => import("./components/comments/GlobalCommentsViewer"),
);
const EnsembleCoordinatorView = lazy(
  () => import("./views/Ensembles/EnsembleCoordinatorView"),
);
const MealsAttendancePersonal = lazy(
  () => import("./views/Giras/MealsAttendancePersonal"),
);
const PublicLinkHandler = lazy(() => import("./views/Public/PublicLinkHandler"));
const ViaticosManual = lazy(() => import("./views/Public/ViaticosManual"));
const RendicionesManual = lazy(() => import("./views/Public/RendicionesManual"));
const ViaticosManualLayout = lazy(
  () => import("./views/Public/ViaticosManual/ViaticosManualLayout"),
);
const TransporteSCRNPage = lazy(
  () => import("./views/Public/TransporteSCRN/TransporteSCRNPage"),
);
const EntradasPage = lazy(() => import("./views/Public/Entradas/EntradasPage"));
const EntradasPdfSharePage = lazy(() => import("./views/Public/Entradas/EntradasPdfSharePage"));
const EntradasMiEntradaPage = lazy(() => import("./views/Public/Entradas/EntradasMiEntradaPage"));
const EntradasRecordarmePage = lazy(
  () => import("./views/Public/Entradas/EntradasRecordarmePage"),
);
const DashboardGeneral = lazy(() => import("./views/Dashboard/DashboardGeneral"));
const DifusionGeneral = lazy(() => import("./views/Difusion/DifusionGeneral"));
const NewsManager = lazy(() => import("./components/news/NewsManager"));
const FeedbackAdmin = lazy(() => import("./views/Feedback/FeedbackAdmin"));
const ManualIndex = lazy(() => import("./views/Manual/ManualIndex"));
const ManualAdmin = lazy(() => import("./views/Manual/ManualAdmin"));
const ManagementView = lazy(() => import("./views/Management/ManagementView"));
const MusicTranslationView = lazy(
  () => import("./views/MusicTranslation/MusicTranslationView"),
);
const ConcertoCompetitionView = lazy(
  () => import("./views/Concerto/ConcertoCompetitionView"),
);
const FimbaStaffApp = lazy(() => import("./views/Fimba/FimbaStaffApp"));
const FimbaTokenPage = lazy(() => import("./views/Fimba/FimbaTokenPage"));
const FimbaEdicionConsultaEntry = lazy(() =>
  import("./views/Fimba/FimbaEdicionConsultaEntry"),
);
const FimbaLoginPage = lazy(() => import("./views/Fimba/FimbaLoginPage"));
const ContratacionCuestionarioPage = lazy(() =>
  import("./views/Public/ContratacionCuestionarioPage"),
);
const StagePlotOfrnStandalonePage = lazy(() =>
  import("./views/Escenario/StagePlotOfrnStandalonePage"),
);

const ViewFallback = () => (
  <div className="flex h-full min-h-[200px] items-center justify-center font-bold text-slate-400 animate-pulse">
    Cargando...
  </div>
);

const LazyRoute = ({ children }) => {
  const { pathname } = useLocation();
  useDocumentTitle({ pathname, enabled: true });

  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center font-bold text-slate-400 animate-pulse">
          Cargando...
        </div>
      }
    >
      {children}
    </Suspense>
  );
};

// --- HELPER DE NORMALIZACIÓN ---
const normalizeId = (id) => {
  if (id === null || id === undefined) return "";
  return String(id).trim();
};
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      refetchOnWindowFocus: false,
    },
  },
});

const calendarSubscriptionCacheBust = () => {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
};

const appendCalendarCacheBust = (url) => {
  const sep = url.includes("?") ? "&" : "?";
  return `${url}${sep}v=${calendarSubscriptionCacheBust()}`;
};

// --- MODAL CALENDARIO ---
const CalendarSelectionModal = ({ isOpen, onClose, userId, isAdmin }) => {
  if (!isOpen || !userId) return null;

  const USER_BASE_URL =
    "webcal://muxrbuivopnawnxlcjxq.supabase.co/functions/v1/calendar-export";
  const ADMIN_BASE_URL =
    "webcal://muxrbuivopnawnxlcjxq.supabase.co/functions/v1/ics-export-admin";

  const [activeTab, setActiveTab] = useState("PERSONAL");

  const formatLinks = (webcalUrl) => {
    const httpsLink = webcalUrl;
    const googleMagicLink = `https://calendar.google.com/calendar/render?cid=${encodeURIComponent(webcalUrl)}`;
    return { webcalLink: webcalUrl, googleMagicLink, httpsLink };
  };

  const getUserLinks = (mode) => {
    let url = `${USER_BASE_URL}?uid=${userId}`;
    if (mode === "musical") url += "&mode=musical";
    else if (mode === "otros") url += "&mode=otros";
    return formatLinks(appendCalendarCacheBust(url));
  };

  const getAdminLinks = (type, mode) => {
    let url = `${ADMIN_BASE_URL}?type=${encodeURIComponent(type)}&mode=${mode}`;
    return formatLinks(appendCalendarCacheBust(url));
  };
  const BASE_URL = "https://muxrbuivopnawnxlcjxq.supabase.co/functions/v1/calendar-export";
  const handleSubscribe = (platform, category, mode, isAdminContext = false) => {
    // Construcción dinámica de URL
    let url = `${BASE_URL}?`;
    if (isAdminContext) {
      if (mode === "conciertos") {
        url += "admin=true&mode=conciertos";
      } else {
        url += `admin=true&type=${encodeURIComponent(category)}&mode=${mode}`;
      }
    } else {
      url += `uid=${userId}&mode=${category}`; // category aquí sería 'musical' o 'otros'
    }

    url = appendCalendarCacheBust(url);
    const webcalUrl = url.replace(/^https:\/\//, "webcal://");
    const { googleMagicLink } = formatLinks(webcalUrl);

    if (platform === "GOOGLE") window.open(googleMagicLink, "_blank");
    else if (platform === "IOS") window.location.href = webcalUrl;
    else if (platform === "COPY") {
      navigator.clipboard.writeText(url).then(() => alert("🔗 Enlace copiado."));
    }
  };
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50 shrink-0">
          <h3 className="font-bold text-slate-800 flex items-center gap-2">
            <IconCalendar size={20} className="text-indigo-600" />
            Sincronizar Calendario
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-slate-200 transition-colors"
          >
            <IconX size={20} />
          </button>
        </div>

        {isAdmin && (
          <div className="flex border-b border-slate-100 shrink-0">
            <button
              onClick={() => setActiveTab("PERSONAL")}
              className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider text-center transition-colors ${activeTab === "PERSONAL" ? "bg-white text-indigo-600 border-b-2 border-indigo-600" : "bg-slate-50 text-slate-400 hover:bg-slate-100"}`}
            >
              Mi Agenda
            </button>
            <button
              onClick={() => setActiveTab("ADMIN")}
              className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider text-center transition-colors ${activeTab === "ADMIN" ? "bg-white text-indigo-600 border-b-2 border-indigo-600" : "bg-slate-50 text-slate-400 hover:bg-slate-100"}`}
            >
              Master (Admin)
            </button>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          {(!isAdmin || activeTab === "PERSONAL") && (
            <div className="space-y-6">
              <p className="text-xs text-slate-500 bg-indigo-50 border border-indigo-100 p-3 rounded-lg">
                Sincroniza tus <strong>eventos asignados</strong>.
              </p>
              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <div className="px-3 py-2 text-[10px] font-black uppercase tracking-widest bg-indigo-50 text-indigo-600 border-b border-slate-100">
                  Mi Agenda
                </div>
                <div className="p-3 grid grid-cols-1 gap-2">
                  {["musical", "otros", "full"].map((cat) => (
                    <div
                      key={cat}
                      className="flex items-center justify-between group py-1"
                    >
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-700 uppercase">
                        {cat === "musical" ? (
                          <IconMusic size={14} />
                        ) : (
                          <IconCalendar size={14} />
                        )}
                        {cat}
                      </div>
                      <div className="flex gap-2 opacity-60 group-hover:opacity-100">
                        <button
                          onClick={() => handleSubscribe("GOOGLE", cat, null)}
                          className="p-1 hover:text-blue-600"
                        >
                          <IconCalendar size={14} />
                        </button>
                        <button
                          onClick={() => handleSubscribe("IOS", cat, null)}
                          className="p-1 hover:text-slate-900"
                        >
                          <IconDownload size={14} />
                        </button>
                        <button
                          onClick={() => handleSubscribe("COPY", cat, null)}
                          className="p-1 hover:text-indigo-600"
                        >
                          <IconCopy size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {isAdmin && activeTab === "ADMIN" && (
            <div className="space-y-6">
              <div className="border-2 border-indigo-200 rounded-lg overflow-hidden bg-indigo-50/40">
                <div className="px-3 py-2 text-[10px] font-black uppercase tracking-widest bg-indigo-100 text-indigo-700 border-b border-indigo-200">
                  Master — Solo Conciertos
                </div>
                <p className="px-3 pt-2 text-[11px] text-slate-600 leading-relaxed">
                  Todos los <strong>conciertos</strong> y las ventanas{" "}
                  <strong>desde–hasta</strong> de gira de Sinfónico, Ensamble y
                  Jazz Band.
                </p>
                <div className="p-3 flex justify-end gap-2">
                  <button
                    onClick={() =>
                      handleSubscribe("GOOGLE", null, "conciertos", true)
                    }
                    className="p-1.5 rounded hover:bg-indigo-100 text-slate-500 hover:text-blue-600"
                    title="Google Calendar"
                  >
                    <IconCalendar size={14} />
                  </button>
                  <button
                    onClick={() =>
                      handleSubscribe("IOS", null, "conciertos", true)
                    }
                    className="p-1.5 rounded hover:bg-indigo-100 text-slate-500 hover:text-slate-900"
                    title="Apple Calendar"
                  >
                    <IconDownload size={14} />
                  </button>
                  <button
                    onClick={() =>
                      handleSubscribe("COPY", null, "conciertos", true)
                    }
                    className="p-1.5 rounded hover:bg-indigo-100 text-slate-500 hover:text-indigo-600"
                    title="Copiar enlace"
                  >
                    <IconCopy size={14} />
                  </button>
                </div>
              </div>

              {["Sinfónico", "Ensamble", "Jazz Band"].map((type) => (
                <div
                  key={type}
                  className="border border-slate-200 rounded-lg overflow-hidden"
                >
                  <div className="px-3 py-2 text-[10px] font-black uppercase tracking-widest bg-slate-50 text-slate-600 border-b">
                    {type}
                  </div>
                  <div className="p-3 space-y-2">
                    {["musical", "logistics"].map((mode) => (
                      <div
                        key={mode}
                        className="flex items-center justify-between group"
                      >
                        <span className="text-xs font-bold text-slate-700 capitalize">
                          {mode}
                        </span>
                        <div className="flex gap-2 opacity-60 group-hover:opacity-100">
                          <button
                            onClick={() =>
                              handleSubscribe("GOOGLE", type, mode, true)
                            }
                            className="p-1 hover:text-blue-600"
                          >
                            <IconCalendar size={14} />
                          </button>
                          <button
                            onClick={() =>
                              handleSubscribe("IOS", type, mode, true)
                            }
                            className="p-1 hover:text-slate-900"
                          >
                            <IconDownload size={14} />
                          </button>
                          <button
                            onClick={() =>
                              handleSubscribe("COPY", type, mode, true)
                            }
                            className="p-1 hover:text-indigo-600"
                          >
                            <IconCopy size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// --- APP PROTEGIDA ---
const ProtectedApp = ({ initialTab }) => {
  const {
    user,
    logout,
    impersonate,
    stopImpersonating,
    isImpersonating,
    isActuallyAdmin,
    isManagement,
    isAdmin,
    isEditor,
    isPersonal,
    isGuest,
    realUser,
    isDifusion,
    isArreglador,
    isArchivista,
    isCurador,
    role,
    roles,
    availableRoles,
    currentRole,
    toggleSystemRole,
    setRoleFilterExplicit,
    setDefaultRole,
  } = useAuth();
  const userRole = currentRole || role || "";
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [orchestraList, setOrchestraList] = useState([]);

  useEffect(() => {
    if (isActuallyAdmin) {
      supabase
        .from("integrantes")
        .select("id, nombre, apellido, nombre_preferencia, apellido_preferencia, rol_sistema")
        .order("apellido")
        .then(({ data }) => setOrchestraList(data || []));
    }
  }, [isActuallyAdmin]);

  const impersonateOptions = useMemo(
    () =>
      orchestraList.map((u) => ({
        id: u.id,
        label: seatingApellidoNombre(u),
        subLabel: getRolesDisplay(u.rol_sistema),
      })),
    [orchestraList],
  );

  const handleImpersonateSelect = (id) => {
    if (!id) stopImpersonating();
    else {
      const target = orchestraList.find((u) => u.id === id);
      if (target) impersonate(target);
    }
  };

  // --- ESTADOS PARA SIDEBAR ESCRITORIO ---
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(
    () => localStorage.getItem("sidebar_collapsed") === "true",
  );
  const [isSidebarHovered, setIsSidebarHovered] = useState(false);

  // Expandido si no está colapsado o si el ratón está sobre la franja de iconos
  const isDesktopExpanded = !isSidebarCollapsed || isSidebarHovered;
  const sidebarRef = useRef(null);

  useLayoutEffect(() => {
    const el = sidebarRef.current;
    const root = document.documentElement;
    const mq = window.matchMedia("(min-width: 1024px)");

    const sync = () => {
      const width = mq.matches && el ? el.getBoundingClientRect().width : 0;
      root.style.setProperty("--app-sidebar-width", `${Math.round(width)}px`);
    };

    sync();
    const ro = el ? new ResizeObserver(sync) : null;
    if (el) ro.observe(el);
    mq.addEventListener("change", sync);
    return () => {
      ro?.disconnect();
      mq.removeEventListener("change", sync);
    };
  }, [isDesktopExpanded]);

  const toggleSidebarCollapse = () => {
    const newState = !isSidebarCollapsed;
    setIsSidebarCollapsed(newState);
    localStorage.setItem("sidebar_collapsed", newState);
  };

  // Estados unificados de UI
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [calendarModalOpen, setCalendarModalOpen] = useState(false);

  // Estado para el modal global de comentarios
  const [globalCommentsOpen, setGlobalCommentsOpen] = useState(false);

  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [constanciasModalOpen, setConstanciasModalOpen] = useState(false);
  const [constanciasBadge, setConstanciasBadge] = useState(0);
  const [userData, setUserData] = useState(null);
  const [userAvatar, setUserAvatar] = useState(null);
  const [userColor, setUserColor] = useState("#64748b");
  const [pendingFields, setPendingFields] = useState([]);

  const { toggleVisibility, showTriggers } = useManual();

  // Desplegable de selección de rol
  const [isRoleMenuOpen, setIsRoleMenuOpen] = useState(false);
  const [draftRoles, setDraftRoles] = useState(roles);
  const roleButtonRef = useRef(null);
  const [roleMenuPos, setRoleMenuPos] = useState({ top: 0, right: 16 });

  // Estado para badges de comentarios
  const [commentCounts, setCommentCounts] = useState({
    total: 0,
    mentioned: 0,
  });

  const refreshConstanciasBadge = useCallback(async () => {
    if (!user?.id) {
      setConstanciasBadge(0);
      return;
    }
    try {
      if (isAdmin || isEditor) {
        const n = await countConstanciasPendientes(supabase);
        setConstanciasBadge(n);
      } else {
        const n = await countMisConstanciasNoVistas(supabase, user.id);
        setConstanciasBadge(n);
      }
    } catch (err) {
      console.error("[constancias] badge:", err);
    }
  }, [user?.id, isAdmin, isEditor]);

  useEffect(() => {
    refreshConstanciasBadge();
    if (!user?.id) return undefined;
    const t = setInterval(refreshConstanciasBadge, 60_000);
    return () => clearInterval(t);
  }, [user?.id, refreshConstanciasBadge]);

  // --- UI SCALE & DARK MODE STATE ---
  const [uiScale, setUiScale] = useState(() =>
    parseInt(localStorage.getItem("app_ui_scale") || "100", 10),
  );

  // Inicializar estado del modo oscuro leyendo localStorage
  const [isDarkMode, setIsDarkMode] = useState(
    () => localStorage.getItem("theme_mode") === "dark",
  );

  useEffect(() => {
    document.documentElement.style.fontSize = `${uiScale}%`;
    localStorage.setItem("app_ui_scale", uiScale);
  }, [uiScale]);

  // Handler para alternar modo oscuro desde el sidebar
  const toggleDarkMode = () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);

    // Disparar evento para que ThemeController actúe
    window.dispatchEvent(
      new CustomEvent("theme-changed", {
        detail: { darkMode: newMode },
      }),
    );

    // Guardar preferencia localmente para persistencia rápida
    localStorage.setItem("theme_mode", newMode ? "dark" : "light");
  };

  // Lógica para obtener conteo de comentarios no leídos en segundo plano
  useEffect(() => {
    if (!user) return;
    const fetchCommentCounts = async () => {
      const { data: comments } = await supabase
        .from("sistema_comentarios")
        .select(
          "id, created_at, entidad_tipo, entidad_id, etiquetados, id_autor",
        )
        .eq("resuelto", false)
        .eq("deleted", false);

      if (!comments) return;

      const { data: reads } = await supabase
        .from("comentarios_lecturas")
        .select("*")
        .eq("user_id", user.id);

      const readMap = {};
      reads?.forEach((r) => {
        const key = `${r.entidad_tipo}_${normalizeId(r.entidad_id)}`;
        readMap[key] = r.last_read_at;
      });

      let total = 0;
      let mentioned = 0;

      comments.forEach((c) => {
        const key = `${c.entidad_tipo}_${normalizeId(c.entidad_id)}`;
        const lastRead = readMap[key] ? new Date(readMap[key]) : new Date(0);

        const isUnread = new Date(c.created_at) > lastRead;

        if (isUnread) {
          total++;
          if (c.etiquetados && c.etiquetados.includes(user.id)) {
            mentioned++;
          }
        }
      });
      setCommentCounts({ total, mentioned });
    };

    fetchCommentCounts();
    const interval = setInterval(fetchCommentCounts, 60000);
    return () => clearInterval(interval);
  }, [user]);

  const isDirector = userRole === "director";

  const isGuestRole = userRole === "invitado";

  const refreshMusicianData = async () => {
    if (!user?.id) return;
    const { data } = await supabase
      .from("integrantes")
      .select(
        "avatar_url, avatar_color, domicilio, link_dni_img, link_cuil, last_verified_at",
      )
      .eq("id", user.id)
      .single();

    if (data) {
      setUserData(data);
      if (data.avatar_url) setUserAvatar(data.avatar_url);
      if (data.avatar_color) setUserColor(data.avatar_color);
      if (userRole !== "invitado") {
        const missing = [];
        if (!data.domicilio) missing.push("Domicilio");
        if (!data.link_dni_img) missing.push("DNI");
        if (!data.link_cuil) missing.push("CUIL");
        setPendingFields(missing);
      }
    }
  };

  useEffect(() => {
    refreshMusicianData();
  }, [user, userRole]);

  const [isEnsembleCoordinator, setIsEnsembleCoordinator] = useState(false);
  const [catalogoInstrumentos, setCatalogoInstrumentos] = useState([]);
  const concertoStaff = isConcertoStaff(
    isImpersonating ? systemRolesOf(realUser) : roles,
  );
  const [concertoAccess, setConcertoAccess] = useState(
    concertoStaff ? "yes" : "pending",
  );

  useEffect(() => {
    if (!user) return;
    if (userRole !== "invitado") {
      supabase
        .from("instrumentos")
        .select("*")
        .order("id")
        .then(({ data }) => data && setCatalogoInstrumentos(data));
    }
    // Coordinación solo para: tabla ensambles_coordinadores o roles que la incluyen
    // Incluye 'curador' para permitir curaduría de repertorio global en todos los ensambles
    const roleGrantsCoordinator = (roles || []).some((r) =>
      ["admin", "produccion_general", "coord_general", "curador"].includes(r),
    );
    if (roleGrantsCoordinator) {
      setIsEnsembleCoordinator(true);
    } else {
      supabase
        .from("ensambles_coordinadores")
        .select("id", { count: "exact", head: true })
        .eq("id_integrante", user.id)
        .then(({ count }) => count > 0 && setIsEnsembleCoordinator(true));
    }
  }, [user, userRole, roles]);

  useEffect(() => {
    if (!user?.id || user.id === "guest-general") {
      setConcertoAccess("no");
      return;
    }
    if (concertoStaff) {
      setConcertoAccess("yes");
      return;
    }
    let cancelled = false;
    setConcertoAccess("pending");
    musicianCanSeeConcerto(supabase, user.id).then((ok) => {
      if (!cancelled) setConcertoAccess(ok ? "yes" : "no");
    });
    return () => {
      cancelled = true;
    };
  }, [user?.id, concertoStaff]);

  const tabToMode = {
    dashboard: "DASHBOARD",
    giras: "GIRAS",
    agenda: "FULL_AGENDA",
    repertorio: "REPERTOIRE",
    arreglos: "ARREGLOS",
    ensambles: "ENSAMBLES",
    musicos: "MUSICIANS",
    usuarios: "USERS",
    datos: "DATA",
    locaciones: "LOCATIONS",
    coordinacion: "COORDINACION",
    curadoria: "CURADORIA",
    news_manager: "NEWS_MANAGER",
    avisos: "COMMENTS",
    comidas: "MY_MEALS",
    feedback: "FEEDBACK_ADMIN",
    manual: "MANUAL_INDEX",
    manual_admin: "MANUAL_ADMIN",
    management: "MANAGEMENT",
    music_translation: "MUSIC_TRANSLATION",
    difusion: "DIFUSION_GENERAL",
    competition: "CONCERTO",
  };
  const modeToTab = MODE_TO_TAB;

  const currentTab = searchParams.get("tab");
  const defaultMode =
    initialTab === "management"
      ? "MANAGEMENT"
      : isPersonal
        ? "FULL_AGENDA"
        : isDifusion
          ? "GIRAS"
          : "GIRAS";
  const [mode, setMode] = useState(tabToMode[currentTab] || defaultMode);
  const [activeGiraId, setActiveGiraId] = useState(searchParams.get("giraId"));

  const currentTabParam = searchParams.get("tab");
  const currentGiraIdParam = searchParams.get("giraId");

  useEffect(() => {
    const newMode = tabToMode[currentTabParam] || defaultMode;
    setMode(newMode);

    if (newMode === "GIRAS") {
      setActiveGiraId(currentGiraIdParam);
    } else {
      setActiveGiraId(null);
    }
  }, [currentTabParam, currentGiraIdParam, defaultMode]);

  useEffect(() => {
    if (
      currentTabParam === "management" &&
      !location.pathname.startsWith("/management")
    ) {
      navigate("/management", { replace: true });
    }
  }, [currentTabParam, location.pathname, navigate]);

  const updateView = (
    newMode,
    giraId = null,
    viewParam = null,
    subTabParam = null,
  ) => {
    const apply = () => {
      if (newMode === "MANAGEMENT") {
        navigate("/management");
        setIsMobileMenuOpen(false);
        return;
      }

      const newParams = new URLSearchParams(searchParams);
      newParams.delete("vista");
      const targetTab = modeToTab[newMode];
      if (targetTab) newParams.set("tab", targetTab);
      else newParams.delete("tab");

      if (newMode === "GIRAS" && giraId) {
        newParams.set("giraId", giraId);
        if (viewParam) newParams.set("view", viewParam);
        if (subTabParam) newParams.set("subTab", subTabParam);
      } else {
        ["giraId", "view", "subTab", "vista"].forEach((p) => newParams.delete(p));
      }

      const search = newParams.toString();
      navigate({ pathname: "/", search: search ? `?${search}` : "" });
      setIsMobileMenuOpen(false);
    };

    const dest =
      newMode === "MANAGEMENT"
        ? "/management"
        : (() => {
            const newParams = new URLSearchParams(searchParams);
            newParams.delete("vista");
            const targetTab = modeToTab[newMode];
            if (targetTab) newParams.set("tab", targetTab);
            else newParams.delete("tab");
            if (newMode === "GIRAS" && giraId) {
              newParams.set("giraId", giraId);
              if (viewParam) newParams.set("view", viewParam);
              if (subTabParam) newParams.set("subTab", subTabParam);
            } else {
              ["giraId", "view", "subTab", "vista"].forEach((p) =>
                newParams.delete(p),
              );
            }
            const search = newParams.toString();
            return { pathname: "/", search: search ? `?${search}` : "" };
          })();

    const afterRoster = () => {
      if (
        isSeatingSearch(searchParams) &&
        destinationLeavesSeating(location, dest) &&
        !requestSeatingLeave(apply)
      ) {
        return;
      }
      apply();
    };

    const afterUnsaved = () => {
      if (
        destinationLeavesRoster(location, dest) &&
        !requestRosterMailLeave(afterRoster)
      ) {
        return;
      }
      afterRoster();
    };

    const afterGrupos = () => {
      if (!requestUnsavedLeave(afterUnsaved)) return;
      afterUnsaved();
    };
    if (!requestConvocatoriasGruposLeave(afterGrupos)) return;
    afterGrupos();
  };

  const allMenuItems = [
    {
      id: "DASHBOARD",
      label: "Dashboard",
      icon: <IconSpiralNotebook size={20} />,
      show: isManagement || isDirector,
    },
    {
      id: "FULL_AGENDA",
      label: "Agenda General",
      icon: <IconCalendar size={20} />,
      show: !isGuest && (isPersonal || isEditor || isManagement),
    },
    { id: "GIRAS", label: "Giras", icon: <IconMap size={20} />, show: true },
    {
      id: "DIFUSION_GENERAL",
      label: "Difusión",
      icon: <IconMegaphone size={20} />,
      show:
        isAdmin ||
        (Array.isArray(roles) && roles.includes("editor")) ||
        isDifusion,
    },
    {
      id: "ENSAMBLES",
      label: "Ensambles",
      icon: <IconMusic size={20} />,
      show: isManagement,
    },
    {
      id: "COORDINACION",
      label: "Coordinación",
      icon: <IconList size={20} />,
      show: isEnsembleCoordinator,
    },
    {
      id: "REPERTOIRE",
      label: "Repertorio",
      icon: <IconFileText size={20} />,
      show:
        !isGuest &&
        (isArchivista ||
          isEditor ||
          isManagement ||
          isArreglador ||
          isEnsembleCoordinator),
    },
    {
      id: "ARREGLOS",
      label: "Arreglos",
      icon: <IconMusicNote size={20} />,
      show: isAdmin || isEditor || isArreglador || user?.mail === "martin.rantucho@gmail.com",
    },
    {
      id: "MUSICIANS",
      label: "Personas",
      icon: <IconUsers size={20} />,
      show: isManagement || isDirector,
    },
    {
      id: "DATA",
      label: "Datos",
      icon: <IconDatabase size={20} />,
      show: isManagement && !isDifusion,
    },
    {
      id: "MANAGEMENT",
      label: "Gestión",
      icon: <IconManagement size={20} />,
      show: isAdmin || isEditor,
    },
    {
      id: "CURADORIA",
      label: "Curaduría",
      icon: <CuratorIcon size={20} />,
      show: isAdmin || isCurador,
    },
    {
      id: "NEWS_MANAGER",
      label: "Comunicación",
      icon: <IconBell size={20} />,
      show: isManagement,
    },
    {
      id: "MANUAL_INDEX",
      label: "Manual de Usuario",
      icon: <IconBookOpen size={20} />,
      show: !isGuest && (isPersonal || isEditor || isManagement),
    },
    {
      id: "MANUAL_ADMIN",
      label: "Editor Manual",
      icon: <IconEdit size={20} />,
      show: isManagement,
    },
    {
      id: "USERS",
      label: "Usuarios",
      icon: <IconSettings size={20} />,
      show: isAdmin,
    },
    {
      id: "CONCERTO",
      label: "Concerto Competition",
      icon: <IconTrophy size={20} />,
      show: concertoAccess === "yes",
    },
    {
      id: "FEEDBACK_ADMIN",
      label: "Feedback",
      icon: <IconBulb size={20} />,
      show: !isGuest,
    },
    {
      id: "MUSIC_TRANSLATION",
      label: "Traducción musical",
      icon: <IconMusicNote size={20} />,
      show: canAccessMusicTranslation(user?.id),
    },
  ];
  const visibleMenuItems = allMenuItems.filter((i) => i.show);

  const renderContent = () => {
    const commonProps = { supabase };
    switch (mode) {
      case "DASHBOARD":
        return <DashboardGeneral {...commonProps} onViewChange={updateView} />;
      case "DIFUSION_GENERAL":
        return <DifusionGeneral {...commonProps} onViewChange={updateView} />;
      case "GIRAS":
        return (
          <GirasView
            initialGiraId={activeGiraId}
            updateView={updateView}
            {...commonProps}
          />
        );
      case "NEWS_MANAGER":
        return <NewsManager {...commonProps} />;
      case "FULL_AGENDA":
        return (
          <AgendaGeneral
            onViewChange={updateView}
            onOpenRepertoire={(gid) => updateView("GIRAS", gid, "REPERTOIRE")}
            {...commonProps}
          />
        );
      case "ENSAMBLES":
        return <EnsemblesView {...commonProps} />;
      case "COORDINACION":
        return <EnsembleCoordinatorView {...commonProps} />;
      case "MUSICIANS":
        return (
          <MusiciansView
            {...commonProps}
            catalogoInstrumentos={catalogoInstrumentos}
          />
        );
      case "LOCATIONS":
        return <LocationsView {...commonProps} />;
      case "REPERTOIRE":
        if (
          isGuest ||
          !(
            isArchivista ||
            isEditor ||
            isManagement ||
            isArreglador ||
            isEnsembleCoordinator
          )
        ) {
          return (
            <div className="flex h-full items-center justify-center p-10 text-center text-slate-500">
              No tenés permiso para acceder al archivo de repertorio.
            </div>
          );
        }
        return (
          <RepertoireView
            {...commonProps}
            catalogoInstrumentos={catalogoInstrumentos}
          />
        );
      case "ARREGLOS":
        return (
          <ArreglosDashboard
            {...commonProps}
            catalogoInstrumentos={catalogoInstrumentos}
          />
        );
      case "DATA":
        return <DataView {...commonProps} />;
      case "MANAGEMENT":
        return (
          <ManagementView
            {...commonProps}
            managementSections={[
              "venues",
              "seating",
              "instrumentation",
              "convocatorias",
              "convocatorias_grupos",
              "servicios",
              "ensayos",
              "asistencia_ensayos",
              "conciertos",
              "audiencia",
              "viaticos_seguimiento",
              "contrataciones",
              "constancias",
              "plantillas_mails",
              "modelos_logistica",
            ]}
          />
        );
      case "CONCERTO":
        if (concertoAccess === "pending") return <ViewFallback />;
        if (concertoAccess !== "yes") {
          return (
            <div className="flex h-full items-center justify-center p-10 text-center text-slate-500">
              Concerto Competition no está disponible en este momento.
            </div>
          );
        }
        return <ConcertoCompetitionView {...commonProps} />;
      case "MUSIC_TRANSLATION":
        if (!canAccessMusicTranslation(user?.id)) {
          return (
            <div className="flex h-full items-center justify-center p-10 text-center text-slate-500 dark:text-slate-400">
              No tenés permiso para acceder a Traducción musical.
            </div>
          );
        }
        return <MusicTranslationView {...commonProps} />;
      case "CURADORIA":
        return <CuradoriaView {...commonProps} />;
      case "USERS":
        return <UsersManager {...commonProps} />;
      case "COMMENTS":
        return (
          <GlobalCommentsViewer
            {...commonProps}
            onNavigate={(gid, v) => updateView("GIRAS", gid, v)}
            onCountsChange={setCommentCounts}
          />
        );
      case "MY_MEALS":
        return <MealsAttendancePersonal {...commonProps} />;
      case "FEEDBACK_ADMIN":
        return <FeedbackAdmin {...commonProps} />;
      case "MANUAL_INDEX":
        return <ManualIndex {...commonProps} />;
      case "MANUAL_ADMIN":
        return <ManualAdmin {...commonProps} />;
      default:
        return <div className="p-10 text-center">Vista no encontrada</div>;
    }
  };

  useDocumentTitle({
    mode,
    searchParams,
    pathname: location.pathname,
    supabase,
    activeGiraId,
  });

  const activeManualSection = (() => {
    if (mode === "GIRAS" && activeGiraId)
      return `gira_${searchParams.get("view") || "resumen"}`;
    if (mode === "GIRAS" && !activeGiraId) return "giras_listado";
    if (mode === "MUSIC_TRANSLATION") return "music_translation";
    if (location.pathname.startsWith("/management")) return "management";
    return tabToMode[currentTab]?.toLowerCase() || "app_intro_general";
  })();

  const needsVerification =
    userData &&
    new Date(userData.last_verified_at).getFullYear() !==
      new Date().getFullYear();

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans text-slate-900">
      <NotificationsListener supabase={supabase} />
      <BirthdayBanner />

      {/* OVERLAY MÓVIL */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-[90] bg-slate-900/50 backdrop-blur-sm lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside
        ref={sidebarRef}
        id="app-sidebar"
        onMouseEnter={() => setIsSidebarHovered(true)}
        onMouseLeave={() => setIsSidebarHovered(false)}
        className={`
            fixed inset-y-0 left-0 z-[100] shrink-0 overflow-x-hidden bg-white border-r border-slate-200
            transform transition-[transform,width] duration-300 ease-in-out flex flex-col
            ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"} 
            lg:relative lg:translate-x-0 
            ${isDesktopExpanded ? "lg:w-64" : "lg:w-20"} 
        `}
      >
        <div className="p-4 border-b border-slate-100 shrink-0 flex flex-col gap-3">
          {/* Top Row: Logo & Mobile Close */}
          <div
            className={`flex items-center ${isDesktopExpanded ? "justify-between" : "justify-center"} transition-all`}
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-xl shrink-0">
                O
              </div>
              <h1
                className={`font-bold text-slate-800 text-lg transition-opacity duration-200 ${isDesktopExpanded ? "opacity-100 block" : "opacity-0 hidden lg:hidden"}`}
              >
                OFRN
              </h1>
            </div>

            <button
              onClick={() => setIsMobileMenuOpen(false)}
              className="lg:hidden p-1 text-slate-400"
            >
              <IconX size={20} />
            </button>

            <button
              type="button"
              onClick={toggleSidebarCollapse}
              className={`hidden lg:flex p-1 rounded hover:bg-slate-100 text-slate-400 ${!isDesktopExpanded ? "hidden" : ""}`}
              title={isSidebarCollapsed ? "Fijar menú expandido" : "Colapsar menú"}
            >
              {isSidebarCollapsed ? (
                <IconChevronRight size={18} />
              ) : (
                <IconChevronLeft size={18} />
              )}
            </button>
          </div>

          {/* Controls Row (MODO NOCTURNO Y ZOOM) */}
          <div
            className={`flex items-center justify-between bg-slate-50 p-1.5 rounded-xl border border-slate-200 transition-all ${isDesktopExpanded ? "opacity-100" : "opacity-0 hidden"}`}
          >
            <button
              onClick={toggleDarkMode}
              className={`p-1.5 rounded-lg transition-all flex-1 flex justify-center items-center ${isDarkMode ? "bg-slate-800 text-white" : "bg-white text-orange-500 shadow-sm"}`}
              title="Cambiar Modo"
            >
              {isDarkMode ? <IconMoon size={16} /> : <IconSun size={16} />}
            </button>

            <div className="w-px h-4 bg-slate-200 mx-2"></div>

            <BirthdaySidebarControl />

            <div className="w-px h-4 bg-slate-200 mx-2"></div>

            <AppVersionSidebarControl />

            <div className="w-px h-4 bg-slate-200 mx-2"></div>

            <div className="flex items-center gap-2 px-2 bg-white rounded-lg border border-slate-100 shadow-sm h-8">
              <button
                onClick={() => setUiScale((s) => Math.max(80, s - 5))}
                className="text-slate-400 hover:text-indigo-600 font-bold text-lg leading-none active:scale-90 transition-transform w-5 flex justify-center"
              >
                -
              </button>
              <span className="text-xs font-black text-slate-600 min-w-[3ch] text-center select-none">
                {uiScale}
              </span>
              <button
                onClick={() => setUiScale((s) => Math.min(140, s + 5))}
                className="text-slate-400 hover:text-indigo-600 font-bold text-lg leading-none active:scale-90 transition-transform w-5 flex justify-center"
              >
                +
              </button>
            </div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto overflow-x-hidden py-4 px-3 space-y-1 custom-scrollbar">
          {visibleMenuItems.map((item) => (
            <AppNavLink
              key={item.id}
              mode={item.id}
              onClick={() => setIsMobileMenuOpen(false)}
              className={`
                w-full flex items-center px-3 py-2.5 rounded-xl transition-all relative group
                ${mode === item.id ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200" : "text-slate-600 hover:bg-slate-100"}
                ${!isDesktopExpanded ? "justify-center" : "gap-3"} 
              `}
              title={!isDesktopExpanded ? item.label : ""}
            >
              <div className="shrink-0">{item.icon}</div>

              <span
                className={`text-sm font-medium whitespace-nowrap transition-all duration-200 ${isDesktopExpanded ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-4 absolute left-10 hidden"}`}
              >
                {item.label}
              </span>
            </AppNavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100 shrink-0 space-y-1">
          {isManagement && (
            <Link
              to="/fimba"
              onClick={(e) => {
                setIsMobileMenuOpen(false);
                if (isModifiedClick(e)) return;
                if (!requestUnsavedLeave(() => navigate("/fimba"))) {
                  e.preventDefault();
                  return;
                }
                const goFimba = () => {
                  if (!requestSeatingLeave(() => navigate("/fimba"))) return;
                  navigate("/fimba");
                };
                if (
                  destinationLeavesRoster(location, "/fimba") &&
                  !requestRosterMailLeave(goFimba)
                ) {
                  e.preventDefault();
                  return;
                }
                if (!requestSeatingLeave(() => navigate("/fimba"))) {
                  e.preventDefault();
                }
              }}
              className={`
              w-full flex items-center px-3 py-2.5 rounded-xl transition-all
              text-slate-600 hover:bg-pink-50 hover:text-[#94216D]
              ${!isDesktopExpanded ? "justify-center" : "gap-3"}
            `}
              title="FIMBA"
            >
              <span
                className="shrink-0 w-5 h-5 flex items-center justify-center rounded text-[13px] font-bold leading-none"
                aria-hidden
              >
                F
              </span>
              <span
                className={`text-sm font-medium whitespace-nowrap ${isDesktopExpanded ? "block" : "hidden"}`}
              >
                FIMBA
              </span>
            </Link>
          )}
          <Link
            to="/entradas"
            onClick={(e) => {
              setIsMobileMenuOpen(false);
                if (isModifiedClick(e)) return;
                if (!requestUnsavedLeave(() => navigate("/entradas"))) {
                  e.preventDefault();
                  return;
                }
                const goEntradas = () => {
                  if (!requestSeatingLeave(() => navigate("/entradas"))) return;
                  navigate("/entradas");
                };
                if (
                  destinationLeavesRoster(location, "/entradas") &&
                  !requestRosterMailLeave(goEntradas)
                ) {
                  e.preventDefault();
                  return;
                }
                if (!requestSeatingLeave(() => navigate("/entradas"))) {
                  e.preventDefault();
                }
            }}
            className={`
              w-full flex items-center px-3 py-2.5 rounded-xl transition-all
              text-slate-600 hover:bg-indigo-50 hover:text-indigo-700
              ${!isDesktopExpanded ? "justify-center" : "gap-3"}
            `}
            title="Entradas"
          >
            <IconTag size={20} className="shrink-0" />
            <span
              className={`text-sm font-medium whitespace-nowrap ${isDesktopExpanded ? "block" : "hidden"}`}
            >
              Entradas
            </span>
          </Link>
          <button
            type="button"
            onClick={logout}
            className={`w-full flex items-center px-3 py-2.5 rounded-xl text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition-colors ${!isDesktopExpanded ? "justify-center" : "gap-3"}`}
          >
            <IconLogOut size={20} className="shrink-0" />{" "}
            <span
              className={`text-sm font-medium whitespace-nowrap ${isDesktopExpanded ? "block" : "hidden"}`}
            >
              Cerrar Sesión
            </span>
          </button>
        </div>
      </aside>

      {/* MAIN */}
      <div className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <EnsayoLocalRemindersSync />
        <GlobalRehearsalAttendanceBanner />
        <header className="h-14 md:h-16 bg-white border-b border-slate-200 flex items-center justify-between px-3 md:px-4 sm:px-8 shrink-0 z-30 gap-2 md:gap-4 min-w-0 overflow-x-hidden">
          {/* 1. SECCIÓN IZQUIERDA (Logo/Título/Suplantación) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="p-1.5 -ml-1 text-slate-600 lg:hidden"
            >
              <IconMenu size={22} />
            </button>
            <CommandBarTrigger variant="icon" className="md:hidden" />
            {isActuallyAdmin && (
              <>
                <div className="hidden lg:flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
                  {isImpersonating ? (
                    <div className="flex items-center gap-2 bg-orange-500 text-black px-3 py-1.5 rounded-lg -mx-0.5 -my-0.5">
                      <span className="text-[10px] font-black uppercase tracking-tighter shrink-0">
                        Ver como…
                      </span>
                      <span className="text-xs font-bold truncate max-w-[140px]">
                        {seatingApellidoNombre(user)}
                      </span>
                      <button
                        onClick={stopImpersonating}
                        className="text-black hover:bg-black/10 font-bold text-[10px] uppercase shrink-0 px-1.5 py-0.5 rounded"
                      >
                        Salir
                      </button>
                    </div>
                  ) : (
                    <>
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter shrink-0">
                        Ver como:
                      </span>
                      <SearchableSelect
                        className="min-w-[200px] !border-0 !bg-transparent !py-0"
                        placeholder="Buscar integrante..."
                        options={impersonateOptions}
                        value=""
                        onChange={handleImpersonateSelect}
                      />
                    </>
                  )}
                </div>

                <div className="lg:hidden shrink-0">
                  {isImpersonating ? (
                    <div className="flex items-center gap-1 bg-orange-500 text-black px-2 py-1 rounded-lg">
                      <span className="text-[10px] font-black uppercase tracking-tighter shrink-0">
                        Ver como…
                      </span>
                      <span className="text-[11px] font-bold truncate max-w-[72px]">
                        {seatingApellidoNombre(user)}
                      </span>
                      <button
                        onClick={stopImpersonating}
                        className="text-black hover:bg-black/10 font-bold text-[10px] uppercase shrink-0 px-1 rounded"
                      >
                        Salir
                      </button>
                    </div>
                  ) : (
                    <SearchableSelect
                      className="w-[108px] [&>div]:!h-8 [&>div]:!text-[11px] [&>div]:!px-2 [&>div]:!rounded-lg"
                      placeholder="Ver como..."
                      options={impersonateOptions}
                      value=""
                      onChange={handleImpersonateSelect}
                    />
                  )}
                </div>
              </>
            )}
            <h2 className="text-xl font-bold text-slate-800 hidden md:block whitespace-nowrap">
              {allMenuItems.find((m) => m.id === mode)?.label || "Panel"}
            </h2>
          </div>

          {/* 2. SECCIÓN CENTRAL (BARRA DE COMANDOS) */}
          <div className="hidden md:flex flex-1 justify-center max-w-sm mx-auto px-2">
            <CommandBarTrigger className="w-full shadow-none bg-slate-50 border-slate-200 focus-within:ring-2 focus-within:ring-indigo-100 focus-within:border-indigo-400 py-1.5" />
          </div>
          {/* 3. SECCIÓN DERECHA (Acciones/Perfil) */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* BOTÓN MANUAL (MODIFICADO) */}
            <div className="flex items-center bg-slate-50 border border-slate-200 rounded-full p-0.5 md:p-1">
              <button
                onClick={toggleVisibility}
                className={`p-1 md:p-1.5 rounded-full transition-colors ${
                  !showTriggers
                    ? "text-slate-400"
                    : "text-sky-600 bg-white shadow-sm"
                }`}
                title={
                  showTriggers
                    ? "Ocultar ayudas del manual"
                    : "Mostrar ayudas del manual"
                }
              >
                {showTriggers ? (
                  // Icono Manual Tachado (Ocultar)
                  <IconEyeOff size={16} />
                ) : (
                  // Icono Manual Abierto (Mostrar)
                  <IconBookOpen size={16} />
                )}
              </button>
              {showTriggers && (
                <ManualTrigger
                  section={activeManualSection}
                  size="md"
                  className="border-0 bg-transparent text-sky-500 !p-1.5 shadow-none"
                />
              )}
            </div>

            {/* Selector de Rol de Sistema */}
            {Array.isArray(availableRoles) && availableRoles.length > 1 && (
              <div className="relative">
                <button
                  ref={roleButtonRef}
                  type="button"
                  onClick={() => {
                    setDraftRoles(roles);
                    if (!isRoleMenuOpen && roleButtonRef.current) {
                      const rect =
                        roleButtonRef.current.getBoundingClientRect();
                      setRoleMenuPos({
                        top: rect.bottom + 6,
                        right: window.innerWidth - rect.right,
                      });
                    }
                    setIsRoleMenuOpen((v) => !v);
                  }}
                  className="flex items-center gap-1 px-2 py-1 md:py-1.5 rounded-full border border-slate-200 bg-white text-[10px] md:text-[11px] font-bold text-slate-600 cursor-pointer select-none"
                >
                  <span className="uppercase tracking-wide">
                    {roles.length <= 1
                      ? roles[0] || role || "todos"
                      : `${roles[0] || role} +${roles.length - 1}`}
                  </span>
                  <span className="text-slate-400 text-xs">▾</span>
                </button>
              </div>
            )}

            <NewsModal supabase={supabase} />

            {isEditor && (
              <button
                onClick={() => setGlobalCommentsOpen(true)}
                className={`relative p-1.5 md:p-2 rounded-full transition-all duration-200 ${
                  globalCommentsOpen
                    ? "bg-indigo-50 text-indigo-600"
                    : "text-slate-500 hover:text-indigo-600 hover:bg-slate-100"
                }`}
                title="Avisos y Pendientes"
              >
                <IconMessageSquare size={20} />
                {commentCounts.total > 0 && (
                  <span className="absolute top-0 right-0 transform translate-x-1 -translate-y-1 h-4 min-w-[16px] px-1 bg-indigo-500 text-white text-[9px] font-bold flex items-center justify-center rounded-full shadow-sm border border-white z-10">
                    {commentCounts.total > 9 ? "9+" : commentCounts.total}
                  </span>
                )}
                {commentCounts.mentioned > 0 && (
                  <span className="absolute bottom-0 right-0 transform translate-x-1 translate-y-1 h-4 min-w-[16px] px-1 bg-red-500 text-white text-[9px] font-bold flex items-center justify-center rounded-full shadow-sm border border-white animate-pulse z-20">
                    @{commentCounts.mentioned}
                  </span>
                )}
              </button>
            )}

            {/* BOTÓN CALENDARIO (MODIFICADO PARA MÓVIL) */}
            <button
              onClick={() => setCalendarModalOpen(true)}
              // Se cambió 'hidden xl:flex' por 'flex' para que siempre se vea
              className="flex items-center gap-1.5 px-2.5 md:px-3 py-1 md:py-1.5 bg-indigo-50 text-indigo-600 rounded-full border border-indigo-100 font-bold text-[10px] md:text-xs hover:bg-indigo-100"
              title="Sincronizar Calendario"
            >
              <IconCalendar size={13} />
              {/* El texto se oculta en móvil para ahorrar espacio, aparece en pantallas grandes */}
              <span className="hidden xl:inline">Sincronizar</span>
            </button>

            <button
              type="button"
              onClick={() => setConstanciasModalOpen(true)}
              className="relative flex items-center gap-1.5 px-2.5 md:px-3 py-1 md:py-1.5 bg-slate-50 text-slate-700 rounded-full border border-slate-200 font-bold text-[10px] md:text-xs hover:bg-slate-100"
              title="Mis Constancias"
            >
              <IconFileText size={13} />
              <span className="hidden xl:inline">Constancias</span>
              {constanciasBadge > 0 && (
                <span className="absolute -top-1 -right-1 h-4 min-w-[16px] px-1 bg-indigo-600 text-white text-[9px] font-bold flex items-center justify-center rounded-full shadow-sm border border-white">
                  {constanciasBadge > 9 ? "9+" : constanciasBadge}
                </span>
              )}
            </button>

            <button
              onClick={() => setProfileModalOpen(true)}
              className="flex items-center gap-2 group ml-1"
            >
              {pendingFields.length > 0 && (
                <span
                  className="hidden sm:inline-flex"
                  title={`Faltan: ${pendingFields.join(", ")}`}
                >
                  <IconAlertTriangle
                    size={18}
                    className="text-orange-500 animate-pulse"
                  />
                </span>
              )}
              <div
                className="w-8 h-8 md:w-9 md:h-9 rounded-full border-2 border-white shadow-sm flex items-center justify-center overflow-hidden ring-2 ring-transparent group-hover:ring-indigo-100 transition-all"
                style={{
                  backgroundColor: userAvatar ? "transparent" : userColor,
                }}
              >
                {userAvatar ? (
                  <img
                    src={userAvatar}
                    className="w-full h-full object-cover"
                    alt="Perfil"
                  />
                ) : (
                  <IconUser size={20} className="text-white" />
                )}
              </div>
            </button>
          </div>
        </header>
        {needsVerification && (
          <div className="bg-orange-500 text-white px-4 py-2 flex items-center justify-center gap-3 text-[10px] font-black uppercase tracking-widest shrink-0">
            <IconAlertTriangle size={16} /> Verificar datos anuales
            <button
              onClick={() => setProfileModalOpen(true)}
              className="bg-white text-orange-600 px-3 py-0.5 rounded-full"
            >
              Verificar ahora
            </button>
          </div>
        )}

        <main
          key={roles.join(",") || "all"}
          className="relative min-h-0 min-w-0 flex-1 overflow-hidden bg-slate-50 print:static print:overflow-visible"
        >
          {" "}
          <Suspense fallback={<ViewFallback />}>{renderContent()}</Suspense>
          {/* MODAL GLOBAL DE COMENTARIOS */}
          {globalCommentsOpen && (
            <Suspense fallback={<ViewFallback />}>
              <GlobalCommentsViewer
              supabase={supabase}
              onClose={() => setGlobalCommentsOpen(false)}
              onNavigate={(gid, v) => {
                setGlobalCommentsOpen(false);
                updateView("GIRAS", gid, v);
              }}
              onCountsChange={setCommentCounts}
            />
            </Suspense>
          )}
        </main>
      </div>

      <ProfileEditModal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        user={user}
        supabase={supabase}
      />
      <ConstanciasModal
        isOpen={constanciasModalOpen}
        onClose={() => setConstanciasModalOpen(false)}
        user={user}
        supabase={supabase}
        isEditor={isAdmin || isEditor}
        pendientesGestion={isAdmin || isEditor ? constanciasBadge : 0}
        onBadgeChange={refreshConstanciasBadge}
        onOpenGestion={() => {
          navigate("/management/constancias");
        }}
      />
      <CalendarSelectionModal
        isOpen={calendarModalOpen}
        onClose={() => setCalendarModalOpen(false)}
        userId={user?.id}
        isAdmin={isManagement}
      />
      {isRoleMenuOpen &&
        createPortal(
          <div
            className="fixed w-52 bg-white border border-slate-200 rounded-lg shadow-lg z-[9999] text-xs"
            style={{ top: roleMenuPos.top, right: roleMenuPos.right }}
          >
            <div className="max-h-64 overflow-auto py-1">
              {availableRoles.map((r) => {
                const isSelected = draftRoles.includes(r);
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      setDraftRoles((prev) => {
                        const list = Array.isArray(prev) ? prev : [];
                        return list.includes(r)
                          ? list.filter((x) => x !== r)
                          : [...list, r];
                      });
                    }}
                    className={`w-full flex items-center justify-between px-3 py-1.5 text-left hover:bg-slate-50 ${
                      isSelected
                        ? "font-bold text-indigo-600"
                        : "text-slate-600"
                    }`}
                  >
                    <span className="uppercase">{r}</span>
                    <span
                      className={`ml-2 text-[10px] ${
                        isSelected ? "text-indigo-500" : "text-slate-300"
                      }`}
                    >
                      ✓
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="border-t border-slate-200 flex items-center justify-between px-3 py-1.5 bg-slate-50">
              <button
                type="button"
                onClick={() => {
                  setDraftRoles([]);
                }}
                className="text-[10px] text-slate-500 hover:text-slate-700 font-bold"
              >
                Todos
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setDefaultRole(draftRoles);
                  }}
                  className="text-[10px] text-amber-500 hover:text-amber-600 font-bold"
                  title="Guardar como predeterminado"
                >
                  ★ Predeterminado
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRoleFilterExplicit(draftRoles);
                    setIsRoleMenuOpen(false);
                  }}
                  className="text-[10px] px-2 py-1 rounded bg-indigo-600 text-white font-bold hover:bg-indigo-700"
                >
                  Aplicar
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
      <FeedbackWidget supabase={supabase} userEmail={user?.email} />
      <AIAssistant />
      <DesktopDestroyerEasterEgg enabled={isActuallyAdmin} />
    </div>
  );
};

const AppContent = ({ initialTab }) => {
  const { user, loading } = useAuth();
  useDocumentTitle({
    enabled: !loading && !user,
    staticTitle: "Iniciar sesión",
  });

  if (loading)
    return (
      <div className="h-screen flex items-center justify-center font-bold text-slate-400 animate-pulse">
        Cargando Sistema...
      </div>
    );
  return user ? (
    <ProtectedApp initialTab={initialTab} />
  ) : (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center font-bold text-slate-400 animate-pulse">
          Cargando...
        </div>
      }
    >
      <LoginView />
    </Suspense>
  );
};

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ThemeController />
        <ManualProvider>
          <CommandPaletteProvider>
            <Routes>
              <Route
                path="/share/:token"
                element={
                  <LazyRoute>
                    <PublicLinkHandler />
                  </LazyRoute>
                }
              />
              <Route
                element={
                  <LazyRoute>
                    <ViaticosManualLayout />
                  </LazyRoute>
                }
              >
                <Route
                  path="/viaticos-manual"
                  element={
                    <LazyRoute>
                      <ViaticosManual />
                    </LazyRoute>
                  }
                />
                <Route
                  path="/rendiciones-manual"
                  element={
                    <LazyRoute>
                      <RendicionesManual />
                    </LazyRoute>
                  }
                />
              </Route>
              <Route
                path="/transporte-scrn"
                element={
                  <LazyRoute>
                    <TransporteSCRNPage />
                  </LazyRoute>
                }
              />
              <Route
                path="/entradas/recordarme"
                element={
                  <LazyRoute>
                    <EntradasRecordarmePage />
                  </LazyRoute>
                }
              />
              <Route
                path="/entradas/pdf"
                element={
                  <LazyRoute>
                    <EntradasPdfSharePage />
                  </LazyRoute>
                }
              />
              <Route
                path="/entradas/mi-entrada"
                element={
                  <LazyRoute>
                    <EntradasMiEntradaPage />
                  </LazyRoute>
                }
              />
              <Route
                path="/entradas"
                element={
                  <LazyRoute>
                    <EntradasPage />
                  </LazyRoute>
                }
              />
              <Route
                path="/fimba/login"
                element={
                  <LazyRoute>
                    <FimbaLoginPage />
                  </LazyRoute>
                }
              />
              <Route
                path="/fimba/a/:token"
                element={
                  <LazyRoute>
                    <FimbaTokenPage kind="consulta" />
                  </LazyRoute>
                }
              />
              <Route
                path="/fimba/e/:token"
                element={
                  <LazyRoute>
                    <FimbaTokenPage kind="edicion" />
                  </LazyRoute>
                }
              />
              <Route
                path="/fimba/c/:token"
                element={
                  <LazyRoute>
                    <FimbaEdicionConsultaEntry />
                  </LazyRoute>
                }
              />
              <Route
                path="/fimba/c/:token/agenda"
                element={
                  <LazyRoute>
                    <FimbaEdicionConsultaEntry />
                  </LazyRoute>
                }
              />
              <Route
                path="/fimba/*"
                element={
                  <LazyRoute>
                    <FimbaStaffApp />
                  </LazyRoute>
                }
              />
              <Route
                path="/stage-plots/:plotId"
                element={
                  <LazyRoute>
                    <StagePlotOfrnStandalonePage />
                  </LazyRoute>
                }
              />
              <Route
                path="/contratacion/q/:token"
                element={
                  <LazyRoute>
                    <ContratacionCuestionarioPage />
                  </LazyRoute>
                }
              />
              <Route
                path="/management/*"
                element={<AppContent initialTab="management" />}
              />
              <Route path="/*" element={<AppContent />} />
            </Routes>
          </CommandPaletteProvider>
          <ReloadPrompt />
          <PwaOrientationHint />
        </ManualProvider>
        <Toaster position="top-right" richColors expand={true} closeButton />
      </AuthProvider>
    </QueryClientProvider>
  );
}
