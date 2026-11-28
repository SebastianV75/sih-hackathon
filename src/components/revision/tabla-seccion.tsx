"use client";

import { useRef, useState } from "react";
import type { DatoVerificado } from "@/motor/tipos";
import { urlDocumento } from "../archivos";
import { sinCita, type Fila, type Seccion } from "../extraccion";
import { IconoCheck, IconoInfo, IconoLapiz, IconoOjo, IconoSello, IconoX } from "../iconos";
import { fechasLegibles } from "../formato";
import { Fuente } from "./fuente";

export const VERIFICACION = {
  verificado: { texto: "Cita verificada", cls: "text-exito", Icono: IconoSello },
  verificacion_visual: { texto: "Cotejar en escaneo", cls: "text-aviso", Icono: IconoOjo },
  no_encontrado: { texto: "No encontrado", cls: "text-texto-3", Icono: IconoInfo },
  cita_no_coincide: { texto: "Cita no coincide", cls: "text-error", Icono: IconoX },
  sin_cita: { texto: "Sin cita", cls: "text-texto-3", Icono: IconoInfo },
} as const;

const ROMANOS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV"];

type Props = {
  seccion: Seccion;
  numero: number;
  slug: string | undefined;
  correcciones: Record<string, string>;
  aceptados: Set<string>;
  onCorregir: (ruta: string, valor: string, original: string | null) => void;
  onAceptar: (ruta: string) => void;
};

