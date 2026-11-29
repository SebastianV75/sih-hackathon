"use client";

import { IconoSalida } from "../iconos";

/**
 * Chip de fuente: bandera del documento y "documento · p. N". Abre la página en el panel;
 * el icono contiguo abre el PDF en una pestaña nueva.
 */
export function ChipFuente({
  documento,
  pagina,
  color,
  url,
  seleccionada = false,
  onAbrir,
  nota,
}: {
  documento: string;
  pagina: number | null;
  color: string;
  url: string | null;
  seleccionada?: boolean;
  onAbrir: () => void;
  /** Texto adicional, p. ej. "escaneada". */
  nota?: string;
}) {
  const folio = `${documento}${pagina ? ` · p. ${pagina}` : ""}${nota ? ` · ${nota}` : ""}`;
  const etiqueta = pagina ? `${documento}, página ${pagina}` : documento;
  return (
    <span className="inline-flex max-w-full items-center gap-0.5">
      <button
        type="button"
        onClick={onAbrir}
        aria-pressed={seleccionada}
        aria-label={`Ver ${folio} en el panel`}
        className={`presionable inline-flex min-h-11 min-w-0 items-center gap-2 rounded-lg bg-superficie py-1 pl-2 pr-2.5 text-texto-2 ring-1 transition-[box-shadow] hover:ring-control hover:text-texto lg:min-h-8 ${
          seleccionada ? "ring-[1.5px] ring-texto text-texto" : "ring-borde/60"
        }`}
      >
        <i aria-hidden className="bandera" style={{ ["--bandera-color" as string]: color, height: 14, width: 6 }} />
        <span translate="no" className="folio truncate" title={folio}>
          {folio}
        </span>
      </button>
      {url ? (
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          aria-label={`Abrir ${etiqueta} en una pestaña nueva`}
          className="presionable grid size-11 shrink-0 place-items-center rounded-md text-texto-3 hover:bg-hundido hover:text-texto lg:size-8"
        >
          <IconoSalida className="size-4" />
        </a>
      ) : null}
    </span>
  );
}
