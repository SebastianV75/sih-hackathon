import type { Alerta } from "@/motor/tipos";
import { urlDocumento } from "../archivos";
import { IconoCheck } from "../iconos";

const NIVELES = [
  { id: "alta", titulo: "Alta", borde: "border-l-rose-600", punto: "bg-rose-600" },
  { id: "media", titulo: "Media", borde: "border-l-amber-500", punto: "bg-amber-500" },
  { id: "baja", titulo: "Baja", borde: "border-l-slate-400", punto: "bg-slate-400" },
] as const;

function Origen({ fuente, slug }: { fuente: string; slug: string | undefined }) {
  const m = /^(.+?\.pdf)(?: p\. (\d+))?$/i.exec(fuente);
  const url = m ? urlDocumento(slug, m[1], m[2] ? Number(m[2]) : null) : null;
  return (
    <p className="mt-1 break-words text-xs text-slate-500">
      Fuente:{" "}
      {url ? (
        <a href={url} target="_blank" rel="noreferrer" className="font-medium text-acento underline">
          {fuente}
        </a>
      ) : (
        fuente
      )}
    </p>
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
    m.replace(/\(([\w.[\]]+)\)/g, (todo, ruta) => (nombres.has(ruta) ? `(${nombres.get(ruta)})` : todo));

  return (
    <section aria-labelledby="titulo-alertas" className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <h2 id="titulo-alertas" className="text-base font-semibold text-slate-900">
        Alertas <span className="font-normal tabular-nums text-slate-500">({alertas.length})</span>
      </h2>
      {alertas.length === 0 ? (
        <p className="mt-3 flex items-center gap-2 text-sm text-emerald-800">
          <IconoCheck className="size-4" /> No se detectaron alertas.
        </p>
      ) : (
        NIVELES.map((n) => {
          const lista = alertas.filter((a) => a.nivel === n.id);
          if (!lista.length) return null;
          return (
            <div key={n.id} className="mt-4">
              <h3 className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <span aria-hidden className={`size-2 rounded-full ${n.punto}`} />
                Prioridad {n.titulo.toLowerCase()}
                <span className="tabular-nums text-slate-500">({lista.length})</span>
              </h3>
              <ul className="mt-2 space-y-2">
                {lista.map((a, i) => (
                  <li key={i} className={`rounded-r-md border-l-4 bg-slate-50 py-2 pl-3 pr-2 ${n.borde}`}>
                    <p className="text-pretty break-words text-sm text-slate-900">{legible(a.mensaje)}</p>
                    {a.fuente && <Origen fuente={a.fuente} slug={slug} />}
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
