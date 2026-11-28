"use client";

import { useState } from "react";
import { tamano } from "../formato";
import { IconoAlerta, IconoArchivo, IconoSubir, IconoX } from "../iconos";

export function ZonaArchivos({
  archivos,
  onCambio,
  error,
}: {
  archivos: File[];
  onCambio: (f: File[]) => void;
  error: string | null;
}) {
  const [arrastrando, setArrastrando] = useState(false);
  const [rechazados, setRechazados] = useState(0);

  function agregar(lista: FileList) {
    const todos = Array.from(lista);
    const pdfs = todos.filter((f) => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf"));
    setRechazados(todos.length - pdfs.length);
    const nombres = new Set(archivos.map((f) => f.name));
    onCambio([...archivos, ...pdfs.filter((f) => !nombres.has(f.name))]);
  }

  return (
    <div>
      <h3 className="serif text-xl font-medium">Expediente</h3>
      <p className="mt-1 text-sm text-texto-2">Actas, poderes, reformas o comprobantes, en PDF digital o escaneado.</p>
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setArrastrando(true);
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setArrastrando(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setArrastrando(false);
          agregar(e.dataTransfer.files);
        }}
        className={`mt-4 flex cursor-pointer flex-col items-center rounded-md border border-dashed px-4 py-8 text-center transition-colors duration-150 ease-out has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-acento ${
          arrastrando ? "border-acento bg-acento-suave" : error ? "border-error bg-error-suave" : "border-control bg-superficie hover:border-texto-3"
        }`}
      >
        <IconoSubir className="size-5 text-texto-3" />
        <span className="mt-3 text-sm font-medium">Arrastra aquí los PDF del expediente</span>
        <span className="mt-0.5 text-sm text-texto-2">
          o <span className="font-medium text-acento underline underline-offset-2">elige los archivos</span> en tu equipo
        </span>
        <input
          type="file"
          accept="application/pdf,.pdf"
          multiple
          className="sr-only"
          aria-describedby={error ? "error-archivos" : undefined}
          onChange={(e) => {
            if (e.target.files) agregar(e.target.files);
            e.target.value = "";
          }}
        />
      </label>
      <p aria-live="polite" className="mt-1 text-sm text-aviso">
        {rechazados > 0 && (rechazados === 1
            ? "Se omitió 1 archivo que no es PDF. Conviértelo a PDF y agrégalo de nuevo."
            : `Se omitieron ${rechazados} archivos que no son PDF. Conviértelos a PDF y agrégalos de nuevo.`)}
      </p>
      {error && (
        <p id="error-archivos" role="alert" className="mt-1 flex items-start gap-2 text-sm text-error">
          <IconoAlerta className="mt-0.5 size-4 shrink-0" />
          {error}
        </p>
      )}
      {archivos.length > 0 && (
        <ul aria-label="Archivos elegidos" className="mt-3 divide-y divide-borde border-y border-borde">
          {archivos.map((f) => (
            <li key={f.name} className="flex items-center gap-3 text-sm">
              <IconoArchivo className="shrink-0 text-texto-3" />
              <span className="folio min-w-0 flex-1 truncate text-texto" title={f.name}>
                {f.name}
              </span>
              <span className="text-xs tabular-nums text-texto-3">{tamano(f.size)}</span>
              <button
                type="button"
                aria-label={`Quitar ${f.name}`}
                onClick={() => onCambio(archivos.filter((x) => x !== f))}
                className="presionable grid size-10 place-items-center rounded-md text-texto-3 hover:bg-hundido hover:text-texto"
              >
                <IconoX className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
