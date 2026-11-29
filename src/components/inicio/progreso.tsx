"use client";

import { useEffect, useRef, useState } from "react";
import { IconoCheck } from "../iconos";

const PASOS = [
  "Lectura de los documentos",
  "Extracción de los datos",
  "Cotejo de cada cita con el original",
  "Consulta de registros externos",
  "Redacción de alertas",
];
const CELDAS_POR_PASO = 4;

export function Progreso({ demo, titulo }: { demo: boolean; titulo: string }) {
  const [segundos, setSegundos] = useState(0);
  const refTitulo = useRef<HTMLHeadingElement | null>(null);
  useEffect(() => {
    const t = setInterval(() => setSegundos((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);
  // El botón de envío desaparece al procesar: se mueve el foco al título del progreso.
  useEffect(() => {
    refTitulo.current?.focus();
  }, []);
  // Avance estimado: el último paso permanece activo hasta que llega la respuesta.
  const paso = Math.min(PASOS.length - 1, Math.floor(segundos / (demo ? 1 : 12)));
  const total = PASOS.length * CELDAS_POR_PASO;
  const llenas = paso * CELDAS_POR_PASO;

  return (
    <section aria-busy="true" aria-labelledby="titulo-progreso" className="mx-auto w-full max-w-2xl py-16">
      <h1 id="titulo-progreso" ref={refTitulo} tabIndex={-1} className="text-2xl font-semibold outline-none">
        Procesando el expediente
      </h1>
      <p className="mt-2 text-lg text-texto-2">{titulo}</p>
      <p className="mt-4 text-texto-2">
        {demo
          ? "Expediente de demostración: se abre en unos segundos."
          : "Suele tardar de 30 a 90 segundos. Mantén esta página abierta."}
      </p>
      <p className="sr-only" role="status">
        Paso {paso + 1} de {PASOS.length}: {PASOS[paso]}
      </p>
      <div aria-hidden className="mt-8 grid gap-[3px]" style={{ gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))` }}>
        {Array.from({ length: total }, (_, i) => (
          <i
            key={i}
            className={`h-2.5 rounded-[2px] ${
              i < llenas
                ? "bg-marca"
                : i < llenas + CELDAS_POR_PASO
                  ? i === llenas
                    ? "bg-marca"
                    : "animate-pulse bg-marca/60"
                  : "bg-relleno"
            }`}
          />
        ))}
      </div>
      <ol className="mt-6 space-y-1">
        {PASOS.map((p, i) => (
          <li
            key={p}
            aria-current={i === paso ? "step" : undefined}
            className={`flex items-center gap-3 py-1.5 text-sm ${
              i === paso ? "font-medium text-texto" : i < paso ? "text-texto-2" : "text-texto-3"
            }`}
          >
            <span
              className={`grid size-5 shrink-0 place-items-center rounded-full border ${
                i < paso ? "border-transparent bg-marca text-tinta-marca" : i === paso ? "border-texto" : "border-borde"
              }`}
            >
              {i < paso ? <IconoCheck className="size-3" /> : null}
            </span>
            {p}
          </li>
        ))}
      </ol>
      <p className="folio mt-4 text-right text-texto-3">{segundos} s</p>
    </section>
  );
}
