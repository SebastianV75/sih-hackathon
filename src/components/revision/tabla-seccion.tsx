"use client";

import { useRef, useState } from "react";
import type { DatoVerificado } from "@/motor/tipos";
import { urlDocumento } from "../archivos";
import { sinCita, type Fila, type Seccion } from "../extraccion";
import { IconoAlerta, IconoCheck, IconoInfo, IconoLapiz, IconoOjo, IconoX } from "../iconos";
import { fechasLegibles } from "../formato";
import { Fuente } from "./fuente";

export const VERIFICACION = {
  verificado: { texto: "Verificado", cls: "bg-exito-suave text-exito", Icono: IconoCheck },
  verificacion_visual: { texto: "Verificar en escaneo", cls: "bg-aviso-suave text-aviso", Icono: IconoOjo },
  no_encontrado: { texto: "No encontrado", cls: "bg-hundido text-texto-2", Icono: IconoInfo },
  cita_no_coincide: { texto: "Cita no coincide", cls: "bg-error-suave text-error", Icono: IconoAlerta },
  sin_cita: { texto: "Sin cita", cls: "bg-hundido text-texto-2", Icono: IconoInfo },
} as const;

type Props = {
  seccion: Seccion;
  slug: string | undefined;
  correcciones: Record<string, string>;
  aceptados: Set<string>;
  onCorregir: (ruta: string, valor: string, original: string | null) => void;
  onAceptar: (ruta: string) => void;
};

export function TablaSeccion({ seccion, slug, correcciones, aceptados, onCorregir, onAceptar }: Props) {
  const datos = seccion.filas.filter((f) => f.tipo === "dato");
  const hechos = datos.filter((f) => aceptados.has(f.id)).length;
  const idTitulo = `seccion-${seccion.id}`;

  return (
    <section aria-labelledby={idTitulo} className="rounded-xl border border-borde bg-superficie">
      <div className="flex items-baseline justify-between gap-3 px-4 py-3">
        <h2 id={idTitulo} className="text-lg font-semibold">
          {seccion.titulo}
        </h2>
        {datos.length > 0 && (
          <span className="shrink-0 text-xs tabular-nums text-texto-3">
            {hechos} de {datos.length} aceptados
          </span>
        )}
      </div>
      {/* En pantallas anchas no hay contenedor con desplazamiento, para que el encabezado quede fijo. */}
      <div className="overflow-x-auto lg:overflow-visible">
        <table className="w-full min-w-[920px] table-fixed text-sm lg:min-w-[720px]">
          <caption className="sr-only">{seccion.titulo}</caption>
          <thead>
            <tr className="text-left text-xs text-texto-3">
              {[
                ["Campo", "w-[16%] pl-4"],
                ["Valor", ""],
                ["Fuente", "w-[28%]"],
                ["Verificación", "w-44"],
                ["Revisión", "w-32 pr-4"],
              ].map(([titulo, ancho]) => (
                <th
                  key={titulo}
                  scope="col"
                  className={`sticky top-0 z-10 bg-hundido px-3 py-2 font-medium ${ancho}`}
                >
                  {titulo}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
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
                <tr key={f.id}>
                  <th scope="colgroup" colSpan={5} className="break-words px-4 pb-1 pt-4 text-left text-sm font-semibold">
                    {f.titulo}
                    {f.detalle && <span className="ml-2 font-normal text-texto-2">{f.detalle}</span>}
                  </th>
                </tr>
              ) : (
                <tr key={f.id}>
                  <td colSpan={5} className="px-4 py-3 text-texto-3">{f.texto}</td>
                </tr>
              ),
            )}
          </tbody>
        </table>
      </div>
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
      className={`border-t border-borde align-top ${aceptado ? "bg-exito-suave" : ""}`}
    >
      <th scope="row" className="break-words py-4 pl-4 pr-3 text-left font-normal text-texto-2">
        {fila.etiqueta}
      </th>
      <td className="px-3 py-2">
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
              className="w-full rounded-lg border border-acento px-2 py-1 text-base sm:text-sm"
            />
            <p className="mt-1 text-xs text-texto-3">Enter guarda, Esc cancela</p>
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
            aria-label={`Editar ${nombre}: ${mostrado || "sin valor"}${sinRespaldo && !editado ? " (sin respaldo)" : ""}`}
            className="group -mx-2 flex min-h-10 w-full items-start gap-2 rounded-lg px-2 py-2 text-left hover:bg-hundido"
          >
            <span className="min-w-0 flex-1 break-words">
              {mostrado ? (
                <span
                  className={`tabular-nums ${
                    sinRespaldo && !editado ? "text-texto-3 line-through decoration-error" : "font-medium"
                  }`}
                >
                  {fechasLegibles(mostrado)}
                </span>
              ) : (
                <span className="text-texto-3">—</span>
              )}
              {sinRespaldo && !editado && (
                <span className="ml-2 text-xs font-semibold text-error">sin respaldo</span>
              )}
              {editado && (
                <>
                  <span className="ml-2 inline-block whitespace-nowrap rounded bg-acento-suave px-2 text-xs font-medium text-acento">
                    corregido
                  </span>
                  {dato.valor && <span className="mt-1 block text-xs text-texto-3 line-through">{fechasLegibles(dato.valor)}</span>}
                </>
              )}
            </span>
            <IconoLapiz className="mt-0.5 size-4 shrink-0 text-texto-3 group-hover:text-acento" />
          </button>
        )}
      </td>
      <td className="px-3 py-2">
        {dato.documento ? (
          <Fuente
            documento={dato.documento}
            pagina={dato.pagina}
            cita={dato.cita}
            url={urlDocumento(slug, dato.documento, dato.pagina)}
          />
        ) : (
          <span className="flex min-h-10 items-center text-xs text-texto-3">Sin fuente</span>
        )}
      </td>
      <td className="px-3 py-4">
        <span className={`inline-flex items-center gap-1 rounded-full px-2 text-xs font-medium leading-6 ${v.cls}`}>
          {sinRespaldo ? <IconoX className="size-4" /> : <v.Icono className="size-4" />}
          {v.texto}
        </span>
      </td>
      <td className="py-2 pl-3 pr-4">
        <button
          type="button"
          aria-pressed={aceptado}
          aria-label={`Aceptar ${nombre}`}
          onClick={() => onAceptar(fila.id)}
          className={`presionable inline-flex h-10 w-full items-center justify-center gap-1 rounded-lg border text-xs font-medium ${
            aceptado
              ? "border-exito bg-exito text-sobre-exito"
              : "border-control bg-superficie text-texto-2 hover:text-texto"
          }`}
        >
          {aceptado && <IconoCheck className="size-4" />}
          {aceptado ? "Aceptado" : "Aceptar"}
        </button>
      </td>
    </tr>
  );
}
