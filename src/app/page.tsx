"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { guardarArchivos } from "@/components/archivos";
import { IconoCheck, IconoFlecha } from "@/components/iconos";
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
    if (!v) return e.requerido ? `Captura ${esRfc(e.id) ? "el RFC" : e.etiqueta.toLowerCase()}.` : null;
    if (esRfc(e.id) && !RFC_RE.test(v)) return "RFC con formato inválido (ejemplo: ABC190315T12).";
    return null;
  }
  const errorArchivos = intentado && archivos.length === 0 ? "Agrega al menos un PDF." : null;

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
        throw new Error("No hubo conexión con el servidor. Revisa tu red e intenta de nuevo.");
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json) {
        throw new Error(
          json?.error ?? `No se pudo procesar el expediente (código ${res.status}). Prueba un expediente de demostración.`,
        );
      }
      sessionStorage.setItem("resultado", JSON.stringify(json));
      router.push("/consulta");
    } catch (e) {
      setProceso(null);
      setError({
        origen: demo ? "demo" : "formulario",
        texto: e instanceof Error ? e.message : "Ocurrió un error desconocido.",
      });
    }
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-10 sm:py-14">
      <header className="text-center">
        <h1>
          <Marca grande />
        </h1>
        <p className="mt-3 text-balance text-xl text-slate-700">
          Del expediente al documento, con la fuente de cada dato
        </p>
        <p className="mt-1 text-pretty text-sm text-slate-500">Sin inventar nada: cada dato con su fuente.</p>
      </header>

      {proceso && plantilla ? (
        <Progreso demo={proceso.demo} titulo={`Generando: ${plantilla.nombre}`} />
      ) : errorCarga ? (
        <div role="alert" className="mx-auto mt-10 max-w-md text-center">
          <p className="text-slate-700">No se pudieron cargar las plantillas.</p>
          <button
            type="button"
            onClick={() => {
              setErrorCarga(false);
              setRecarga((n) => n + 1);
            }}
            className="presionable mt-3 rounded-lg bg-acento px-4 py-2 font-medium text-white hover:bg-acento-fuerte"
          >
            Reintentar
          </button>
        </div>
      ) : !plantilla ? (
        <div className="mt-10 space-y-4" aria-busy="true" aria-label="Cargando plantillas">
          <div className="h-24 animate-pulse rounded-xl bg-slate-200" />
          <div className="h-80 animate-pulse rounded-xl bg-slate-200" />
        </div>
      ) : (
        <>
          <fieldset className="mt-10">
            <legend className="text-sm font-semibold text-slate-900">Formato a llenar</legend>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              {plantillas!.map((p) => {
                const activa = p.id === plantilla.id;
                return (
                  <label
                    key={p.id}
                    className={`presionable flex cursor-pointer gap-3 rounded-xl border bg-white p-4 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-acento ${
                      activa ? "border-acento ring-1 ring-acento" : "border-slate-200 hover:border-slate-400"
                    } ${plantillas!.length === 1 ? "sm:col-span-2" : ""}`}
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
                      className="sr-only"
                    />
                    <span
                      aria-hidden
                      className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border ${
                        activa ? "border-acento bg-acento text-white" : "border-slate-300"
                      }`}
                    >
                      {activa && <IconoCheck className="size-3" />}
                    </span>
                    <span>
                      <span className="block font-semibold text-slate-900">{p.nombre}</span>
                      <span className="mt-1 block text-pretty text-sm text-slate-600">{p.descripcion}</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
            <form
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                enviar();
              }}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <h2 className="text-lg font-semibold text-slate-900">Tu expediente</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {plantilla.entradas.map((e) => {
                  const rfc = esRfc(e.id);
                  const v = valores[e.id] ?? "";
                  const err = intentado || (rfc && v.length >= 12) ? errorDe(e) : null;
                  return (
                    <div key={e.id}>
                      <label htmlFor={`entrada-${e.id}`} className="text-sm font-medium text-slate-800">
                        {e.etiqueta}
                        {!e.requerido && <span className="font-normal text-slate-500"> (opcional)</span>}
                      </label>
                      <input
                        id={`entrada-${e.id}`}
                        value={v}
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
                        className={`mt-1.5 w-full rounded-lg border bg-white px-3 py-2.5 text-base text-slate-900 sm:text-sm ${
                          rfc ? "font-mono" : ""
                        } ${err ? "border-rose-500" : "border-slate-300"}`}
                      />
                      {err && (
                        <p id={`error-${e.id}`} role="alert" className="mt-1 text-sm text-rose-700">
                          {err}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
              <div className="mt-5">
                <ZonaArchivos archivos={archivos} onCambio={setArchivos} error={errorArchivos} />
              </div>
              {error?.origen === "formulario" && (
                <p role="alert" className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
                  {error.texto}
                </p>
              )}
              <button
                type="submit"
                className="presionable mt-5 w-full rounded-lg bg-acento px-5 py-3 font-medium text-white shadow-sm hover:bg-acento-fuerte"
              >
                Generar documento
              </button>
            </form>

            {plantilla.demos.length > 0 && (
              <section aria-labelledby="titulo-demos">
                <h2 id="titulo-demos" className="text-sm font-semibold text-slate-900">
                  Expedientes de demostración
                </h2>
                <p className="mt-0.5 text-sm text-slate-600">Datos ficticios, listos para probar.</p>
                {error?.origen === "demo" && (
                  <p role="alert" className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
                    {error.texto}
                  </p>
                )}
                <ul className="mt-3 space-y-3">
                  {plantilla.demos.map((d) => (
                    <li key={d.slug}>
                      <button
                        type="button"
                        onClick={() => enviar(d)}
                        className="presionable group flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm hover:border-acento"
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block font-semibold text-slate-900">{d.nombre}</span>
                          {Object.entries(d.entradas).map(([k, v]) => (
                            <span
                              key={k}
                              className={`block truncate text-sm text-slate-600 ${esRfc(k) ? "font-mono text-xs" : ""}`}
                            >
                              {v}
                            </span>
                          ))}
                        </span>
                        <IconoFlecha className="size-5 shrink-0 text-slate-400 transition-colors group-hover:text-acento" />
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </>
      )}
    </main>
  );
}
