"use client";

import { useAuth } from "@clerk/nextjs";
import { useState } from "react";
import { SIN_DESPACHO, SIN_SESION, SOLO_SOCIO } from "@/lib/mensajes";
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
  resultado: { modo?: string; slug?: string };
  plantilla: string;
  correcciones: Record<string, string>;
}) {
  const [estatus, setEstatus] = useState<Estatus | null>(null);
  const [observaciones, setObservaciones] = useState("");
  const [abogado, setAbogado] = useState("");
  const [descargando, setDescargando] = useState(false);
  const [mensaje, setMensaje] = useState<{ error: boolean; texto: string } | null>(null);
  const n = Object.keys(correcciones).length;
  const demo = resultado.modo === "demo" ? resultado.slug : undefined;
  // Solo orienta la interfaz: quien decide es /api/dictamen.
  const { isLoaded, isSignedIn, orgId, has } = useAuth();
  const bloqueo = demo
    ? null
    : !isLoaded
      ? "Comprobando tu sesión…"
      : !isSignedIn
        ? SIN_SESION
        : !orgId
          ? SIN_DESPACHO
          : !has({ role: "org:admin" })
            ? SOLO_SOCIO
            : null;

  async function descargar() {
    if (!estatus || bloqueo) return;
    setDescargando(true);
    setMensaje(null);
    try {
      const revision = { estatus, abogado, observaciones, correcciones };
      const res = await fetch(demo ? "/api/dictamen?demo=1" : "/api/dictamen", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // En demo basta el nombre del expediente: el servidor recalcula el resultado.
        body: JSON.stringify(demo ? { plantilla, demo, revision } : { plantilla, resultado, revision }),
      }).catch(() => {
        throw new Error("No hubo conexión con el servidor. Revisa tu red y vuelve a descargar.");
      });
      if (!res.ok) {
        const json = await res.json().catch(() => null);
        throw new Error(
          res.status === 401 || res.status === 403
            ? (json?.error ?? SIN_SESION)
            : `No se pudo generar el Word (código ${res.status}). Inicia una nueva consulta y vuelve a descargarlo.`,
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
      setMensaje({ error: false, texto: "Word descargado" });
    } catch (e) {
      setMensaje({ error: true, texto: e instanceof Error ? e.message : "No se pudo generar el Word. Vuelve a intentarlo." });
    } finally {
      setDescargando(false);
    }
  }

  return (
    <div className="z-20 border-t border-borde bg-superficie pb-[env(safe-area-inset-bottom)] lg:sticky lg:bottom-0">
      <div className="mx-auto grid max-w-[1440px] items-start gap-4 px-4 py-3 lg:grid-cols-[auto_minmax(0,1fr)_auto]">
        <fieldset className="min-w-0">
          <legend className="mb-1 text-xs font-medium text-texto-2">Estatus (decisión del abogado)</legend>
          <div className="flex flex-wrap gap-2">
            {Estatus.options.map((e) => (
              <label
                key={e}
                className={`presionable flex h-10 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm font-medium has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-acento ${
                  estatus === e ? "border-acento bg-acento-suave text-acento" : "border-control text-texto-2 hover:text-texto"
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
        <div className="grid min-w-0 gap-2 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <label className="block text-xs font-medium text-texto-2">
            Observaciones (se incluyen en el Word)
            <textarea
              value={observaciones}
              onChange={(e) => setObservaciones(e.target.value)}
              rows={2}
              placeholder="Escribe tus observaciones…"
              className="mt-1 block w-full resize-none rounded-lg border border-control px-3 py-2 text-base font-normal sm:text-sm"
            />
          </label>
          <label className="block text-xs font-medium text-texto-2">
            Abogado que revisa
            <input
              value={abogado}
              onChange={(e) => setAbogado(e.target.value)}
              autoComplete="name"
              placeholder="Lic. María Ejemplo…"
              className="mt-1 block h-10 w-full rounded-lg border border-control px-3 text-base font-normal sm:text-sm"
            />
          </label>
        </div>
        <div className="flex flex-col gap-1 lg:items-end lg:pt-5">
          <button
            type="button"
            disabled={!estatus || !!bloqueo || descargando}
            onClick={descargar}
            aria-describedby="ayuda-descarga"
            className="presionable inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-acento px-4 font-medium text-sobre-acento hover:bg-acento-fuerte disabled:cursor-not-allowed disabled:bg-hundido disabled:text-texto-3"
          >
            {descargando ? <IconoGiro /> : <IconoDescarga />}
            {descargando ? "Procesando…" : "Descargar Word"}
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
              bloqueo ??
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
