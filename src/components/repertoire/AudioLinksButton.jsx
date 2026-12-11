import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { IconExternalLink, IconMusic, IconYoutube } from "../ui/Icons";
import { audioLinkTypeLabel, parseAudioLinks } from "../../utils/audioLinks";
import { getFixedMenuPosition } from "../../utils/fixedMenuPosition";

/**
 * Abre los links de audio/video de una obra (`obras.link_youtube`, uno por línea).
 * - 1 link: <a> que abre en pestaña nueva (igual que antes).
 * - Varios: botón que despliega un menú (portal a document.body) «Link 1, Link 2…».
 * `children` es el contenido visual (icono/texto) y `className` el estilo del disparador.
 */
export default function AudioLinksButton({
  links,
  children,
  className = "",
  title = "Audio / Video",
  ariaLabel = "Abrir audio / video",
}) {
  const parsed = parseAudioLinks(links);
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState(null);
  const btnRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const close = () => setOpen(false);
    const onKey = (e) => e.key === "Escape" && close();
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, true);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (parsed.length === 0) return null;

  if (parsed.length === 1) {
    return (
      <a
        href={parsed[0].url}
        target="_blank"
        rel="noreferrer"
        className={className}
        title={title}
        aria-label={ariaLabel}
      >
        {children}
      </a>
    );
  }

  const toggle = (e) => {
    e.stopPropagation();
    if (!open && btnRef.current) {
      setPos(
        getFixedMenuPosition(btnRef.current.getBoundingClientRect(), {
          width: 220,
          estimatedHeight: 36 * parsed.length + 8,
        }),
      );
    }
    setOpen((v) => !v);
  };

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        onClick={toggle}
        className={className}
        title={`${title} (${parsed.length} links)`}
        aria-label={ariaLabel}
        aria-haspopup="menu"
        aria-expanded={open}
      >
        {children}
      </button>
      {open && pos
        ? createPortal(
            <>
              <div
                className="fixed inset-0 z-[100]"
                onClick={(e) => {
                  e.stopPropagation();
                  setOpen(false);
                }}
              />
              <div
                role="menu"
                className="fixed z-[100] overflow-y-auto rounded-lg border border-slate-200 bg-white py-1 shadow-xl"
                style={{ top: pos.top, left: pos.left, width: pos.width, maxHeight: pos.maxHeight }}
                onClick={(e) => e.stopPropagation()}
              >
                {parsed.map((l) => (
                  <a
                    key={l.url}
                    role="menuitem"
                    href={l.url}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    title={l.url}
                  >
                    {l.tipo === "youtube" || l.tipo === "youtube_playlist" ? (
                      <IconYoutube size={14} className="shrink-0 text-red-500" />
                    ) : (
                      <IconMusic size={14} className="shrink-0 text-indigo-500" />
                    )}
                    <span className="font-bold">{l.label}</span>
                    <span className="min-w-0 flex-1 truncate text-[10px] text-slate-400">
                      {audioLinkTypeLabel(l)}
                    </span>
                    <IconExternalLink size={12} className="shrink-0 text-slate-400" />
                  </a>
                ))}
              </div>
            </>,
            document.body,
          )
        : null}
    </>
  );
}
