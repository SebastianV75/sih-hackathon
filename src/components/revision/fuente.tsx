"use client";

import { useState } from "react";
import { IconoSalida } from "../iconos";

/**
 * Cita textual compuesta como en un documento: la frase exacta del original
 * y, debajo, el folio (documento · página) que abre el PDF en esa página.
 */
export function Fuente({
  documento,
  pagina,
  cita,
  url,
  tachada = false,
}: {
  documento: string;
  pagina: number | null;
  cita: string | null;
  url: string | null;
  /** La cita no coincide con el documento: se muestra tachada. */
  tachada?: boolean;
}) {
  const [abierta, setAbierta] = useState(false);
  const folio = pagina ? `${documento} · p. ${pagina}` : documento;
  const etiqueta = pagina ? `${documento}, página ${pagina}` : documento;

  return (
    <figure className={`min-w-0 ${cita ? "-ms-2" : ""}`}>
      {cita && (
        <button
          type="button"
          aria-expanded={abierta}
          aria-label={`Cita textual: ${cita}`}
          onClick={() => setAbierta(!abierta)}
          className="group block w-full max-w-[62ch] rounded-sm py-0.5 text-left"
        >
          <span
            className={`colgante serif block break-words text-base italic text-texto-2 group-hover:text-texto ${
              abierta ? "" : "line-clamp-2"
            } ${tachada ? "line-through decoration-error" : ""}`}
          >
            {cita}”
          </span>
        </button>
      )}
      <figcaption className={cita ? "mt-0.5 ps-2" : ""}>
        {url ? (
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            aria-label={`Abrir ${etiqueta} en una pestaña nueva`}
            className="folio inline-flex min-h-8 items-center gap-1.5 break-all text-texto-2 underline decoration-borde underline-offset-4 hover:text-acento hover:decoration-acento"
          >
            <span translate="no">{folio}</span>
            <IconoSalida className="size-3.5 shrink-0" />
          </a>
        ) : (
          <span
            title="El archivo ya no está disponible en esta sesión"
            className="folio inline-flex min-h-8 items-center break-all text-texto-3"
          >
            {folio}
          </span>
        )}
      </figcaption>
    </figure>
  );
}
