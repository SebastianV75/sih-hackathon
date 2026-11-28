"use client";

import { useRef, useState } from "react";
import type { DatoVerificado } from "@/motor/tipos";
import { urlDocumento } from "../archivos";
import { sinCita, type Fila, type Seccion } from "../extraccion";
import { IconoAlerta, IconoCheck, IconoInfo, IconoLapiz, IconoOjo, IconoX } from "../iconos";
import { FuenteChip } from "./fuente-chip";

export const VERIFICACION = {
  verificado: { texto: "Verificado", cls: "bg-emerald-50 text-emerald-800 ring-emerald-300", Icono: IconoCheck },
  verificacion_visual: { texto: "Verificar en escaneo", cls: "bg-amber-50 text-amber-900 ring-amber-300", Icono: IconoOjo },
  no_encontrado: { texto: "No encontrado", cls: "bg-slate-100 text-slate-700 ring-slate-300", Icono: IconoInfo },
  cita_no_coincide: { texto: "Cita no coincide", cls: "bg-rose-50 text-rose-800 ring-rose-300", Icono: IconoAlerta },
  sin_cita: { texto: "Sin cita", cls: "bg-white text-slate-700 ring-slate-300", Icono: IconoInfo },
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
    <section aria-labelledby={idTitulo} className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-baseline justify-between gap-3 border-b border-slate-200 px-4 py-3">
        <h2 id={idTitulo} className="text-base font-semibold text-slate-900">
          {seccion.titulo}
        </h2>
        {datos.length > 0 && (
          <span className="shrink-0 text-xs tabular-nums text-slate-500">
            {hechos} de {datos.length} aceptados
          </span>
        )}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] table-fixed text-sm">
          <caption className="sr-only">{seccion.titulo}</caption>
          <thead>
            <tr className="border-b border-slate-200 text-left text-xs text-slate-500">
              <th scope="col" className="w-[17%] px-4 py-2 font-medium">Campo</th>
              <th scope="col" className="px-3 py-2 font-medium">Valor</th>
              <th scope="col" className="w-[21%] px-3 py-2 font-medium">Fuente</th>
              <th scope="col" className="w-44 px-3 py-2 font-medium">Verificación</th>
              <th scope="col" className="w-28 px-3 py-2 text-center font-medium">Revisión</th>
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
                <tr key={f.id} className="border-t border-slate-200 bg-slate-50">
                  <th scope="colgroup" colSpan={5} className="px-4 py-2 text-left text-xs font-semibold text-slate-800">
                    {f.titulo}
                    {f.detalle && <span className="font-normal text-slate-600"> · {f.detalle}</span>}
                  </th>
                </tr>
              ) : (
                <tr key={f.id} className="border-t border-slate-100">
                  <td colSpan={5} className="px-4 py-4 text-slate-500">{f.texto}</td>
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
      className={`border-t border-slate-100 align-top transition-colors duration-150 ${
        aceptado ? "bg-emerald-50/50" : "hover:bg-slate-50/60"
      }`}
    >
      <th scope="row" className="px-4 py-3 text-left font-normal text-slate-600">
        {fila.etiqueta}
      </th>
      <td className="px-3 py-3">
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
              className="w-full rounded-md border border-acento bg-white px-2 py-1 text-sm text-slate-900"
            />
            <p className="mt-0.5 text-xs text-slate-500">Enter guarda · Esc cancela</p>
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
            className="group -mx-1.5 flex w-full items-start gap-2 rounded-md px-1.5 py-0.5 text-left hover:bg-slate-100"
          >
            <span className="min-w-0 flex-1 break-words">
              {mostrado ? (
                <span
                  className={`tabular-nums ${
                    sinRespaldo && !editado ? "text-slate-500 line-through decoration-rose-600" : "font-medium text-slate-900"
                  }`}
                >
                  {mostrado}
                </span>
              ) : (
                <span className="text-slate-500">—</span>
              )}
              {sinRespaldo && !editado && (
                <span className="ml-2 text-xs font-semibold text-rose-700">sin respaldo</span>
              )}
              {editado && (
                <>
                  <span className="ml-2 inline-block whitespace-nowrap rounded bg-acento-suave px-1.5 py-0.5 text-xs font-medium text-acento">
                    corregido
                  </span>
                  {dato.valor && <span className="mt-0.5 block text-xs text-slate-500 line-through">{dato.valor}</span>}
                </>
              )}
            </span>
            <IconoLapiz className="mt-0.5 size-3.5 shrink-0 text-slate-400 group-hover:text-acento" />
          </button>
        )}
      </td>
      <td className="px-3 py-3">
        {dato.documento ? (
          <FuenteChip
            documento={dato.documento}
            pagina={dato.pagina}
            cita={dato.cita}
            url={urlDocumento(slug, dato.documento, dato.pagina)}
          />
        ) : (
          <span className="text-xs text-slate-500">Sin fuente</span>
        )}
      </td>
      <td className="px-3 py-3">
        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${v.cls}`}>
          {sinRespaldo ? <IconoX className="size-3" /> : <v.Icono className="size-3" />}
          {v.texto}
        </span>
      </td>
      <td className="px-3 py-3 text-center">
        <button
          type="button"
          aria-pressed={aceptado}
          aria-label={`Aceptar ${nombre}`}
          onClick={() => onAceptar(fila.id)}
          className={`presionable inline-flex w-24 items-center justify-center gap-1 rounded-md border py-1 text-xs font-medium ${
            aceptado
              ? "border-emerald-700 bg-emerald-700 text-white"
              : "border-slate-300 bg-white text-slate-700 hover:border-slate-500"
          }`}
        >
          {aceptado && <IconoCheck className="size-3" />}
          {aceptado ? "Aceptado" : "Aceptar"}
        </button>
      </td>
    </tr>
  );
}
