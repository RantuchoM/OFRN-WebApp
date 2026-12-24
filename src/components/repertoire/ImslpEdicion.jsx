import React from "react";
import { IconExternalLink } from "../ui/Icons";
import { resumenPartituraImslp } from "../../utils/imslpFicha";

function MiniaturaImslp({ src, alt }) {
  if (!src) {
    return <span className="mt-0.5 h-16 w-12 shrink-0 rounded border border-slate-200 bg-slate-100" aria-hidden="true" />;
  }
  return (
    <img
      src={src}
      alt={alt || ""}
      className="mt-0.5 h-16 w-12 shrink-0 rounded border border-slate-200 bg-white object-cover object-top"
      loading="lazy"
      onError={(event) => {
        event.currentTarget.style.display = "none";
      }}
    />
  );
}

function formatoTamano(bytes) {
  if (typeof bytes !== "number" || bytes <= 0) return null;
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${Math.max(0.01, bytes / 1024).toFixed(2)} KB`;
}

function formatoDescargas(n) {
  if (typeof n !== "number") return null;
  return `${n.toLocaleString("es-AR")} ${n === 1 ? "descarga" : "descargas"}`;
}

function tipoLegible(tipo) {
  if (!tipo) return null;
  if (/typeset/i.test(tipo)) return "PDF tipografiado";
  if (/manuscript/i.test(tipo)) return "Manuscrito escaneado";
  if (/scan/i.test(tipo)) return "PDF escaneado";
  return tipo;
}

function lineaArchivo(version) {
  const archivos = version.archivos || [];
  const ids = archivos.map((archivo) => archivo.imslp_id).filter(Boolean);
  const idTexto = ids.length > 1 ? `#${ids[0]} +${ids.length - 1}` : version.imslp_id || ids[0] ? `#${version.imslp_id || ids[0]}` : null;
  return [
    idTexto,
    formatoTamano(version.tamano || archivos.reduce((suma, archivo) => suma + (archivo.tamano || 0), 0) || null),
    version.paginas ? `${version.paginas} pp.` : null,
    formatoDescargas(version.descargas),
    version.region || null,
  ].filter(Boolean);
}

function lineaEscaneo(version) {
  const tipo = tipoLegible(version.tipo);
  const quien = version.escaner ? `por ${version.escaner}` : null;
  const carga = [version.uploader, version.fecha ? `(${version.fecha})` : null].filter(Boolean).join(" ");
  return [tipo, quien, carga].filter(Boolean).join(" · ") || null;
}

function metaVersion(version) {
  return [
    version.editor ? `Editor: ${version.editor}` : null,
    version.arreglista ? `Arreglista: ${version.arreglista}` : null,
    version.grabador ? `Grabador: ${version.grabador}` : null,
    version.editorial || null,
    version.anio && !String(version.editorial || "").includes(String(version.anio)) ? String(version.anio) : null,
    version.copyright || null,
    version.reprint ? `Reprint: ${version.reprint}` : null,
  ].filter(Boolean);
}