export function TablaSeccion({ seccion, numero, slug, correcciones, aceptados, onCorregir, onAceptar }: Props) {
  const datos = seccion.filas.filter((f) => f.tipo === "dato");
  const hechos = datos.filter((f) => aceptados.has(f.id)).length;
  const idTitulo = `seccion-${seccion.id}`;
  const romano = ROMANOS[numero - 1] ?? String(numero);

  return (
    <section aria-labelledby={idTitulo} className="scroll-mt-4">
      <div className="flex items-baseline justify-between gap-4 border-b border-linea pb-2">
        <h2 id={idTitulo} className="serif text-xl font-medium">
          <span className="mr-3 font-normal text-texto-3">{romano}.</span>
          {seccion.titulo}
        </h2>
        {datos.length > 0 && (
          <span className="shrink-0 text-sm tabular-nums text-texto-3">
            {hechos} de {datos.length} aceptados
          </span>
        )}
      </div>
      <table className="w-full table-fixed text-sm max-lg:block">
        <caption className="sr-only">{seccion.titulo}</caption>
        <thead className="max-lg:sr-only">
          <tr className="text-left text-texto-3">
            {[
              ["Campo", "w-[18%] pl-1"],
              ["Dato y cita textual", ""],
              ["Verificación", "w-44"],
              ["Revisión", "w-32 pr-1"],
            ].map(([titulo, ancho]) => (
              <th key={titulo} scope="col" className={`versalitas px-3 pb-2 pt-3 text-sm ${ancho}`}>
                {titulo}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="max-lg:block">
          {seccion.filas.map((f) =>
            f.tipo === "dato" ? (
              <FilaDato
                key={f.id}
                fila={f}
                slug={slug}
                correccion={correcciones[f.id]}
                aceptado={aceptados.has(f.id)}
                onCorregir={onCorregir}
                onAceptar={onAceptar}
              />
            ) : f.tipo === "grupo" ? (
              <tr key={f.id} className="max-lg:block">
                <th
                  scope="colgroup"
                  colSpan={4}
                  className="serif break-words border-t border-borde px-1 pb-1 pt-6 text-left text-lg font-medium italic max-lg:block"
                >
                  {f.titulo}
                  {f.detalle && <span className="ml-2 font-normal not-italic text-texto-2">{f.detalle}</span>}
                </th>
              </tr>
            ) : (
              <tr key={f.id} className="max-lg:block">
                <td colSpan={4} className="border-t border-borde px-1 py-4 text-texto-3 max-lg:block">
                  {f.texto}
                </td>
              </tr>
            ),
          )}
        </tbody>
      </table>
    </section>
  );
}

function FilaDato({
  fila,
  slug,
  correccion,
  aceptado,
  onCorregir,
  onAceptar,
}: {
  fila: Extract<Fila, { tipo: "dato" }>;
  slug: string | undefined;
  correccion: string | undefined;
  aceptado: boolean;
  onCorregir: Props["onCorregir"];
  onAceptar: Props["onAceptar"];
}) {
  const dato: DatoVerificado = fila.dato;
  const editado = correccion !== undefined;
  const sinRespaldo = dato.verificacion === "cita_no_coincide";
  const v = VERIFICACION[sinCita(dato) ? "sin_cita" : dato.verificacion];
  const mostrado = editado ? correccion : (dato.valor ?? "");
  const nombre = fila.contexto ? `${fila.etiqueta}, ${fila.contexto}` : fila.etiqueta;
  const [editando, setEditando] = useState(false);
  const [borrador, setBorrador] = useState("");
  const cancelado = useRef(false);
  const volver = useRef(false);

  function terminar() {
    setEditando(false);
    if (!cancelado.current) onCorregir(fila.id, borrador, dato.valor);
  }

  return (
    <tr
      className={`border-t border-borde align-top transition-colors duration-200 max-lg:grid max-lg:grid-cols-[minmax(0,1fr)_auto] max-lg:gap-x-4 max-lg:py-3 ${
        aceptado ? "bg-exito-suave/70" : ""
      }`}
    >
      <th
        scope="row"
        className="break-words py-4 pl-1 pr-3 text-left font-normal text-texto-2 max-lg:col-span-2 max-lg:block max-lg:p-0 max-lg:text-sm"
      >
        {fila.etiqueta}
      </th>
      <td className="px-3 py-2.5 max-lg:col-span-2 max-lg:block max-lg:px-0 max-lg:py-1">
        {editando ? (
          <>
            <textarea
              autoFocus
              aria-label={`Corregir ${nombre}`}
              value={borrador}
              onChange={(e) => setBorrador(e.target.value)}
              onFocus={(e) => e.currentTarget.select()}
              onBlur={terminar}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  volver.current = true;
                  e.currentTarget.blur();
                } else if (e.key === "Escape") {
                  cancelado.current = true;
                  volver.current = true;
                  e.currentTarget.blur();
                }
              }}
              rows={Math.min(8, Math.max(2, Math.ceil(borrador.length / 40)))}
              className="serif w-full rounded-md border border-acento px-2 py-1 text-lg"
            />
            <p className="mt-1 text-xs text-texto-3">Enter guarda la corrección · Esc la descarta</p>
          </>
        ) : (
          <button
            type="button"
            ref={(el) => {
              if (el && volver.current) {
                volver.current = false;
                el.focus();
              }
            }}
            onClick={() => {
              cancelado.current = false;
              setBorrador(mostrado);
              setEditando(true);
            }}
            aria-label={`Corregir ${nombre}: ${mostrado || "sin valor"}${sinRespaldo && !editado ? " (sin respaldo)" : ""}`}
            className="group -mx-2 flex min-h-10 w-[calc(100%+1rem)] items-start gap-2 rounded-md px-2 py-1.5 text-left transition-colors duration-150 hover:bg-hundido/70"
          >
            <span className="min-w-0 flex-1 break-words">
              {mostrado ? (
                <span
                  className={`serif text-lg tabular-nums ${
                    sinRespaldo && !editado ? "text-texto-3 line-through decoration-error" : "font-medium text-texto"
                  }`}
                >
                  {fechasLegibles(mostrado)}
                </span>
              ) : (
                <span className="serif text-lg text-texto-3">Sin dato</span>
              )}
              {editado && (
                <>
                  <span className="ml-2 inline-block whitespace-nowrap rounded-sm bg-acento-suave px-1.5 align-[0.15em] text-xs font-medium text-acento">
                    Corregido
                  </span>
                  {dato.valor && (
                    <span className="mt-0.5 block text-sm text-texto-3 line-through">{fechasLegibles(dato.valor)}</span>
                  )}
                </>
              )}
            </span>
            <IconoLapiz className="mt-1.5 size-4 shrink-0 text-texto-3 opacity-60 transition-opacity duration-150 group-hover:text-acento group-hover:opacity-100 group-focus-visible:opacity-100" />
          </button>
        )}
        <div className="mt-1.5">
          {dato.documento ? (
            <Fuente
              documento={dato.documento}
              pagina={dato.pagina}
              cita={dato.cita}
              url={urlDocumento(slug, dato.documento, dato.pagina)}
              tachada={sinRespaldo}
            />
          ) : (
            <span className="folio inline-flex min-h-8 items-center text-texto-3">Sin fuente en el expediente</span>
          )}
        </div>
      </td>
      <td className="px-3 py-4 max-lg:flex max-lg:items-center max-lg:p-0">
        <span className={`inline-flex items-start gap-1.5 text-sm font-medium ${v.cls}`}>
          <v.Icono className="mt-0.5 size-4 shrink-0" />
          {v.texto}
        </span>
        {sinRespaldo && !editado && (
          <span className="mt-1 block text-xs text-error max-lg:hidden">El documento no contiene esta frase.</span>
        )}
      </td>
      <td className="py-2.5 pl-3 pr-1 max-lg:p-0">
        <button
          type="button"
          aria-pressed={aceptado}
          aria-label={`Aceptar ${nombre}`}
          onClick={() => onAceptar(fila.id)}
          className={`presionable inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-md border px-3 text-sm font-medium ${
            aceptado
              ? "border-exito bg-exito text-sobre-exito"
              : "border-control bg-superficie text-texto-2 hover:border-texto-2 hover:text-texto"
          }`}
        >
          {aceptado && <IconoCheck className="size-4" />}
          {aceptado ? "Aceptado" : "Aceptar"}
        </button>
      </td>
    </tr>
  );
}
