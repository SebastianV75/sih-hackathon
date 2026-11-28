"use client";

import { useState } from "react";
import { tamano } from "../formato";
import { IconoArchivo, IconoSubir, IconoX } from "../iconos";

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
      <span className="text-sm font-medium text-slate-800">Expediente (PDF)</span>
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
        className={`mt-1.5 flex cursor-pointer flex-col items-center rounded-xl border-2 border-dashed px-4 py-7 text-center transition-colors duration-150 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-acento ${
          arrastrando
            ? "border-acento bg-acento-suave"
            : error
              ? "border-rose-400 bg-rose-50"
              : "border-slate-300 bg-slate-50 hover:border-slate-400"
        }`}
      >
        <IconoSubir className="size-6 text-slate-500" />
        <span className="mt-2 text-sm text-slate-800">
          Arrastra los PDF o <span className="font-medium text-acento underline">selecciónalos</span>
        </span>
        <span className="mt-0.5 text-xs text-slate-500">Actas, reformas y poderes, digitales o escaneados</span>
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
      {rechazados > 0 && (
        <p role="status" className="mt-1 text-sm text-amber-800">
          Se omitieron {rechazados} archivo(s) que no son PDF.
        </p>
      )}
      {error && (
        <p id="error-archivos" role="alert" className="mt-1 text-sm text-rose-700">
          {error}
        </p>
      )}
      {archivos.length > 0 && (
        <ul className="mt-3 divide-y divide-slate-100 rounded-lg border border-slate-200">
          {archivos.map((f) => (
            <li key={f.name} className="entrada flex items-center gap-3 px-3 py-1.5 text-sm">
              <IconoArchivo className="shrink-0 text-slate-500" />
              <span className="min-w-0 flex-1 truncate text-slate-800">{f.name}</span>
              <span className="text-xs tabular-nums text-slate-500">{tamano(f.size)}</span>
              <button
                type="button"
                aria-label={`Quitar ${f.name}`}
                onClick={() => onCambio(archivos.filter((x) => x !== f))}
                className="presionable grid size-8 place-items-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900"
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
