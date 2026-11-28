"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { guardarArchivos } from "@/components/archivos";
import { IconoAlerta, IconoFlecha, IconoSello } from "@/components/iconos";
import { Progreso } from "@/components/inicio/progreso";
import { ZonaArchivos } from "@/components/inicio/zona-archivos";
import { Marca } from "@/components/marca";
import type { Demo, Entrada } from "@/motor/tipos";

type InfoPlantilla = {
  id: string;
  nombre: string;
  descripcion: string;
  entradas: Entrada[];
  demos: Demo[];
};

const PREFERIDA = "dictamen-persona-moral";
const RFC_RE = /^[A-ZÑ&]{3,4}\d{6}[A-Z0-9]{3}$/;
const esRfc = (id: string) => id.toLowerCase() === "rfc";
const EJEMPLOS: Record<string, string> = {
  razonSocial: "Comercializadora Ejemplo, S.A. de C.V.",
  rfc: "ABC190315T12",
  nombre: "María Pérez Ejemplo",
  domicilioDeclarado: "Calle Ejemplo 100, Colonia Centro, C.P. 31000",
};

const AVISO = "flex items-start gap-2 rounded-md bg-error-suave p-3 text-sm text-error";
const TITULO = "serif text-xl font-medium";

export default function Inicio() {
  const router = useRouter();
  const [plantillas, setPlantillas] = useState<InfoPlantilla[] | null>(null);
  const [errorCarga, setErrorCarga] = useState(false);
  const [recarga, setRecarga] = useState(0);
  const [idElegido, setIdElegido] = useState(PREFERIDA);
  const [valores, setValores] = useState<Record<string, string>>({});
  const [archivos, setArchivos] = useState<File[]>([]);
  const [proceso, setProceso] = useState<{ demo: boolean } | null>(null);
  const [error, setError] = useState<{ origen: "formulario" | "demo"; texto: string } | null>(null);
  const [intentado, setIntentado] = useState(false);

  useEffect(() => {
    let vigente = true;
    fetch("/api/plantillas")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((lista: InfoPlantilla[]) => vigente && setPlantillas(lista))
      .catch(() => vigente && setErrorCarga(true));
    return () => {
      vigente = false;
    };
  }, [recarga]);

  const plantilla = plantillas?.find((p) => p.id === idElegido) ?? plantillas?.[0];

  function errorDe(e: Entrada): string | null {
    const v = (valores[e.id] ?? "").trim();
    if (!v) return e.requerido ? `Completa el campo «${e.etiqueta}» para continuar.` : null;
    if (esRfc(e.id) && !RFC_RE.test(v)) return "Revisa el RFC: debe tener 12 o 13 caracteres, como ABC190315T12.";
    return null;
  }
  const errorArchivos = intentado && archivos.length === 0 ? "Agrega al menos un PDF del expediente." : null;

  async function enviar(demo?: Demo) {
    if (!plantilla) return;
    setError(null);
    if (!demo) {
      setIntentado(true);
      const invalida = plantilla.entradas.find((e) => errorDe(e));
      if (invalida) {
        document.getElementById(`entrada-${invalida.id}`)?.focus();
        return;
      }
      if (archivos.length === 0) return;
    }
    setProceso({ demo: !!demo });
    window.scrollTo({ top: 0 });
    try {
      const fd = new FormData();
      fd.set("plantilla", plantilla.id);
      if (demo) {
        fd.set("demo", demo.slug);
        for (const [k, v] of Object.entries(demo.entradas)) fd.set(k, v);
        guardarArchivos([]);
      } else {
        for (const e of plantilla.entradas) fd.set(e.id, (valores[e.id] ?? "").trim());
        for (const f of archivos) fd.append("files", f);
        guardarArchivos(archivos);
      }
      const res = await fetch("/api/consulta", { method: "POST", body: fd }).catch(() => {
        throw new Error("No hay conexión con el servidor. Revisa tu red y vuelve a intentarlo.");
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json) {
        throw new Error(
          json?.error ?? `No se pudo procesar el expediente (código ${res.status}). Vuelve a intentarlo o abre un expediente de demostración.`,
        );
      }
      sessionStorage.setItem("resultado", JSON.stringify(json));
      router.push("/consulta");
    } catch (e) {
      setProceso(null);
      setError({
        origen: demo ? "demo" : "formulario",
        texto: e instanceof Error ? e.message : "No se pudo procesar el expediente. Vuelve a intentarlo.",
      });
    }
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-20 sm:px-8">
      <header className="flex items-baseline justify-between gap-4 border-b border-linea py-5">
        <Marca grande />
        <p className="hidden text-sm text-texto-3 sm:block">Revisión documental con fuente verificable</p>
      </header>

      {proceso && plantilla ? (
        <Progreso demo={proceso.demo} titulo={plantilla.nombre} />
      ) : (
        <>
          <section
            aria-labelledby="titulo-inicio"
            className="grid gap-10 border-b border-borde py-12 sm:py-16 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16"
          >
            <div>
              <h1 id="titulo-inicio" className="serif max-w-[16ch] text-2xl font-normal sm:text-3xl">
                Del expediente al documento listo para firma.
              </h1>
              <p className="mt-6 max-w-[56ch] text-lg text-texto-2">
                Verbatim llena el formato con los documentos del expediente y anota junto a cada dato el documento, la
                página y la cita textual que lo respalda. Lo que no tiene respaldo queda señalado para tu revisión.
              </p>
            </div>
            <Muestra />
          </section>

          {errorCarga ? (
            <div role="alert" className="mt-10 max-w-md">
              <p className={AVISO}>
                <IconoAlerta className="mt-0.5 size-4 shrink-0" />
                No se pudieron cargar los formatos porque el servidor no respondió. Revisa tu conexión y vuelve a
                intentarlo.
              </p>
              <button
                type="button"
                onClick={() => {
                  setErrorCarga(false);
                  setRecarga((n) => n + 1);
                }}
                className="presionable mt-3 h-10 rounded-md bg-acento px-4 font-medium text-sobre-acento hover:bg-acento-fuerte"
              >
                Cargar de nuevo
              </button>
            </div>
          ) : !plantilla ? (
            <div className="mt-10 space-y-4" aria-busy="true" aria-label="Cargando formatos">
              <div className="h-24 animate-pulse rounded-md bg-hundido" />
              <div className="h-72 animate-pulse rounded-md bg-hundido" />
            </div>
          ) : (
            <div className="mt-12 grid items-start gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:gap-20">
              <form
                noValidate
                aria-labelledby="titulo-consulta"
                onSubmit={(e) => {
                  e.preventDefault();
                  enviar();
                }}
                className="min-w-0"
              >
                <h2 id="titulo-consulta" className="sr-only">
                  Nueva consulta
                </h2>
                <fieldset>
                  <legend className={TITULO}>Formato</legend>
                  <div className="mt-3 divide-y divide-borde border-y border-borde">
                    {plantillas!.map((p) => {
                      const activa = p.id === plantilla.id;
                      return (
                        <label
                          key={p.id}
                          className={`flex cursor-pointer items-start gap-3 px-1 py-4 transition-colors duration-150 has-focus-visible:outline-2 has-focus-visible:outline-acento ${
                            activa ? "" : "hover:bg-hundido/60"
                          }`}
                        >
                          <input
                            type="radio"
                            name="plantilla"
                            value={p.id}
                            checked={activa}
                            onChange={() => {
                              setIdElegido(p.id);
                              setIntentado(false);
                              setError(null);
                            }}
                            className="mt-1.5 size-4 shrink-0 accent-acento"
                          />
                          <span className="min-w-0">
                            <span className={`serif block text-lg ${activa ? "font-medium" : "text-texto-2"}`}>
                              {p.nombre}
                            </span>
                            {activa && (
                              <span className="mt-1 block max-w-[64ch] text-sm text-texto-2">{p.descripcion}</span>
                            )}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                <fieldset className="mt-10">
                  <legend className={TITULO}>Datos de la consulta</legend>
                  <div className="mt-4 grid gap-5 sm:grid-cols-2">
                    {plantilla.entradas.map((e) => {
                      const rfc = esRfc(e.id);
                      const v = valores[e.id] ?? "";
                      const err = intentado || (rfc && v.length >= 12) ? errorDe(e) : null;
                      return (
                        <div key={e.id} className="min-w-0">
                          <label htmlFor={`entrada-${e.id}`} className="text-sm font-medium">
                            {e.etiqueta}
                            {!e.requerido && <span className="font-normal text-texto-3"> (opcional)</span>}
                          </label>
                          <input
                            id={`entrada-${e.id}`}
                            value={v}
                            placeholder={EJEMPLOS[e.id]}
                            required={e.requerido}
                            aria-invalid={!!err}
                            aria-describedby={err ? `error-${e.id}` : undefined}
                            maxLength={rfc ? 13 : undefined}
                            autoComplete="off"
                            spellCheck={false}
                            onChange={(ev) =>
                              setValores((prev) => ({
                                ...prev,
                                [e.id]: rfc ? ev.target.value.toUpperCase().replace(/\s/g, "") : ev.target.value,
                              }))
                            }
                            className={`mt-1.5 h-11 w-full rounded-md border px-3 text-base transition-colors duration-150 hover:border-texto-3 sm:text-sm ${
                              rfc ? "font-mono" : ""
                            } ${err ? "border-error" : "border-control"}`}
                          />
                          {err && (
                            <p id={`error-${e.id}`} role="alert" className="mt-1.5 text-sm text-error">
                              {err}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </fieldset>

                <div className="mt-10">
                  <ZonaArchivos archivos={archivos} onCambio={setArchivos} error={errorArchivos} />
                </div>
                {error?.origen === "formulario" && (
                  <p role="alert" className={`mt-5 ${AVISO}`}>
                    <IconoAlerta className="mt-0.5 size-4 shrink-0" />
                    {error.texto}
                  </p>
                )}
                <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-borde pt-6">
                  <button
                    type="submit"
                    className="presionable inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-acento px-5 font-medium text-sobre-acento hover:bg-acento-fuerte sm:w-auto"
                  >
                    Procesar expediente
                    <IconoFlecha className="size-4" />
                  </button>
                  <p className="text-sm text-texto-3">Tarda de 30 a 90 segundos según el número de páginas.</p>
                </div>
              </form>

              {plantilla.demos.length > 0 && (
                <section aria-labelledby="titulo-demos" className="min-w-0">
                  <h2 id="titulo-demos" className={TITULO}>
                    Expedientes de demostración
                  </h2>
                  <p className="mt-2 text-sm text-texto-2">
                    Datos ficticios que se abren al instante, con la revisión completa.
                  </p>
                  {error?.origen === "demo" && (
                    <p role="alert" className={`mt-4 ${AVISO}`}>
                      <IconoAlerta className="mt-0.5 size-4 shrink-0" />
                      {error.texto}
                    </p>
                  )}
                  <ul className="mt-5 divide-y divide-borde border-y border-borde">
                    {plantilla.demos.map((d) => (
                      <li key={d.slug}>
                        <button
                          type="button"
                          onClick={() => enviar(d)}
                          aria-label={`Abrir la demostración ${d.nombre}`}
                          className="group grid w-full grid-cols-[minmax(0,1fr)_auto] items-start gap-4 px-1 py-4 text-left transition-colors duration-150 hover:bg-hundido/60"
                        >
                          <span className="min-w-0">
                            <span className="serif block text-lg font-medium">{d.nombre}</span>
                            {Object.entries(d.entradas).map(([k, v]) => (
                              <span
                                key={k}
                                className={`block break-words ${esRfc(k) ? "folio mt-0.5 text-texto-3" : "text-sm text-texto-2"}`}
                              >
                                {v}
                              </span>
                            ))}
                          </span>
                          <span className="mt-1 inline-flex items-center gap-1.5 text-sm font-medium text-acento">
                            Abrir
                            <IconoFlecha className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" />
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          )}
        </>
      )}
    </main>
  );
}

/** Ejemplo de cómo se presenta un dato con su cita. Viene del expediente de demostración. */
function Muestra() {
  return (
    <figure className="self-end border-t border-linea pt-5">
      <p className="text-sm text-texto-3">Duración de la sociedad</p>
      <p className="serif mt-1 text-xl font-medium">99 años</p>
      <blockquote className="colgante serif -ms-3 mt-3 text-xl italic text-texto-2">
        La duración de la sociedad será de 99 años”
      </blockquote>
      <figcaption className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-borde pt-3">
        <span className="folio text-texto-2">acta-constitutiva.pdf · p. 2</span>
        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-exito">
          <IconoSello className="size-4" />
          Cita verificada
        </span>
      </figcaption>
      <p className="mt-3 text-xs text-texto-3">Ejemplo del expediente de demostración «Empresa limpia».</p>
    </figure>
  );
}
