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
      <span className="text-sm font-medium">Documentos en PDF</span>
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
        className={`mt-2 flex cursor-pointer flex-col items-center rounded-lg border border-dashed px-4 py-6 text-center transition-colors duration-150 ease-out has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-acento ${
          arrastrando ? "border-acento bg-acento-suave" : error ? "border-error bg-error-suave" : "border-control bg-superficie"
        }`}
      >
        <IconoSubir className="size-6 text-texto-3" />
        <span className="mt-2 text-sm font-medium">Sube un PDF para extraer los datos</span>
        <span className="text-sm text-texto-2">
          Arrástralo aquí o <span className="text-acento underline">elige archivos</span>. Digitales o escaneados.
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
      <p aria-live="polite" className="text-sm text-aviso">
        {rechazados > 0 && `Se omitieron ${rechazados} archivo(s) que no son PDF. Conviértelos a PDF y súbelos de nuevo.`}
      </p>
      {error && (
        <p id="error-archivos" role="alert" className="mt-1 flex items-start gap-2 text-sm text-error">
          <IconoAlerta className="mt-0.5 size-4 shrink-0" />
          {error}
        </p>
      )}
      {archivos.length > 0 && (
        <ul aria-label="Archivos elegidos" className="mt-2 divide-y divide-borde">
          {archivos.map((f) => (
            <li key={f.name} className="flex items-center gap-3 text-sm">
              <IconoArchivo className="shrink-0 text-texto-3" />
              <span className="min-w-0 flex-1 truncate">{f.name}</span>
              <span className="text-xs tabular-nums text-texto-3">{tamano(f.size)}</span>
              <button
                type="button"
                aria-label={`Quitar ${f.name}`}
                onClick={() => onCambio(archivos.filter((x) => x !== f))}
                className="presionable grid size-10 place-items-center rounded-lg text-texto-3 hover:bg-hundido hover:text-texto"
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
