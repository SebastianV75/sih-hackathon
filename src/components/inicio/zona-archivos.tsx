"use client";

import { useState } from "react";
import { banderaDe } from "../banderas";
import { tamano } from "../formato";
import { IconoAlerta, IconoSubir, IconoX } from "../iconos";
import { LIMITE_ENVIO_BYTES, LIMITE_ENVIO_TEXTO } from "../limite";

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
  const nombres = archivos.map((f) => f.name);
  const suma = archivos.reduce((n, f) => n + f.size, 0);
  const excede = suma > LIMITE_ENVIO_BYTES;
  const hayError = !!error || excede;

  function agregar(lista: FileList) {
    const todos = Array.from(lista);
    const pdfs = todos.filter((f) => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf"));
    setRechazados(todos.length - pdfs.length);
    const existentes = new Set(nombres);
    onCambio([...archivos, ...pdfs.filter((f) => !existentes.has(f.name))]);
  }

  return (
    <div>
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
        className={`group mt-4 flex cursor-pointer flex-col items-center rounded-lg border-[1.5px] border-dashed px-4 py-9 text-center shadow-campo transition-colors duration-150 ease-out has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-enlace ${
          arrastrando
            ? "border-texto bg-hundido"
            : error
              ? "border-error bg-error-suave"
              : "border-transparent bg-hundido hover:border-control"
        }`}
      >
        <span className="grid size-10 place-items-center rounded-full bg-elevada text-texto-2 shadow-suave transition-[transform,box-shadow] duration-150 ease-out group-hover:-translate-y-0.5 group-hover:shadow-tarjeta">
          <IconoSubir className="size-5" />
        </span>
        <span className="mt-3 text-sm font-medium">Arrastra aquí los PDF del expediente</span>
        <span className="mt-0.5 text-sm text-texto-2">
          o <span className="font-medium text-enlace underline underline-offset-2">elige los archivos</span>
        </span>
        <input
          type="file"
          accept="application/pdf,.pdf"
          multiple
          className="sr-only"
          aria-describedby={hayError ? "error-archivos" : undefined}
          onChange={(e) => {
            if (e.target.files) agregar(e.target.files);
            e.target.value = "";
          }}
        />
      </label>
      <p aria-live="polite" className="mt-2 text-sm text-aviso">
        {rechazados > 0 &&
          (rechazados === 1
            ? "Se omitió 1 archivo que no es PDF. Conviértelo a PDF y agrégalo de nuevo."
            : `Se omitieron ${rechazados} archivos que no son PDF. Conviértelos a PDF y agrégalos de nuevo.`)}
      </p>
      {(error || excede) && (
        <p id="error-archivos" role="alert" className="mt-2 flex items-start gap-2 text-sm text-error">
          <IconoAlerta className="mt-0.5 size-4 shrink-0" />
          {excede
            ? `Los archivos suman ${tamano(suma)} y el límite por envío es ${LIMITE_ENVIO_TEXTO}. Quita algún documento o reduce su tamaño.`
            : error}
        </p>
      )}
      {archivos.length > 0 && (
        <>
          <ul aria-label="Archivos elegidos" className="mt-3 space-y-1.5">
            {archivos.map((f) => (
              <li key={f.name} className="flex items-center gap-3 rounded-lg bg-superficie py-1 pl-3 pr-1 text-sm shadow-suave">
                <i
                  aria-hidden
                  className="bandera"
                  style={{ ["--bandera-color" as string]: banderaDe(nombres, f.name) }}
                />
                <span className="folio min-w-0 flex-1 truncate text-texto" title={f.name}>
                  {f.name}
                </span>
                <span className="text-xs tabular-nums text-texto-3">{tamano(f.size)}</span>
                <button
                  type="button"
                  aria-label={`Quitar ${f.name}`}
                  onClick={() => onCambio(archivos.filter((x) => x !== f))}
                  className="presionable grid size-11 place-items-center rounded-md text-texto-3 hover:bg-relleno hover:text-texto lg:size-9"
                >
                  <IconoX className="size-4" />
                </button>
              </li>
            ))}
          </ul>
          <p className={`mt-2 text-sm tabular-nums ${excede ? "font-medium text-error" : "text-texto-3"}`}>
            {archivos.length === 1 ? "1 archivo" : `${archivos.length} archivos`} · {tamano(suma)} de {LIMITE_ENVIO_TEXTO}
          </p>
        </>
      )}
    </div>
  );
}
