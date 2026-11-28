"use client";

import { useState } from "react";
import { Estatus } from "@/motor/tipos";
import { humanizar } from "../etiquetas";
import { IconoAlerta, IconoCheck, IconoDescarga, IconoGiro } from "../iconos";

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
        body: JSON.stringify({
          plantilla,
          resultado,
          revision: { estatus, observaciones, correcciones, abogado: abogado.trim() || undefined },
        }),
      }).catch(() => {
        throw new Error("No hay conexión con el servidor. Revisa tu red y vuelve a descargar.");
      });
      if (!res.ok) {
        throw new Error(
          `No se pudo generar el documento (código ${res.status}). Inicia una nueva consulta y vuelve a descargarlo.`,
        );
      }
      const nombre = /filename="([^"]+)"/.exec(res.headers.get("Content-Disposition") ?? "")?.[1];
      const url = URL.createObjectURL(await res.blob());
      const a = document.createElement("a");
      a.href = url;
      a.download = nombre ?? "verbatim.docx";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      setMensaje({ error: false, texto: nombre ? `Descargado: ${nombre}` : "Documento descargado" });
    } catch (e) {
      setMensaje({ error: true, texto: e instanceof Error ? e.message : "No se pudo generar el documento. Vuelve a intentarlo." });
    } finally {
      setDescargando(false);
    }
  }

  return (
    <div className="z-20 border-t-[3px] border-double border-linea bg-fondo pb-[env(safe-area-inset-bottom)] lg:sticky lg:bottom-0">
      <div className="mx-auto grid max-w-[1440px] items-end gap-x-8 gap-y-5 px-4 py-4 sm:px-8 lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:items-start">
        <fieldset className="min-w-0">
          <legend className="mb-1.5 text-sm font-medium text-texto">Estatus del documento</legend>
          <div className="flex flex-wrap gap-2">
            {Estatus.options.map((e) => (
              <label
                key={e}
                className={`presionable flex h-10 cursor-pointer items-center gap-2 rounded-md border px-3 text-sm has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-acento ${
                  estatus === e
                    ? "border-acento bg-acento-suave font-medium text-acento"
                    : "border-control bg-superficie text-texto-2 hover:border-texto-2 hover:text-texto"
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
                  className="size-4 accent-acento"
                />
                {TEXTO[e] ?? humanizar(e)}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="grid min-w-0 gap-x-6 gap-y-4 sm:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <label className="block text-sm font-medium">
            Observaciones <span className="font-normal text-texto-3">(se incluyen en el documento)</span>
            <textarea
              value={observaciones}
              onChange={(e) => setObservaciones(e.target.value)}
              rows={2}
              placeholder="Se recomienda actualizar la identificación del representante."
              className="mt-1.5 block w-full resize-none rounded-md border border-control px-3 py-2 text-base font-normal sm:text-sm"
            />
          </label>
          <label className="block text-sm font-medium">
            Abogado responsable
            <input
              value={abogado}
              onChange={(e) => setAbogado(e.target.value)}
              autoComplete="name"
              maxLength={120}
              placeholder="Lic. María Ejemplo"
              className="serif mt-1.5 block h-[3.75rem] w-full rounded-none border-0 border-b border-linea bg-transparent px-1 pt-4 text-xl font-normal italic focus-visible:outline-offset-0"
            />
          </label>
        </div>
        <div className="flex flex-col gap-1.5 lg:items-end lg:pt-7">
          <button
            type="button"
            disabled={!estatus || descargando}
            onClick={descargar}
            aria-describedby="ayuda-descarga"
            className="presionable inline-flex h-11 items-center justify-center gap-2 rounded-md bg-acento px-5 font-medium text-sobre-acento hover:bg-acento-fuerte disabled:cursor-not-allowed disabled:bg-hundido disabled:text-texto-3"
          >
            {descargando ? <IconoGiro /> : <IconoDescarga />}
            {descargando ? "Generando documento…" : "Descargar en Word"}
          </button>
          <p
            id="ayuda-descarga"
            aria-live="polite"
            className={`flex max-w-xs items-start gap-1 text-xs tabular-nums lg:text-right ${
              mensaje ? (mensaje.error ? "text-error" : "text-exito") : "text-texto-3"
            }`}
          >
            {mensaje && (mensaje.error ? <IconoAlerta className="size-4 shrink-0" /> : <IconoCheck className="size-4 shrink-0" />)}
            {mensaje?.texto ??
              (!estatus
                ? "Elige el estatus para habilitar la descarga."
                : n === 0
                  ? "Sin correcciones al documento."
                  : n === 1
                    ? "Incluye 1 corrección."
                    : `Incluye ${n} correcciones.`)}
          </p>
        </div>
      </div>
    </div>
  );
}
