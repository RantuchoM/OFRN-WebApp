import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { buildAppTo } from "../../utils/appNavigation";
import {
  destinationLeavesSeating,
  isModifiedClick,
  requestSeatingLeave,
} from "../../utils/seatingLateMailLeaveGuard";
import {
  destinationLeavesRoster,
  requestRosterMailLeave,
} from "../../utils/rosterMailLeaveGuard";
import { requestUnsavedLeave } from "../../utils/unsavedWork";
import { requestConvocatoriasGruposLeave } from "../../utils/convocatoriasGruposLeaveGuard";

/**
 * Link de navegación interna OFRN con href real (rueda / Ctrl+clic → nueva pestaña).
 * Pasá `to` listo o { mode, tab, giraId, view, subTab, seatingView, stagePlotId }.
 */
export default function AppNavLink({
  to = null,
  mode = null,
  tab = null,
  giraId = null,
  view = null,
  subTab = null,
  seatingView = null,
  stagePlotId = null,
  className = "",
  children,
  onClick = null,
  ...rest
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const resolvedTo =
    to ??
    buildAppTo({
      mode,
      tab,
      giraId,
      view,
      subTab,
      seatingView,
      stagePlotId,
    });

  return (
    <Link
      to={resolvedTo}
      className={className}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || isModifiedClick(e)) return;
        if (!requestConvocatoriasGruposLeave(() => navigate(resolvedTo))) {
          e.preventDefault();
          return;
        }
        if (!requestUnsavedLeave(() => navigate(resolvedTo))) {
          e.preventDefault();
          return;
        }
        if (destinationLeavesRoster(location, resolvedTo)) {
          const proceed = () => {
            if (
              destinationLeavesSeating(location, resolvedTo) &&
              !requestSeatingLeave(() => navigate(resolvedTo))
            ) {
              return;
            }
            navigate(resolvedTo);
          };
          if (!requestRosterMailLeave(proceed)) {
            e.preventDefault();
            return;
          }
        }
        if (!destinationLeavesSeating(location, resolvedTo)) return;
        if (!requestSeatingLeave(() => navigate(resolvedTo))) {
          e.preventDefault();
        }
      }}
      {...rest}
    >
      {children}
    </Link>
  );
}
