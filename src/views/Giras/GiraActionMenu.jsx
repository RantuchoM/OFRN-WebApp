import React, { useState, useEffect, useRef } from "react";
import {
  IconMoreVertical,
  IconMusic,
  IconLayers,
  IconFileText,
  IconCalendar,
  IconSettingsWheel,
  IconMap,
  IconHotel,
  IconCalculator,
  IconUtensils,
  IconUsers,
  IconMegaphone,
  IconEdit,
  IconMessageCircle,
  IconBan,
  IconChevronDown,
  IconArrowRight,
  IconCopy,
  IconLayout,
  IconEye,
  IconDrive,
} from "../../components/ui/Icons";
import AppNavLink from "../../components/ui/AppNavLink";

const GiraActionMenu = ({
  gira,
  onViewChange,
  isEditor,
  isPersonal,
  isDifusion = false,
  userRole,
  onEdit,
  onCancel,
  onGlobalComments,
  onMove,
  onDuplicate,
  isOpen,
  onToggle,
  onClose,
  onMyRooming,
  onViewStagePlot,
  hideAgendaForCobertura = false,
}) => {
  const [expandedCategory, setExpandedCategory] = useState(null);
  const menuRef = useRef(null);

  const normalizedRole = userRole?.toLowerCase().trim();
  // Solo difusión: tiene rol difusión y no es editor → en el menú solo ve la opción Difusión
  const isOnlyDifusion = isDifusion && !isEditor;
  const isGuest = normalizedRole === "invitado";
  // Accesos tipo tarjeta (Agenda / Partes / Drive / Comidas / Alojamiento):
  // solo vista no editor (músico / personal). Editores ya tienen Logística completa.
  const showPersonalShortcuts = !isEditor && !isOnlyDifusion;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        onClose();
        setExpandedCategory(null);
      }
    };
    if (isOpen) {
      const timer = setTimeout(() => {
        document.addEventListener("click", handleClickOutside);
      }, 10);
      return () => {
        clearTimeout(timer);
        document.removeEventListener("click", handleClickOutside);
      };
    }
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) setExpandedCategory(null);
  }, [isOpen]);

  const toggleCategory = (key) => {
    setExpandedCategory(expandedCategory === key ? null : key);
  };

  const SubMenuItem = ({
    icon: Icon,
    label,
    onClick,
    view = null,
    subTab = null,
    seatingView = null,
    className = "",
  }) => {
    const itemClass = `w-full text-left px-4 py-3 md:py-2 text-sm md:text-xs hover:bg-slate-50 flex items-center gap-3 md:gap-2 text-slate-600 border-l-2 border-transparent hover:border-indigo-500 pl-6 ${className}`;
    if (view) {
      return (
        <AppNavLink
          giraId={gira.id}
          view={view}
          subTab={subTab}
          seatingView={seatingView}
          className={itemClass}
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
        >
          <Icon size={16} className="text-slate-400 shrink-0" />{" "}
          <span>{label}</span>
        </AppNavLink>
      );
    }
    return (
      <button
        onClick={(e) => {
          e.stopPropagation();
          onClose();
          if (onClick) onClick();
        }}
        className={itemClass}
      >
        <Icon size={16} className="text-slate-400 shrink-0" />{" "}
        <span>{label}</span>
      </button>
    );
  };

  const CategoryItem = ({ label, icon: Icon, categoryKey, children }) => {
    if (categoryKey === "logistica" && isGuest) return null;
    // Si el rol es difusión, ocultamos el resto de categorías excepto Difusión
    if (isOnlyDifusion && categoryKey !== "difusion") return null;

    const isExpanded = expandedCategory === categoryKey;
    return (
      <div className="border-b border-slate-50 last:border-0">
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleCategory(categoryKey);
          }}
          className={`w-full text-left px-4 py-3 text-sm font-medium flex items-center justify-between gap-2 transition-colors ${
            isExpanded
              ? "bg-slate-50 text-indigo-700"
              : "text-slate-700 hover:bg-slate-50"
          }`}
        >
          <div className="flex items-center gap-2">
            <Icon
              size={16}
              className={isExpanded ? "text-indigo-600" : "text-slate-400"}
            />
            <span>{label}</span>
          </div>
          <IconChevronDown
            size={14}
            className={`text-slate-300 transition-transform duration-200 ${
              isExpanded ? "rotate-180" : ""
            }`}
          />
        </button>
        {isExpanded && (
          <div className="bg-slate-50/50 py-1 animate-in slide-in-from-top-1">
            {children}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={(e) => {
          e.stopPropagation();
          onToggle();
        }}
        className={`p-3 md:p-2 rounded-lg transition-colors ${isOpen ? "bg-slate-100 text-indigo-600" : "text-slate-400 hover:text-slate-600 hover:bg-slate-50"}`}
      >
        <IconMoreVertical size={20} />
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-1 w-64 md:w-56 bg-white rounded-xl shadow-2xl border border-slate-200 z-[1000] overflow-hidden animate-in fade-in zoom-in-95 origin-top-right">
          <div className="max-h-[60vh] overflow-y-auto">
            {showPersonalShortcuts && (
              <div className="border-b border-slate-100 py-1">
                <div className="px-4 py-1.5 text-[10px] font-black uppercase tracking-wider text-slate-400">
                  Mis accesos
                </div>
                {!hideAgendaForCobertura ? (
                  <SubMenuItem
                    icon={IconCalendar}
                    label="Agenda"
                    view="AGENDA"
                  />
                ) : (
                  <div className="w-full text-left px-4 py-3 md:py-2 text-sm md:text-xs flex items-center gap-3 md:gap-2 text-slate-300 pl-6 cursor-not-allowed">
                    <IconCalendar size={16} className="shrink-0" />
                    <span>Agenda (te cubren)</span>
                  </div>
                )}
                <SubMenuItem
                  icon={IconMusic}
                  label="Mis Partes"
                  view="REPERTOIRE"
                  subTab="my_parts"
                />
                <button
                  type="button"
                  disabled={!gira.google_drive_folder_id}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!gira.google_drive_folder_id) return;
                    onClose();
                    window.open(
                      `https://drive.google.com/drive/folders/${gira.google_drive_folder_id}`,
                      "_blank",
                    );
                  }}
                  className={`w-full text-left px-4 py-3 md:py-2 text-sm md:text-xs flex items-center gap-3 md:gap-2 border-l-2 border-transparent pl-6 ${
                    gira.google_drive_folder_id
                      ? "text-slate-600 hover:bg-slate-50 hover:border-indigo-500"
                      : "text-slate-300 cursor-not-allowed"
                  }`}
                >
                  <IconDrive size={16} className="text-slate-400 shrink-0" />
                  <span>Drive</span>
                </button>
                <SubMenuItem
                  icon={IconUtensils}
                  label="Mis Comidas"
                  view="MEALS_PERSONAL"
                />
                {typeof onMyRooming === "function" && (
                  <SubMenuItem
                    icon={IconHotel}
                    label="Mi Alojamiento"
                    onClick={onMyRooming}
                  />
                )}
              </div>
            )}

            <CategoryItem
              label="Repertorio"
              icon={IconMusic}
              categoryKey="repertorio"
            >
              <SubMenuItem
                icon={IconMusic}
                label="Repertorio General"
                view="REPERTOIRE"
              />
              <SubMenuItem
                icon={IconLayers}
                label="Seating"
                view="REPERTOIRE"
                subTab="seating"
                seatingView="disposicion"
              />
              <SubMenuItem
                icon={IconLayout}
                label="Escenario"
                view="REPERTOIRE"
                subTab="seating"
                seatingView="escenario"
              />
              {!showPersonalShortcuts && (
                <SubMenuItem
                  icon={IconFileText}
                  label="Mis Partes"
                  view="REPERTOIRE"
                  subTab="my_parts"
                />
              )}
            </CategoryItem>

            {!showPersonalShortcuts && (
              <CategoryItem
                icon={IconCalendar}
                label="Agenda"
                categoryKey="agenda"
              >
                <SubMenuItem
                  icon={IconCalendar}
                  label="Agenda Detallada"
                  view="AGENDA"
                />
              </CategoryItem>
            )}

            {isEditor && (
              <CategoryItem
                label="Logística"
                icon={IconSettingsWheel}
                categoryKey="logistica"
              >
                <SubMenuItem
                  icon={IconSettingsWheel}
                  label="Reglas"
                  view="LOGISTICS"
                  subTab="coverage"
                />
                <SubMenuItem
                  icon={IconMap}
                  label="Transporte"
                  view="LOGISTICS"
                  subTab="transporte"
                />
                <SubMenuItem
                  icon={IconHotel}
                  label="Rooming"
                  view="LOGISTICS"
                  subTab="rooming"
                />
                <SubMenuItem
                  icon={IconCalculator}
                  label="Viáticos"
                  view="LOGISTICS"
                  subTab="viaticos"
                />
                <SubMenuItem
                  icon={IconUtensils}
                  label="Comidas"
                  view="LOGISTICS"
                  subTab="meals"
                />
              </CategoryItem>
            )}

            {/* Difusión: visible para editor O para rol difusión (en tres puntos) */}
            {(isEditor || isDifusion) && (
              <CategoryItem
                label="Difusión"
                icon={IconMegaphone}
                categoryKey="difusion"
              >
                <SubMenuItem
                  icon={IconMegaphone}
                  label="Material de Prensa"
                  view="DIFUSION"
                />
              </CategoryItem>
            )}

            {isEditor && (
              <CategoryItem
                label="Personal"
                icon={IconUsers}
                categoryKey="personal"
              >
                <SubMenuItem
                  icon={IconUsers}
                  label="Gestión de Roster"
                  view="ROSTER"
                />
              </CategoryItem>
            )}

            {onViewStagePlot && !isOnlyDifusion && (
              <div className="border-b border-slate-50">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onClose();
                    onViewStagePlot();
                  }}
                  className="w-full text-left px-4 py-3 text-sm font-medium flex items-center gap-2 text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  <IconEye size={16} className="text-slate-400" />
                  <span>Ver escenario</span>
                </button>
              </div>
            )}

            {isEditor && (
              <CategoryItem
                label="Edición"
                icon={IconEdit}
                categoryKey="edicion"
              >
                <SubMenuItem
                  icon={IconMessageCircle}
                  label="Gestión de Pendientes"
                  onClick={onGlobalComments}
                />
                <SubMenuItem
                  icon={IconEdit}
                  label="Editar Programa"
                  onClick={onEdit}
                />
                <div className="my-1 border-t border-slate-100"></div>
                <SubMenuItem
                  icon={IconArrowRight}
                  label="Trasladar Fechas"
                  onClick={onMove}
                  className="text-orange-600 hover:text-orange-700"
                />
                <SubMenuItem
                  icon={IconCopy}
                  label="Duplicar Gira"
                  onClick={onDuplicate}
                  className="text-indigo-600 hover:text-indigo-700"
                />
                {gira?.estado !== "Cancelada" && (
                  <>
                    <div className="my-1 border-t border-slate-100"></div>
                    <SubMenuItem
                      icon={IconBan}
                      label="Cancelar programa"
                      onClick={onCancel}
                      className="text-red-600 hover:text-red-700"
                    />
                  </>
                )}
              </CategoryItem>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default GiraActionMenu;
