import type { Alerta } from "@/motor/tipos";
import { urlDocumento } from "../archivos";
import { fechasLegibles } from "../formato";
import { IconoAlerta, IconoInfo, IconoSalida, IconoSello } from "../iconos";

const NIVELES = [
  { id: "alta", titulo: "Prioridad alta", color: "text-error", Icono: IconoAlerta },
  { id: "media", titulo: "Prioridad media", color: "text-aviso", Icono: IconoAlerta },
  { id: "baja", titulo: "Prioridad baja", color: "text-texto-2", Icono: IconoInfo },
] as const;

function Origen({ fuente, slug }: { fuente: string; slug: string | undefined }) {
  const m = /^(.+?\.pdf)(?: p\. (\d+))?$/i.exec(fuente);
  const url = m ? urlDocumento(slug, m[1], m[2] ? Number(m[2]) : null) : null;
  return url ? (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      aria-label={`Abrir ${fuente} en una pestaña nueva`}
      className="folio inline-flex min-h-8 items-center gap-1.5 break-all text-texto-2 underline decoration-borde underline-offset-4 hover:text-acento hover:decoration-acento"
    >
      {fuente.replace(/ p\. (\d+)$/, " · p. $1")}
      <IconoSalida className="size-3.5 shrink-0" />
    </a>
  ) : (
    <p className="mt-1.5 break-words text-xs text-texto-3">{fechasLegibles(fuente)}</p>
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

  let n = 0;
  return (
    <section aria-labelledby="titulo-alertas" aria-live="polite">
      <h2 id="titulo-alertas" className="serif flex items-baseline justify-between border-b border-linea pb-2 text-xl font-medium">
        Alertas
        <span className="font-sans text-sm font-normal tabular-nums text-texto-3">{alertas.length}</span>
      </h2>
      {alertas.length === 0 ? (
        <p className="mt-3 flex items-start gap-2 text-sm text-exito">
          <IconoSello className="mt-0.5 size-4 shrink-0" /> Sin alertas. Revisa los datos y elige el estatus.
        </p>
      ) : (
        NIVELES.map((nv) => {
          const lista = alertas.filter((a) => a.nivel === nv.id);
          if (!lista.length) return null;
          return (
            <div key={nv.id} className="mt-5">
              <h3 className={`flex items-center gap-1.5 text-sm font-medium ${nv.color}`}>
                <nv.Icono className="size-4 shrink-0" />
                {nv.titulo}
              </h3>
              <ol className="mt-1 divide-y divide-borde">
                {lista.map((a, i) => {
                  n += 1;
                  return (
                    <li key={i} className="grid grid-cols-[1.25rem_minmax(0,1fr)] gap-x-2 py-3">
                      <span className="folio pt-0.5 text-texto-3">{n}</span>
                      <div className="min-w-0">
                        <p className="break-words text-sm text-texto">{legible(a.mensaje)}</p>
                        {a.fuente && <Origen fuente={a.fuente} slug={slug} />}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          );
        })
      )}
    </section>
  );
}
