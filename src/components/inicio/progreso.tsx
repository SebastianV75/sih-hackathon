"use client";

import { useEffect, useState } from "react";
import { IconoCheck, IconoGiro } from "../iconos";

const PASOS = [
  "Lectura de los documentos",
  "Extracción de los datos",
  "Cotejo de cada cita con el original",
  "Consulta de registros externos",
  "Redacción de alertas",
];

export function Progreso({ demo, titulo }: { demo: boolean; titulo: string }) {
  const [segundos, setSegundos] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setSegundos((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);
  // Avance estimado: el último paso permanece activo hasta que llega la respuesta.
  const paso = Math.min(PASOS.length - 1, Math.floor(segundos / (demo ? 1 : 12)));

  return (
    <section aria-busy="true" aria-labelledby="titulo-progreso" className="mx-auto w-full max-w-2xl py-16">
      <h1 id="titulo-progreso" className="serif text-2xl font-normal">
        Procesando el expediente
      </h1>
      <p className="serif mt-2 text-lg italic text-texto-2">{titulo}</p>
      <p className="mt-4 text-texto-2">
        {demo
          ? "Expediente de demostración: se abre en unos segundos."
          : "Suele tardar de 30 a 90 segundos. Mantén esta página abierta."}
      </p>
      <p className="sr-only" role="status">
        Paso {paso + 1} de {PASOS.length}: {PASOS[paso]}
      </p>
      <ol className="mt-10 divide-y divide-borde border-y border-linea">
        {PASOS.map((p, i) => (
          <li
            key={p}
            aria-current={i === paso ? "step" : undefined}
            className="grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-3 py-3.5"
          >
            <span className="folio text-texto-3">{String(i + 1).padStart(2, "0")}</span>
            <span
              className={
                i === paso ? "serif text-lg font-medium" : i < paso ? "serif text-lg text-texto-2" : "serif text-lg text-texto-3"
              }
            >
              {p}
            </span>
            <span className="grid size-5 place-items-center text-acento">
              {i < paso ? <IconoCheck className="size-4" /> : i === paso ? <IconoGiro className="size-4" /> : null}
            </span>
          </li>
        ))}
      </ol>
      <p className="folio mt-3 text-right text-texto-3">{segundos} s</p>
    </section>
  );
}
