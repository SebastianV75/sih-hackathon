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
    <section className="entrada mx-auto mt-10 w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <h2 className="text-balance text-xl font-semibold text-slate-900">{titulo}</h2>
      <p className="mt-1 text-pretty text-sm text-slate-600">
        {demo
          ? "Procesando el expediente de demostración."
          : "Puede tardar de 30 a 90 segundos. No cierres la página."}
      </p>
      <p className="sr-only" role="status">
        Paso {paso + 1} de {PASOS.length}: {PASOS[paso]}
      </p>
      <ol className="mt-6 space-y-3">
        {PASOS.map((p, i) => (
          <li key={p} aria-current={i === paso ? "step" : undefined} className="flex items-center gap-3">
            <span
              className={`grid size-7 shrink-0 place-items-center rounded-full ${
                i < paso
                  ? "bg-acento text-white"
                  : i === paso
                    ? "bg-acento-suave text-acento"
                    : "border border-slate-300"
              }`}
            >
              {i < paso ? <IconoCheck className="size-4" /> : i === paso ? <IconoGiro className="size-4" /> : null}
            </span>
            <span className={i === paso ? "font-medium text-slate-900" : i < paso ? "text-slate-700" : "text-slate-500"}>
              {p}
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-6 text-right text-sm tabular-nums text-slate-500">{segundos} s</p>
    </section>
  );
}
