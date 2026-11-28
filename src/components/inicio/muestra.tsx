"use client";

import { useEffect, useState } from "react";
import { urlDocumentoBase } from "../archivos";
import { IconoSello } from "../iconos";
import { VisorPagina } from "../revision/visor-pdf";

const CITA = "La duración de la sociedad será de 99 años";

/**
 * Ejemplo del mecanismo: la página real del acta con la cita marcada y, encima,
 * el dato extraído con su fuente. Si el PDF no carga, queda solo la tarjeta.
 */
export function Muestra() {
  const url = urlDocumentoBase("empresa-limpia", "acta-constitutiva.pdf");
  const [pdf, setPdf] = useState<"cargando" | "listo" | "no">("cargando");

  useEffect(() => {
    if (!url) {
      // Sin URL no hay página que mostrar.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPdf("no");
      return;
    }
    let vivo = true;
    fetch(url)
      .then((r) => vivo && setPdf(r.ok ? "listo" : "no"))
      .catch(() => vivo && setPdf("no"));
    return () => {
      vivo = false;
    };
  }, [url]);

  return (
    <figure className="min-w-0">
      <div className={`relative ${pdf === "no" ? "" : "pb-0 lg:pb-16"}`}>
        {pdf !== "no" && url && (
          <div
            aria-hidden
            inert
            className="pointer-events-none h-[240px] select-none overflow-hidden rounded-xl border border-borde bg-hundido px-4 pt-4 sm:px-8 sm:pt-6 lg:h-[360px] lg:px-6"
          >
            <div className="h-full bg-white shadow-[0_1px_2px_rgba(10,15,28,0.1),0_18px_40px_-16px_rgba(10,15,28,0.45)]">
              {pdf === "listo" && <VisorPagina url={url} pagina={2} cita={CITA} controles={false} ajuste="ancho" ancla={0.3} />}
            </div>
          </div>
        )}
        <div
          className={`rounded-xl border border-borde bg-superficie p-5 shadow-tarjeta sm:p-6 ${
            pdf === "no" ? "" : "mt-3 lg:absolute lg:-left-8 lg:bottom-0 lg:mt-0 lg:w-[calc(100%-1rem)]"
          }`}
        >
          <p className="text-sm text-texto-2">Duración de la sociedad</p>
          <p className="mt-1 text-[1.0625rem] font-semibold tracking-[-0.01em]">99 años</p>
          <blockquote className="mt-3 text-[0.9375rem] leading-relaxed text-texto-2">
            “<span className="marca">{CITA}</span>”
          </blockquote>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-t border-borde pt-4">
            <span className="inline-flex max-w-full items-center gap-2 rounded-md border border-borde bg-superficie py-1 pl-2 pr-2.5">
              <i aria-hidden className="bandera" style={{ ["--bandera-color" as string]: "var(--bandera-1)", height: 14, width: 6 }} />
              <span className="folio truncate text-texto-2">acta-constitutiva.pdf · p. 2</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-exito">
              <IconoSello className="size-4" />
              Cita verificada
            </span>
          </div>
        </div>
      </div>
      <figcaption className="mt-3 text-xs text-texto-3">Ejemplo del expediente de demostración «Empresa limpia».</figcaption>
    </figure>
  );
}