function ArchivosImslp({ archivos }) {
  const lista = (archivos || []).filter((archivo) => archivo.url);
  if (!lista.length) return null;
  return (
    <details className="mt-0.5" onClick={(event) => event.stopPropagation()}>
      <summary className="cursor-pointer text-[11px] font-medium text-indigo-700">
        {lista.length === 1 ? "PDF" : `${lista.length} PDFs`}
      </summary>
      <span className="mt-0.5 flex max-h-24 flex-wrap gap-x-2 gap-y-0.5 overflow-y-auto">
        {lista.map((archivo) => (
          <a
            key={archivo.url}
            href={archivo.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-0.5 text-[11px] text-indigo-700 hover:underline"
            onClick={(event) => event.stopPropagation()}
          >
            {archivo.nombre || "PDF"}
            {typeof archivo.descargas === "number" ? ` (${archivo.descargas.toLocaleString("es-AR")})` : ""}
            <IconExternalLink size={10} className="shrink-0" />
          </a>
        ))}
      </span>
    </details>
  );
}

function DetalleVersion({ version, mostrarArchivos }) {
  const meta = metaVersion(version);
  const archivo = lineaArchivo(version);
  const escaneo = lineaEscaneo(version);
  return (
    <span className="flex min-w-0 items-start gap-2">
      <MiniaturaImslp src={version.miniatura || version.archivos?.[0]?.miniatura} alt={version.descripcion || version.label} />
      <span className="min-w-0">
        <span className="block font-medium text-slate-800">{version.descripcion || version.label}</span>
        {archivo.length ? <span className="mt-0.5 block text-[11px] text-slate-500">{archivo.join(" · ")}</span> : null}
        {escaneo ? <span className="mt-0.5 block text-[11px] text-slate-500">{escaneo}</span> : null}
        {meta.length ? <span className="mt-0.5 block text-[11px] text-slate-600">{meta.join(" · ")}</span> : null}
        {version.notas ? <span className="mt-0.5 block text-[11px] text-slate-500">{version.notas}</span> : null}
        {mostrarArchivos ? <ArchivosImslp archivos={version.archivos} /> : null}
      </span>
    </span>
  );
}

function ListaVersiones({ nombre, versiones, valor, onChange, disabled, mostrarArchivos = false }) {
  if (!versiones?.length) {
    return <p className="text-xs font-normal normal-case text-slate-500">No hay versiones en esta ficha.</p>;
  }
  return (
    <div className="mt-1 max-h-96 space-y-1.5 overflow-y-auto rounded-lg border border-slate-200 bg-white p-2">
      {versiones.map((version) => (
        <label key={version.id} className="flex cursor-pointer items-start gap-2 text-xs font-normal normal-case text-slate-700">
          <input
            type="radio"
            className="mt-1"
            name={nombre}
            checked={valor === version.id}
            disabled={disabled}
            onChange={() => onChange(version.id)}
          />
          <DetalleVersion version={version} mostrarArchivos={mostrarArchivos} />
        </label>
      ))}
    </div>
  );
}

/** Score y una versión por grupo de partes de la ficha IMSLP. */
export function SelectorEdicionImslp({
  ficha,
  seleccion,
  disabled,
  onElegirScore,
  onElegirPartes,
  nombre = "imslp-edicion",
  mostrarArchivos = false,
}) {
  return (
    <>
      <div>
        <p className="text-[11px] font-semibold uppercase text-slate-500">Score</p>
        <ListaVersiones
          nombre={`${nombre}-score`}
          versiones={ficha.scores}
          valor={seleccion?.scoreId}
          disabled={disabled}
          onChange={onElegirScore}
          mostrarArchivos={mostrarArchivos}
        />
      </div>
      {(ficha.gruposPartes || []).map((grupo) => (
        <div key={grupo.id}>
          <p className="text-[11px] font-semibold uppercase text-slate-500">
            {grupo.label && grupo.label !== "Partes" ? `Partes · ${grupo.label}` : "Partes"}
          </p>
          <ListaVersiones
            nombre={`${nombre}-${grupo.id}`}
            versiones={grupo.versiones}
            valor={seleccion?.partes?.[grupo.id]}
            disabled={disabled}
            onChange={(id) => onElegirPartes(grupo.id, id)}
            mostrarArchivos={mostrarArchivos}
          />
        </div>
      ))}
    </>
  );
}

function EnlaceFicha({ href, children }) {
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex max-w-full items-center gap-1 text-indigo-700 hover:underline"
    >
      <span className="truncate">{children}</span>
      <IconExternalLink size={12} className="shrink-0" />
    </a>
  );
}

/** Edición IMSLP guardada: editor (y año si IMSLP lo informa) de score y partes, con link a la ficha. */
export function EdicionImslpResumen({ value, compacta = false, mostrarArchivos = false }) {
  if (!value) return null;
  const versiones = [
    value.score ? { clave: "score", titulo: "Score", version: value.score } : null,
    ...(value.partes || []).map((parte, index) => ({
      clave: `partes-${index}`,
      titulo: parte.grupo && parte.grupo !== "Partes" ? `Partes · ${parte.grupo}` : "Partes",
      version: parte,
    })),
  ].filter(Boolean);
  if (compacta) {
    return (
      <span className="block text-xs text-slate-600">
        {resumenPartituraImslp(value)}
        {value.ficha_url ? (
          <>
            {" "}
            <EnlaceFicha href={value.ficha_url}>IMSLP</EnlaceFicha>
          </>
        ) : null}
      </span>
    );
  }
  return (
    <div className="space-y-2 text-xs font-normal normal-case text-slate-700">
      {versiones.map(({ clave, titulo, version }) => (
        <div key={clave}>
          <p className="mb-0.5 font-semibold text-slate-600">{titulo}</p>
          <DetalleVersion version={version} mostrarArchivos={mostrarArchivos} />
        </div>
      ))}
      {value.ficha_url ? (
        <EnlaceFicha href={value.ficha_url}>{value.titulo || "Ver la ficha en IMSLP"}</EnlaceFicha>
      ) : null}
    </div>
  );
}
