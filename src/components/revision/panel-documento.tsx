"use client";

import { urlDocumento, urlDocumentoBase } from "../archivos";
import { banderaDe } from "../banderas";
import { fechasLegibles } from "../formato";
import { IconoCheck, IconoLapiz, IconoSalida } from "../iconos";
import { ESTADOS, tonoDe, type DatoPlano, type Seleccion } from "./modelo";
import { VisorPagina } from "./visor-pdf";

export function PanelDocumento({
  seleccion,
  dato,
  slug,
  documentos,
  correccion,
  aceptado,
  onAceptar,
  onCorregir,
}: {
  seleccion: Seleccion | null;
  dato: DatoPlano | null;
  slug: string | undefined;
  documentos: string[];
  correccion: string | undefined;
  aceptado: boolean;
  onAceptar: (ruta: string) => void;
  onCorregir: (ruta: string) => void;
}) {
  if (!seleccion) {
    return (
      <div className="grid h-full place-items-center px-8 text-center">
        <div className="max-w-[28ch]">
          <p className="text-sm font-medium text-texto">Elige una fuente en la tabla para ver la cita en su página.</p>
          <p className="mt-2 text-sm text-texto-3">También puedes abrir un documento desde la lista del expediente.</p>
        </div>
      </div>
    );
  }

  const base = urlDocumentoBase(slug, seleccion.documento);
  const abrir = urlDocumento(slug, seleccion.documento, seleccion.pagina);
  const estado = dato?.estado ?? "verificado";
  const v = ESTADOS[estado];
  const fila = dato?.fila;
  const valor = correccion ?? fila?.dato.valor ?? "";

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center gap-3 px-4 pb-3 pt-1">
        <i aria-hidden className="bandera" style={{ ["--bandera-color" as string]: banderaDe(documentos, seleccion.documento) }} />
        <div className="min-w-0 flex-1">
          <p translate="no" className="folio truncate text-[13px] text-texto" title={seleccion.documento}>
            {seleccion.documento}
          </p>
          <p className="text-xs text-texto-3">Página {seleccion.pagina}</p>
        </div>
        {abrir && (
          <a
            href={abrir}
            target="_blank"
            rel="noreferrer"
            className="presionable inline-flex h-11 shrink-0 items-center gap-1.5 rounded-md border border-borde bg-superficie px-2.5 text-[13px] font-medium text-texto-2 hover:border-control hover:text-texto lg:h-9"
          >
            Abrir PDF
            <IconoSalida className="size-4" />
          </a>
        )}
      </div>

      <div className="mx-4 min-h-0 flex-1 overflow-hidden rounded-lg border border-borde bg-superficie">
        {base ? (
          <VisorPagina url={base} pagina={seleccion.pagina} cita={seleccion.cita} tono={tonoDe(estado)} />
        ) : (
          <p role="status" className="p-4 text-sm text-texto-3">
            El archivo ya no está disponible en esta sesión.
          </p>
        )}
      </div>

      {fila ? (
        <div className="m-4 mt-3 rounded-lg bg-superficie p-4 shadow-suave ring-1 ring-borde/50">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs text-texto-3">{fila.contexto && fila.contexto !== fila.etiqueta ? `${fila.contexto} · ${fila.etiqueta}` : fila.etiqueta}</p>
              <p className="mt-0.5 break-words text-[15px] font-semibold tracking-[-0.01em]">
                {valor ? fechasLegibles(valor) : <span className="font-normal text-texto-3">Sin dato</span>}
              </p>
            </div>
          </div>
          <p className={`mt-2 flex items-start gap-1.5 text-[13px] font-medium ${v.cls}`}>
            <v.Icono className="mt-0.5 size-4 shrink-0" />
            {v.detalle(seleccion.pagina)}
          </p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              aria-pressed={aceptado}
              onClick={() => onAceptar(fila.id)}
              className={`presionable inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-md border px-3 text-[13px] font-medium lg:h-9 ${
                aceptado ? "border-exito/40 bg-exito-suave text-exito" : "border-transparent bg-acento text-sobre-acento hover:bg-acento-fuerte"
              }`}
            >
              {aceptado && <IconoCheck className="size-4" />}
              {aceptado ? "Aceptado" : "Aceptar"}
            </button>
            <button
              type="button"
              onClick={() => onCorregir(fila.id)}
              className="presionable inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-md border border-control bg-superficie px-3 text-[13px] font-medium text-texto-2 hover:border-texto hover:text-texto lg:h-9"
            >
              <IconoLapiz className="size-4" />
              Corregir
            </button>
          </div>
        </div>
      ) : (
        <div className="h-4" />
      )}
    </div>
  );
}
