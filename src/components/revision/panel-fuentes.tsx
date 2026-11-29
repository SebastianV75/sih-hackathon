// Muestra las fuentes externas de cualquier plantilla recorriendo su estructura.
import type { Textos } from "../etiquetas";
import { fechasLegibles, fmtPorcentaje } from "../formato";
import { IconoAlerta, IconoCheck } from "../iconos";

const esObjeto = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === "object" && !Array.isArray(v);

function Valor({ clave, valor, t }: { clave: string; valor: unknown; t: Textos }) {
  if (typeof valor === "boolean") {
    const [si, no] = t.booleanos[clave] ?? [`${t.campo(clave)}: sí`, `${t.campo(clave)}: no`];
    return (
      <span className={`inline-flex items-center gap-1 text-sm font-medium ${valor ? "text-exito" : "text-error"}`}>
        {valor ? <IconoCheck className="size-4" /> : <IconoAlerta className="size-4" />}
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
  if (typeof valor === "number" && clave === "similitud") return <>{fmtPorcentaje(valor)}</>;
  return <>{fechasLegibles(String(valor ?? "—"))}</>;
}

function Registro({ datos, t }: { datos: Record<string, unknown>; t: Textos }) {
  return (
    <dl className="space-y-0.5 text-sm">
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
            <dt className="inline text-texto-3">{t.campo(k)}: </dt>
            <dd className={`tabular-nums text-texto ${Array.isArray(v) ? "block" : "inline"}`}>
              <Valor clave={k} valor={v} t={t} />
            </dd>
          </div>
        ),
      )}
    </dl>
  );
}

export function PanelFuentes({ fuentes, t, nivel = 3 }: { fuentes: unknown; t: Textos; nivel?: 2 | 3 }) {
  const entradas = esObjeto(fuentes) ? Object.entries(fuentes) : [];
  const simples = entradas.filter(([, v]) => !v || typeof v !== "object");
  const bloques = entradas.filter(([, v]) => !!v && typeof v === "object");
  const Titulo = nivel === 2 ? "h2" : "h3";
  const Sub = nivel === 2 ? "h3" : "h4";

  return (
    <section aria-labelledby="titulo-fuentes">
      <Titulo id="titulo-fuentes" className={nivel === 2 ? "text-base font-semibold tracking-[-0.01em]" : "text-sm font-semibold"}>
        Fuentes externas (simuladas)
      </Titulo>
      <p className="mt-1 text-xs text-texto-3">Consultas simuladas para la demostración.</p>
      {entradas.length === 0 ? (
        <p className="mt-3 text-sm text-texto-2">
          No hay registros para esta consulta. Verifica el dato directamente en la fuente.
        </p>
      ) : (
        <div className="mt-3 space-y-2.5">
          {bloques.map(([clave, v]) => {
            const riesgo = t.riesgo.includes(clave);
            return (
              <div key={clave} className="rounded-lg bg-superficie p-3.5 shadow-suave ring-1 ring-borde/50">
                <Sub className="mb-1.5 text-[13px] font-semibold">{t.campo(clave)}</Sub>
                {Array.isArray(v) ? (
                  v.length === 0 ? (
                    <p className="flex items-center gap-2 text-sm text-exito">
                      <IconoCheck className="size-4" /> {t.vacios[clave] ?? "Sin registros"}
                    </p>
                  ) : (
                    <ul className="space-y-2">
                      {v.map((x, i) => (
                        <li key={i} className="flex gap-2">
                          {riesgo && <IconoAlerta className="mt-0.5 size-4 shrink-0 text-error" />}
                          <div className="min-w-0">
                            {riesgo && <span className="sr-only">Hallazgo: </span>}
                            {esObjeto(x) ? <Registro datos={x} t={t} /> : <span className="text-sm">{String(x)}</span>}
                          </div>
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
          {simples.length > 0 && (
            <div className="rounded-lg bg-superficie p-3.5 shadow-suave ring-1 ring-borde/50">
              <Registro datos={Object.fromEntries(simples)} t={t} />
            </div>
          )}
        </div>
      )}
    </section>
  );
}
