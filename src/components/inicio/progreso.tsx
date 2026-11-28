"use client";

import { useEffect, useState } from "react";
import { IconoCheck, IconoGiro } from "../iconos";

const PASOS = [
  "Leyendo documentos",
  "Extrayendo datos",
  "Verificando citas",
  "Consultando fuentes",
  "Generando alertas",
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
    <section aria-busy="true" className="mx-auto mt-8 w-full max-w-xl rounded-xl border border-borde bg-superficie p-4">
      <h2 className="text-lg font-semibold">{titulo}</h2>
      <p className="mt-1 text-sm text-texto-2">
        Procesando…{" "}
        {demo ? "Es un expediente de demostración." : "Puede tardar de 30 a 90 segundos. Deja abierta esta página."}
      </p>
      <p className="sr-only" role="status">
        Paso {paso + 1} de {PASOS.length}: {PASOS[paso]}
      </p>
      <ol className="mt-4 space-y-2">
        {PASOS.map((p, i) => (
          <li key={p} aria-current={i === paso ? "step" : undefined} className="flex items-center gap-3 text-sm">
            <span
              className={`grid size-6 shrink-0 place-items-center rounded-full ${
                i < paso ? "bg-acento text-sobre-acento" : i === paso ? "bg-acento-suave text-acento" : "bg-hundido"
              }`}
            >
              {i < paso ? <IconoCheck className="size-4" /> : i === paso ? <IconoGiro className="size-4" /> : null}
            </span>
            <span className={i === paso ? "font-medium" : i < paso ? "text-texto-2" : "text-texto-3"}>{p}</span>
          </li>
        ))}
      </ol>
      <div aria-hidden className="mt-4 space-y-2">
        {[0, 1, 2].map((i) => (
          <div key={i} className="grid animate-pulse grid-cols-[1fr_2fr_1fr] gap-3">
            <span className="h-4 rounded bg-hundido" />
            <span className="h-4 rounded bg-hundido" />
            <span className="h-4 rounded bg-hundido" />
          </div>
        ))}
      </div>
      <p className="mt-2 text-right text-xs tabular-nums text-texto-3">{segundos} s</p>
    </section>
  );
}
