import type { Alerta } from "@/motor/tipos";
import { urlDocumento } from "../archivos";
import { fechasLegibles } from "../formato";
import { IconoAlerta, IconoCheck, IconoInfo } from "../iconos";

const NIVELES = [
  { id: "alta", titulo: "Prioridad alta", color: "text-error", Icono: IconoAlerta },
  { id: "media", titulo: "Prioridad media", color: "text-aviso", Icono: IconoAlerta },
  { id: "baja", titulo: "Prioridad baja", color: "text-texto-2", Icono: IconoInfo },
] as const;

function Origen({ fuente, slug }: { fuente: string; slug: string | undefined }) {
  const m = /^(.+?\.pdf)(?: p\. (\d+))?$/i.exec(fuente);
  const url = m ? urlDocumento(slug, m[1], m[2] ? Number(m[2]) : null) : null;
  return url ? (
    <a href={url} target="_blank" rel="noreferrer" className="flex min-h-10 items-center break-all text-xs font-medium text-acento underline">
      Abrir {fuente}
    </a>
  ) : (
    <p className="mt-1 break-words text-xs text-texto-3">Fuente: {fechasLegibles(fuente)}</p>
  );
}

export function PanelAlertas({
  alertas,
  slug,
  nombres,
}: {
  alertas: Alerta[];
  slug: string | undefined;
  /** Ruta de dato -> nombre legible, para los mensajes que citan una ruta. */
  nombres: Map<string, string>;
}) {
  const legible = (m: string) =>
    fechasLegibles(
      m.replace(/\(([\w.[\]]+)\)/g, (todo, ruta) => (nombres.has(ruta) ? `(${nombres.get(ruta)})` : todo)),
    );

  return (
    <section aria-labelledby="titulo-alertas" aria-live="polite" className="rounded-xl border border-borde bg-superficie p-4">
      <h2 id="titulo-alertas" className="text-base font-semibold">
        Alertas <span className="font-normal tabular-nums text-texto-3">({alertas.length})</span>
      </h2>
      {alertas.length === 0 ? (
        <p className="mt-2 flex items-start gap-2 text-sm text-exito">
          <IconoCheck className="mt-0.5 size-4 shrink-0" /> Sin alertas. Revisa los datos y elige el estatus.
        </p>
      ) : (
        NIVELES.map((n) => {
          const lista = alertas.filter((a) => a.nivel === n.id);
          if (!lista.length) return null;
          return (
            <div key={n.id} className="mt-4">
              <h3 className={`text-sm font-semibold ${n.color}`}>
                {n.titulo} <span className="font-normal tabular-nums">({lista.length})</span>
              </h3>
              <ul className="mt-2 space-y-3">
                {lista.map((a, i) => (
                  <li key={i} className="flex gap-2">
                    <n.Icono className={`mt-0.5 size-4 shrink-0 ${n.color}`} />
                    <div className="min-w-0">
                      <p className="break-words text-sm">{legible(a.mensaje)}</p>
                      {a.fuente && <Origen fuente={a.fuente} slug={slug} />}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          );
        })
      )}
    </section>
  );
}
