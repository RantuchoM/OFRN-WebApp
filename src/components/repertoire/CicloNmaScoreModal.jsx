import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { IconExternalLink, IconFileText, IconLoader, IconX } from "../ui/Icons";
import ParticellaPdfScroll from "../seating/ParticellaPdfScroll";
import { extractDriveFileId } from "../../utils/repertoireAudioTracks";
import { cicloNmaComposerLabel, cicloNmaPlainTitle } from "../../utils/cicloCamaraNma";
import { RichTextPreview } from "./RepertoireWorkPickerModal";

/** `url_archivo` es una URL suelta o un JSON `[{ url, name }]`. */
function parseParticellaLinks(part) {
  const raw = part?.url_archivo;
  if (!raw || typeof raw !== "string") return [];
  try {
    if (raw.trim().startsWith("[")) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed
          .filter((l) => l?.url)
          .map((l) => ({ url: l.url, name: l.name || "" }));
      }
    }
  } catch {
    /* tratar como URL simple */
  }
  return [{ url: raw, name: "" }];
}

/** Archivos consultables de la obra: SCORE primero (instrumento 50), luego partes. */
export function buildCicloNmaScoreFiles(obra) {
  const files = [];
  for (const part of obra?.obras_particellas || []) {
    const isScore = String(part.id_instrumento) === "50";
    const instrumento = part.instrumentos?.instrumento || "";
    parseParticellaLinks(part).forEach((link, i) => {
      files.push({
        key: `${part.id}-${i}`,
        url: link.url,
        driveId: link.url.includes("drive.google.com") ? extractDriveFileId(link.url) : null,
        isScore,
        label:
          [isScore ? "Score" : instrumento, link.name && link.name !== "Principal" ? link.name : ""]
            .filter(Boolean)
            .join(" · ") ||
          part.nombre_archivo ||
          "Archivo",
      });
    });
  }
  return files.sort((a, b) => Number(b.isScore) - Number(a.isScore));
}

/** ¿Hay algo para mostrar (particellas con link)? */
export const cicloNmaHasScoreMaterial = (obra) =>
  buildCicloNmaScoreFiles(obra).length > 0;

/**
 * Visor de score/partes. Modal por portal a document.body (z-[100]).
 * Descarga el PDF de Drive con token temporal (manage-drive) y lo muestra con pdf.js;
 * si falla, usa el iframe `drive.google.com/file/d/{id}/preview`.
 */
