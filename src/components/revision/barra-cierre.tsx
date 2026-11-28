"use client";

import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { useRef, useState } from "react";
import { Estatus } from "@/motor/tipos";
import { humanizar } from "../etiquetas";
import { IconoAlerta, IconoCheck, IconoDescarga, IconoGiro } from "../iconos";

const TEXTO: Partial<Record<Estatus, string>> = {
  procedente: "Procedente",
  procedente_con_observaciones: "Procedente con observaciones",
  no_procedente: "No procedente",
};

const CAMPO =
  "mt-1 block w-full rounded-md border border-control bg-superficie px-3 text-base text-texto transition-colors duration-150 hover:border-texto-3 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-enlace sm:text-sm";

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
  const area = useRef<HTMLTextAreaElement>(null);
  const n = Object.keys(correcciones).length;

  // Crece con el texto hasta 3 líneas.
  function ajustar() {
    const el = area.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 84)}px`;
  }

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
    <div className="@container z-20 mt-auto border-t border-borde bg-fondo pb-[env(safe-area-inset-bottom)] lg:shadow-[0_-8px_20px_-14px_rgba(10,15,28,0.28)] lg:sticky lg:bottom-0">
      <div className="grid gap-x-6 gap-y-4 px-4 py-4 sm:px-6 @2xl:grid-cols-[minmax(0,1fr)_auto] @2xl:items-end">
        <div className="min-w-0">
          <span id="etq-estatus" className="text-xs font-medium text-texto-2">
            Estatus del documento
          </span>
          <ToggleGroup
            aria-labelledby="etq-estatus"
            value={estatus ? [estatus] : []}
            onValueChange={(v) => {
              setEstatus((v[0] as Estatus | undefined) ?? null);
              setMensaje(null);
            }}
            className="mt-1 flex flex-col overflow-hidden rounded-md border border-control bg-superficie @lg:inline-flex @lg:flex-row"
          >
            {Estatus.options.map((e) => (
              <Toggle
                key={e}
                value={e}
                className="presionable flex h-11 items-center justify-center whitespace-nowrap border-b border-control px-4 text-[13px] font-medium text-texto-2 outline-none last:border-b-0 hover:bg-hundido hover:text-texto focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-enlace data-[pressed]:bg-acento data-[pressed]:text-sobre-acento @lg:h-10 @lg:border-b-0 @lg:border-r @lg:last:border-r-0"
              >
                {TEXTO[e] ?? humanizar(e)}
              </Toggle>
            ))}
          </ToggleGroup>
        </div>
        <div className="flex flex-col gap-1.5 @2xl:items-end">
          <button
            type="button"
            disabled={!estatus || descargando}
            onClick={descargar}
            aria-describedby="ayuda-descarga"
            className="presionable inline-flex h-11 items-center justify-center gap-2 rounded-md bg-acento px-5 text-sm font-medium text-sobre-acento hover:bg-acento-fuerte disabled:cursor-not-allowed disabled:bg-hundido disabled:text-texto-3"
          >
            {descargando ? <IconoGiro /> : <IconoDescarga />}
            {descargando ? "Generando documento…" : "Descargar Word"}
          </button>
          <p
            id="ayuda-descarga"
            aria-live="polite"
            className={`flex max-w-xs items-start gap-1 text-xs tabular-nums @2xl:text-right ${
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
        <div className="grid min-w-0 gap-x-4 gap-y-3 @2xl:col-span-2 @2xl:grid-cols-[minmax(0,1fr)_14rem]">
          <label className="block text-xs font-medium text-texto-2">
            Observaciones <span className="font-normal text-texto-3">(van en el documento)</span>
            <textarea
              ref={area}
              value={observaciones}
              onChange={(e) => {
                setObservaciones(e.target.value);
                ajustar();
              }}
              rows={1}
              placeholder="Se recomienda actualizar la identificación del representante."
              className={`${CAMPO} h-11 resize-none overflow-y-auto py-[0.6rem] leading-5 font-normal @2xl:h-10 @2xl:py-2`}
            />
          </label>
          <label className="block text-xs font-medium text-texto-2">
            Abogado responsable
            <input
              value={abogado}
              onChange={(e) => setAbogado(e.target.value)}
              autoComplete="name"
              maxLength={120}
              placeholder="Lic. María Ejemplo"
              className={`${CAMPO} h-11 font-normal @2xl:h-10`}
            />
          </label>
        </div>
      </div>
    </div>
  );
}
