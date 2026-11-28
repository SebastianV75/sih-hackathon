"use client";

import { IconoCheck } from "../iconos";
import { ESTADOS, irAFila, type DatoPlano, type Estado } from "./modelo";

const CELDA: Record<Estado, string> = {
  verificado: "bg-marca text-tinta-marca",
  visual: "bg-marca-visual text-tinta-marca",
  no_encontrado: "border-[1.5px] border-dashed border-error bg-fondo text-error",
  no_coincide: "bg-error text-sobre-acento",
  sin_cita: "border border-control bg-hundido text-texto-3",
};

/** Una celda por dato, en el orden del documento. Aceptado = palomita sobre la celda. */
export function Medidor({
  datos,
  aceptados,
  conteo,
}: {
  datos: DatoPlano[];
  aceptados: Set<string>;
  conteo: { verificado: number; verificacion_visual: number; no_encontrado: number; cita_no_coincide: number };
}) {
  const leyenda = [
    { n: conteo.verificado, texto: "con cita verificada", estilo: "bg-marca" },
    { n: conteo.verificacion_visual, texto: "por cotejar en escaneo", estilo: "bg-marca-visual" },
    { n: conteo.no_encontrado, texto: "no encontrados", estilo: "border-[1.5px] border-dashed border-error" },
    { n: conteo.cita_no_coincide, texto: "cita no coincide", estilo: "bg-error" },
    // Valor presente sin documento ni cita (no sale del expediente): no cuenta como verificado ni como faltante.
    { n: datos.filter((d) => d.estado === "sin_cita").length, texto: "con valor, sin cita", estilo: "border border-control bg-hundido", opcional: true },
  ].filter((l) => !("opcional" in l && l.opcional) || l.n > 0);
  return (
    <div className="mt-6">
      <ul
        aria-label="Datos del formato, uno por celda"
        className="grid grid-cols-[repeat(auto-fill,minmax(20px,1fr))] gap-[3px] sm:grid-cols-[repeat(var(--n),minmax(0,1fr))]"
        style={{ ["--n" as string]: Math.max(datos.length, 1) }}
      >
        {datos.map((d) => {
          const ok = aceptados.has(d.fila.id);
          return (
            <li key={d.fila.id} className="min-w-0">
              <button
                type="button"
                onClick={() => irAFila(d.fila.id)}
                aria-label={`${d.fila.contexto && d.fila.contexto !== d.fila.etiqueta ? `${d.fila.contexto}: ` : ""}${d.fila.etiqueta}: ${ESTADOS[d.estado].texto}${ok ? ", aceptado" : ""}`}
                title={`${d.fila.etiqueta} · ${ESTADOS[d.estado].texto}${ok ? " · aceptado" : ""}`}
                className={`presionable relative grid h-6 w-full place-items-center rounded-[3px] before:absolute before:inset-x-0 before:-inset-y-3 before:content-[""] hover:brightness-95 ${CELDA[d.estado]}`}
              >
                {ok && <IconoCheck className="size-3.5" />}
              </button>
            </li>
          );
        })}
      </ul>
      <ul aria-label="Resumen de verificación" className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[13px] text-texto-2">
        {leyenda.map((l) => (
          <li key={l.texto} className="flex items-center gap-1.5">
            <i aria-hidden className={`inline-block size-2.5 rounded-[2px] ${l.estilo}`} />
            <b className="font-semibold tabular-nums text-texto">{l.n}</b> {l.texto}
          </li>
        ))}
      </ul>
    </div>
  );
}
