"use client";

import { useState } from "react";
import { Estatus } from "@/motor/tipos";
import { humanizar } from "../etiquetas";
import { IconoDescarga, IconoGiro } from "../iconos";

const TEXTO: Partial<Record<Estatus, string>> = {
  procedente: "Procedente",
  procedente_con_observaciones: "Procedente con observaciones",
  no_procedente: "No procedente",
};

export function BarraCierre({
  resultado,
  plantilla,
  correcciones,
}: {
  resultado: object;
  plantilla: string;
  correcciones: Record<string, string>;
}) {
  const [estatus, setEstatus] = useState<Estatus | null>(null);
  const [observaciones, setObservaciones] = useState("");
  const [abogado, setAbogado] = useState("");
  const [descargando, setDescargando] = useState(false);
  const [mensaje, setMensaje] = useState<{ error: boolean; texto: string } | null>(null);
  const n = Object.keys(correcciones).length;

  async function descargar() {
    if (!estatus) return;
    setDescargando(true);
    setMensaje(null);
    try {
      const res = await fetch("/api/dictamen", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plantilla, resultado, revision: { estatus, observaciones, correcciones } }),
      });
      if (!res.ok) throw new Error("No se pudo generar el documento. Intenta de nuevo.");
      const nombre = /filename="([^"]+)"/.exec(res.headers.get("Content-Disposition") ?? "")?.[1];
      const url = URL.createObjectURL(await res.blob());
      const a = document.createElement("a");
      a.href = url;
      a.download = nombre ?? "documento.docx";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      setMensaje({ error: false, texto: "Documento descargado." });
    } catch (e) {
      setMensaje({ error: true, texto: e instanceof Error ? e.message : "Error desconocido." });
    } finally {
      setDescargando(false);
    }
  }

  return (
    <div className="z-20 border-t border-slate-300 bg-white pb-[env(safe-area-inset-bottom)] shadow-lg lg:sticky lg:bottom-0">
      <div className="mx-auto grid max-w-[1440px] items-start gap-4 px-5 py-3 lg:grid-cols-[auto_minmax(0,1fr)_auto]">
        <fieldset>
          <legend className="mb-1.5 text-xs font-semibold text-slate-700">Estatus (decisión del abogado)</legend>
          <div className="flex flex-wrap gap-2">
            {Estatus.options.map((e) => (
              <label
                key={e}
                className={`presionable cursor-pointer rounded-lg border px-3 py-2 text-sm font-medium has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-acento ${
                  estatus === e
                    ? "border-acento bg-acento text-white"
                    : "border-slate-300 bg-white text-slate-700 hover:border-slate-500"
                }`}
              >
                <input
                  type="radio"
                  name="estatus"
                  value={e}
                  checked={estatus === e}
                  onChange={() => {
                    setEstatus(e);
                    setMensaje(null);
                  }}
                  className="sr-only"
                />
                {TEXTO[e] ?? humanizar(e)}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="grid gap-2 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <label className="block text-xs font-semibold text-slate-700">
            Observaciones (se incluyen en el documento)
            <textarea
              value={observaciones}
              onChange={(e) => setObservaciones(e.target.value)}
              rows={2}
              className="mt-1.5 block w-full resize-none rounded-lg border border-slate-300 px-3 py-1.5 text-base font-normal text-slate-900 sm:text-sm"
            />
          </label>
          <label className="block text-xs font-semibold text-slate-700">
            Abogado que revisa
            <input
              value={abogado}
              onChange={(e) => setAbogado(e.target.value)}
              autoComplete="name"
              className="mt-1.5 block w-full rounded-lg border border-slate-300 px-3 py-2 text-base font-normal text-slate-900 sm:text-sm"
            />
          </label>
        </div>
        <div className="flex flex-col gap-1.5 lg:items-end lg:pt-5">
          <button
            type="button"
            disabled={!estatus || descargando}
            onClick={descargar}
            aria-describedby="ayuda-descarga"
            className="presionable inline-flex items-center justify-center gap-2 rounded-lg bg-acento px-5 py-2.5 font-medium text-white shadow-sm hover:bg-acento-fuerte disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 disabled:shadow-none"
          >
            {descargando ? <IconoGiro /> : <IconoDescarga />}
            {descargando ? "Generando…" : "Descargar documento (.docx)"}
          </button>
          <p
            id="ayuda-descarga"
            role="status"
            className={`text-xs tabular-nums ${mensaje?.error ? "text-rose-700" : "text-slate-600"}`}
          >
            {mensaje?.texto ??
              (!estatus
                ? "Elige un estatus para habilitar la descarga."
                : n === 0
                  ? "Sin correcciones."
                  : n === 1
                    ? "Incluye 1 corrección."
                    : `Incluye ${n} correcciones.`)}
          </p>
        </div>
      </div>
    </div>
  );
}
