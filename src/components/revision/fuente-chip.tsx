"use client";

import { useEffect, useId, useRef } from "react";
import { IconoArchivo } from "../iconos";

/** Etiqueta "documento · p. N": muestra la cita al pasar o enfocar; el clic abre el PDF. */
export function FuenteChip({
  documento,
  pagina,
  cita,
  url,
}: {
  documento: string;
  pagina: number | null;
  cita: string | null;
  url: string | null;
}) {
  const id = useId();
  const anclaRef = useRef<HTMLSpanElement>(null);
  const popRef = useRef<HTMLSpanElement>(null);
  const cierre = useRef<ReturnType<typeof setTimeout>>(undefined);

  function mostrar() {
    clearTimeout(cierre.current);
    const pop = popRef.current;
    const ancla = anclaRef.current;
    if (!pop || !ancla || pop.matches(":popover-open")) return;
    pop.showPopover();
    const a = ancla.getBoundingClientRect();
    const { offsetWidth: w, offsetHeight: h } = pop;
    const arriba = a.bottom + h + 12 > window.innerHeight && a.top > h + 12;
    pop.style.left = `${Math.max(8, Math.min(a.left, window.innerWidth - w - 8))}px`;
    pop.style.top = `${arriba ? a.top - h - 6 : a.bottom + 6}px`;
    pop.style.setProperty("--origen", arriba ? "bottom left" : "top left");
  }
  function ocultar() {
    clearTimeout(cierre.current);
    const pop = popRef.current;
    if (pop?.matches(":popover-open")) pop.hidePopover();
  }
  // Margen para poder mover el puntero hacia la cita sin que se cierre.
  function ocultarLuego() {
    clearTimeout(cierre.current);
    cierre.current = setTimeout(ocultar, 120);
  }

  useEffect(() => {
    const alDesplazar = () => popRef.current?.matches(":popover-open") && popRef.current.hidePopover();
    window.addEventListener("scroll", alDesplazar, true);
    return () => {
      window.removeEventListener("scroll", alDesplazar, true);
      clearTimeout(cierre.current);
    };
  }, []);

  const texto = `${documento}${pagina ? ` · p. ${pagina}` : ""}`;
  const clase =
    "presionable inline-flex max-w-full items-center gap-1.5 rounded-md border px-2 py-1 text-left text-xs font-medium";
  const contenido = (
    <>
      <IconoArchivo className="size-3.5 shrink-0" />
      <span className="min-w-0 break-all">{texto}</span>
    </>
  );

  return (
    <span
      ref={anclaRef}
      className="inline-block max-w-full"
      onMouseEnter={mostrar}
      onMouseLeave={ocultarLuego}
      onFocus={mostrar}
      onBlur={ocultarLuego}
      onKeyDown={(e) => e.key === "Escape" && ocultar()}
    >
      {url ? (
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          aria-describedby={id}
          aria-label={`Abrir ${texto} en una pestaña nueva`}
          className={`${clase} border-slate-300 bg-white text-slate-700 hover:border-acento hover:text-acento`}
        >
          {contenido}
        </a>
      ) : (
        <button
          type="button"
          aria-describedby={id}
          onClick={mostrar}
          className={`${clase} border-dashed border-slate-300 text-slate-600`}
        >
          {contenido}
        </button>
      )}
      <span
        ref={popRef}
        id={id}
        popover="manual"
        role="tooltip"
        onMouseEnter={mostrar}
        onMouseLeave={ocultarLuego}
        className="cita-emergente w-80 max-w-[calc(100vw-16px)] rounded-lg border border-slate-200 bg-white p-3 text-left shadow-lg"
      >
        <span className="block text-xs font-semibold text-slate-500">Cita textual</span>
        <span className="mt-1 block text-pretty border-l-2 border-acento pl-2 text-sm text-slate-800">
          {cita ? `“${cita}”` : "Sin cita registrada."}
        </span>
        <span className="mt-2 block text-xs text-slate-500">
          {url ? "Clic para abrir el documento en esa página." : "El archivo ya no está disponible en esta sesión."}
        </span>
      </span>
    </span>
  );
}