export default function CicloNmaScoreModal({ supabase, obra, onClose }) {
  const files = useMemo(() => buildCicloNmaScoreFiles(obra), [obra]);
  const [selectedKey, setSelectedKey] = useState(files[0]?.key || null);
  const [state, setState] = useState({ loading: false, blobUrl: null, error: null, fallback: false });
  const tokenRef = useRef(null);
  const blobRef = useRef(null);

  const selected = files.find((f) => f.key === selectedKey) || null;

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    let cancelled = false;
    const revoke = () => {
      if (blobRef.current) {
        URL.revokeObjectURL(blobRef.current);
        blobRef.current = null;
      }
    };
    revoke();
    if (!selected) {
      setState({ loading: false, blobUrl: null, error: null, fallback: false });
      return undefined;
    }
    if (!selected.driveId) {
      setState({ loading: false, blobUrl: null, error: null, fallback: true });
      return undefined;
    }

    const ensureToken = async (force = false) => {
      if (!force && tokenRef.current) return tokenRef.current;
      const { data, error } = await supabase.functions.invoke("manage-drive", {
        body: { action: "get_temp_token" },
      });
      if (error || !data?.accessToken) {
        throw new Error(error?.message || data?.error || "Sin acceso a Drive.");
      }
      tokenRef.current = data.accessToken;
      return tokenRef.current;
    };
    const fetchMedia = (token) =>
      fetch(`https://www.googleapis.com/drive/v3/files/${selected.driveId}?alt=media`, {
        headers: { Authorization: `Bearer ${token}` },
      });

    setState({ loading: true, blobUrl: null, error: null, fallback: false });
    (async () => {
      try {
        let res = await fetchMedia(await ensureToken());
        if (res.status === 401) res = await fetchMedia(await ensureToken(true));
        if (!res.ok) throw new Error("No se pudo descargar el archivo de Drive.");
        const blob = await res.blob();
        if (cancelled) return;
        if (blob.type && !/pdf/i.test(blob.type)) {
          setState({ loading: false, blobUrl: null, error: null, fallback: true });
          return;
        }
        const url = URL.createObjectURL(new Blob([blob], { type: "application/pdf" }));
        blobRef.current = url;
        setState({ loading: false, blobUrl: url, error: null, fallback: false });
      } catch (err) {
        if (!cancelled) {
          setState({ loading: false, blobUrl: null, error: err?.message || null, fallback: true });
        }
      }
    })();

    return () => {
      cancelled = true;
      revoke();
    };
  }, [selected, supabase]);

  const title = cicloNmaPlainTitle(obra?.titulo) || "Obra";
  const composer = cicloNmaComposerLabel(obra);
  const driveUrl = selected?.driveId
    ? `https://drive.google.com/file/d/${selected.driveId}/view`
    : selected?.url || obra?.link_drive || null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Score de ${title}`}
      onClick={onClose}
    >
      <div
        className="flex h-[min(92vh,100%)] w-full max-w-5xl min-w-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-100 bg-slate-50 px-4 py-3">
          <div className="min-w-0">
            <h2 className="flex items-center gap-2 text-sm font-bold text-slate-800">
              <IconFileText size={16} className="shrink-0 text-indigo-600" />
              <span className="min-w-0" title={title}>
                {obra?.titulo ? (
                  <RichTextPreview
                    content={obra.titulo}
                    className="line-clamp-3 break-words"
                  />
                ) : (
                  title
                )}
              </span>
            </h2>
            {composer ? (
              <p className="mt-0.5 truncate text-[11px] text-slate-500">{composer}</p>
            ) : null}
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            {driveUrl ? (
              <a
                href={driveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-50"
              >
                <IconExternalLink size={12} />
                Abrir en Drive
              </a>
            ) : null}
            <button
              type="button"
              onClick={onClose}
              className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100"
              aria-label="Cerrar"
              title="Cerrar"
            >
              <IconX size={18} />
            </button>
          </div>
        </div>

        {files.length > 1 ? (
          <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-slate-100 bg-white px-4 py-2">
            <label
              htmlFor="ciclo-nma-score-file"
              className="text-[10px] font-bold uppercase tracking-wide text-slate-400"
            >
              Archivo
            </label>
            <select
              id="ciclo-nma-score-file"
              value={selectedKey || ""}
              onChange={(e) => setSelectedKey(e.target.value)}
              className="max-w-full rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700"
            >
              {files.map((f) => (
                <option key={f.key} value={f.key}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>
        ) : null}

        <div className="min-h-0 flex-1 bg-slate-100">
          {files.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center text-sm text-slate-500">
              <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-bold text-slate-600">
                Sin material
              </span>
              <p>Esta obra todavía no tiene score ni partes cargados en la app.</p>
              {obra?.link_drive ? (
                <a
                  href={obra.link_drive}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:underline"
                >
                  <IconExternalLink size={12} />
                  Abrir carpeta de Drive
                </a>
              ) : null}
            </div>
          ) : state.loading ? (
            <div className="flex h-full items-center justify-center gap-2 text-sm text-slate-500">
              <IconLoader size={18} />
              Cargando PDF…
            </div>
          ) : state.blobUrl ? (
            <ParticellaPdfScroll url={state.blobUrl} />
          ) : state.fallback && selected?.driveId ? (
            <div className="flex h-full min-h-0 flex-col">
              {state.error ? (
                <p className="shrink-0 bg-amber-50 px-3 py-1.5 text-[11px] text-amber-700">
                  No se pudo cargar el visor integrado ({state.error}). Mostrando la vista previa de Drive.
                </p>
              ) : null}
              <iframe
                title={`Vista previa: ${selected.label}`}
                src={`https://drive.google.com/file/d/${selected.driveId}/preview`}
                className="min-h-0 w-full flex-1 border-0 bg-white"
                allow="autoplay"
              />
            </div>
          ) : (
            <div className="flex h-full items-center justify-center p-6 text-center text-sm text-slate-500">
              Este archivo no se puede previsualizar aquí.
              {driveUrl ? " Usá «Abrir en Drive»." : ""}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
