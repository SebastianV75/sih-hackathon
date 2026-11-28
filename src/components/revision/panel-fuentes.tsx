// Muestra las fuentes externas de cualquier plantilla recorriendo su estructura.
import type { Textos } from "../etiquetas";
import { fmtFecha } from "../formato";
import { IconoAlerta, IconoCheck } from "../iconos";

const esObjeto = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === "object" && !Array.isArray(v);

function Valor({ clave, valor, t }: { clave: string; valor: unknown; t: Textos }) {
  if (typeof valor === "boolean") {
    const [si, no] = t.booleanos[clave] ?? [`${t.campo(clave)}: sí`, `${t.campo(clave)}: no`];
    return (
      <span className={`inline-flex items-center gap-1 text-xs font-medium ${valor ? "text-emerald-800" : "text-rose-700"}`}>
        {valor ? <IconoCheck className="size-3.5" /> : <IconoAlerta className="size-3.5" />}
        {valor ? si : no}
      </span>
    );
  }
  if (Array.isArray(valor)) {
    return (
      <ul className="list-disc pl-4">
        {valor.map((x, i) => (
          <li key={i}>{String(x)}</li>
        ))}
      </ul>
    );
  }
  if (typeof valor === "number" && clave === "similitud") return <>{Math.round(valor * 100)}%</>;
  const s = String(valor ?? "—");
  return <>{/^\d{4}-\d{2}-\d{2}/.test(s) ? fmtFecha(s) : s}</>;
}

function Registro({ datos, t }: { datos: Record<string, unknown>; t: Textos }) {
  return (
    <dl className="space-y-0.5 text-xs">
      {Object.entries(datos).map(([k, v]) =>
        typeof v === "boolean" ? (
          <div key={k}>
            <dt className="sr-only">{t.campo(k)}</dt>
            <dd>
              <Valor clave={k} valor={v} t={t} />
            </dd>
          </div>
        ) : (
          <div key={k} className="break-words">
            <dt className="inline text-slate-500">{t.campo(k)}: </dt>
            <dd className={`tabular-nums text-slate-900 ${Array.isArray(v) ? "block" : "inline"}`}>
              <Valor clave={k} valor={v} t={t} />
            </dd>
          </div>
        ),
      )}
    </dl>
  );
}

export function PanelFuentes({ fuentes, t }: { fuentes: unknown; t: Textos }) {
  const entradas = esObjeto(fuentes) ? Object.entries(fuentes) : [];
  const simples = entradas.filter(([, v]) => !v || typeof v !== "object");
  const bloques = entradas.filter(([, v]) => !!v && typeof v === "object");

  return (
    <section aria-labelledby="titulo-fuentes" className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <h2 id="titulo-fuentes" className="text-base font-semibold text-slate-900">
        Fuentes externas <span className="font-normal text-slate-500">(simuladas)</span>
      </h2>
      {entradas.length === 0 ? (
        <p className="mt-3 text-sm text-slate-600">No hay registros de fuentes externas para esta consulta.</p>
      ) : (
        <>
          <div className="mt-2 divide-y divide-slate-100">
            {bloques.map(([clave, v]) => {
              const riesgo = t.riesgo.includes(clave);
              return (
                <div key={clave} className="py-3">
                  <h3 className="mb-1 text-xs font-semibold text-slate-700">{t.campo(clave)}</h3>
                  {Array.isArray(v) ? (
                    v.length === 0 ? (
                      <p className="flex items-center gap-1 text-xs font-medium text-emerald-800">
                        <IconoCheck className="size-3.5" /> {t.vacios[clave] ?? "Sin registros"}
                      </p>
                    ) : (
                      <ul className="space-y-2">
                        {v.map((x, i) => (
                          <li key={i} className={riesgo ? "rounded-md bg-rose-50 p-2 ring-1 ring-inset ring-rose-200" : ""}>
                            {esObjeto(x) ? <Registro datos={x} t={t} /> : <span className="text-xs">{String(x)}</span>}
                          </li>
                        ))}
                      </ul>
                    )
                  ) : (
                    <Registro datos={v as Record<string, unknown>} t={t} />
                  )}
                </div>
              );
            })}
          </div>
          {simples.length > 0 && (
            <div className="border-t border-slate-200 pt-3">
              <Registro datos={Object.fromEntries(simples)} t={t} />
            </div>
          )}
        </>
      )}
    </section>
  );
}
