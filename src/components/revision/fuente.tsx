"use client";

import { useState } from "react";
import { IconoArchivo } from "../iconos";

/** Documento y página como enlace; la cita se ve recortada y se expande en su lugar. */
export function Fuente({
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
  const [abierta, setAbierta] = useState(false);
  const texto = pagina ? `${documento}, p. ${pagina}` : documento;
  const contenido = (
    <>
      <IconoArchivo className="size-4 shrink-0" />
      <span className="min-w-0 break-all tabular-nums">{texto}</span>
    </>
  );

  return (
    <div className="min-w-0">
      {url ? (
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          aria-label={`Abrir ${texto} en una pestaña nueva`}
          className="flex min-h-10 items-center gap-2 rounded-lg text-xs font-medium text-acento hover:underline"
        >
          {contenido}
        </a>
      ) : (
        <span title="El archivo ya no está disponible en esta sesión" className="flex min-h-10 items-center gap-2 text-xs text-texto-2">
          {contenido}
        </span>
      )}
      {cita && (
        <button
          type="button"
          aria-expanded={abierta}
          onClick={() => setAbierta(!abierta)}
          className="flex min-h-10 w-full items-start rounded-lg text-left text-xs text-texto-2 hover:text-texto"
        >
          <span className={`max-w-[70ch] break-words ${abierta ? "block" : "line-clamp-2"}`}>“{cita}”</span>
        </button>
      )}
    </div>
  );
}
