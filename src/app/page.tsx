"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { guardarArchivos } from "@/components/archivos";
import { IconoAlerta } from "@/components/iconos";
import { Progreso } from "@/components/inicio/progreso";
import { ZonaArchivos } from "@/components/inicio/zona-archivos";
import { Marca } from "@/components/marca";
import { AvisoSesion, Sesion } from "@/components/sesion";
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
  razonSocial: "Comercializadora Ejemplo, S.A. de C.V.…",
  rfc: "ABC190315T12…",
  nombre: "María Pérez Ejemplo…",
  domicilioDeclarado: "Calle Ejemplo 100, Colonia Centro, C.P. 31000…",
};

const AVISO = "flex items-start gap-2 rounded-lg bg-error-suave p-3 text-sm text-error";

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
    if (!v) return e.requerido ? `Falta el campo «${e.etiqueta}». Escríbelo para continuar.` : null;
    if (esRfc(e.id) && !RFC_RE.test(v)) return "El RFC no tiene el formato correcto. Usa 12 o 13 caracteres, como ABC190315T12.";
    return null;
  }
  const errorArchivos = intentado && archivos.length === 0 ? "Falta el expediente. Agrega al menos un PDF." : null;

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
      const res = await fetch(demo ? "/api/consulta?demo=1" : "/api/consulta", { method: "POST", body: fd }).catch(() => {
        throw new Error("No hubo conexión con el servidor. Revisa tu red y vuelve a intentarlo.");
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
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:py-12">
      <header>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1>
            <Marca grande />
          </h1>
          <Sesion />
        </div>
        <p className="mt-3 text-lg text-texto">Del expediente al documento, con la fuente de cada dato</p>
        <p className="mt-1 text-sm text-texto-2">Sin inventar nada: cada dato con su fuente.</p>
      </header>

      {proceso && plantilla ? (
        <Progreso demo={proceso.demo} titulo={`Generando: ${plantilla.nombre}`} />
      ) : errorCarga ? (
        <div role="alert" className="mt-8 max-w-md">
          <p className={AVISO}>
            <IconoAlerta className="mt-0.5 size-4 shrink-0" />
            No se pudieron cargar las plantillas porque el servidor no respondió. Revisa tu conexión y reintenta.
          </p>
          <button
            type="button"
            onClick={() => {
              setErrorCarga(false);
              setRecarga((n) => n + 1);
            }}
            className="presionable mt-3 h-10 rounded-lg bg-acento px-4 font-medium text-sobre-acento hover:bg-acento-fuerte"
          >
            Reintentar
          </button>
        </div>
      ) : !plantilla ? (
        <div className="mt-8 space-y-4" aria-busy="true" aria-label="Cargando plantillas">
          <div className="h-24 animate-pulse rounded-xl bg-hundido" />
          <div className="h-80 animate-pulse rounded-xl bg-hundido" />
        </div>
      ) : (
        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,320px)]">
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              enviar();
            }}
            className="min-w-0 rounded-xl border border-borde bg-superficie p-4"
          >
            <fieldset>
              <legend className="text-sm font-medium">Formato a llenar</legend>
              <div className="mt-2 rounded-xl bg-hundido p-1">
                {plantillas!.map((p) => {
                  const activa = p.id === plantilla.id;
                  return (
                    <label
                      key={p.id}
                      className={`flex cursor-pointer items-start gap-3 rounded-lg p-3 has-focus-visible:outline-2 has-focus-visible:outline-acento ${
                        activa ? "bg-superficie" : "hover:bg-acento-suave"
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
                        className="mt-1 size-4 shrink-0 accent-acento"
                      />
                      <span className="min-w-0">
                        <span className="block font-medium">{p.nombre}</span>
                        {activa && <span className="mt-1 block text-sm text-texto-2">{p.descripcion}</span>}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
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
                      className={`mt-2 h-11 w-full rounded-lg border px-3 text-base sm:text-sm ${
                        rfc ? "font-mono" : ""
                      } ${err ? "border-error" : "border-control"}`}
                    />
                    {err && (
                      <p id={`error-${e.id}`} role="alert" className="mt-1 text-sm text-error">
                        {err}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
            <div className="mt-4">
              <ZonaArchivos archivos={archivos} onCambio={setArchivos} error={errorArchivos} />
            </div>
            {error?.origen === "formulario" && (
              <p role="alert" className={`mt-4 ${AVISO}`}>
                <IconoAlerta className="mt-0.5 size-4 shrink-0" />
                {error.texto}
              </p>
            )}
            <button
              type="submit"
              className="presionable mt-4 h-11 w-full rounded-lg bg-acento px-4 font-medium text-sobre-acento hover:bg-acento-fuerte"
            >
              Generar documento
            </button>
            <AvisoSesion />
          </form>

          {plantilla.demos.length > 0 && (
            <section aria-labelledby="titulo-demos" className="min-w-0">
              <h2 id="titulo-demos" className="text-base font-semibold">
                Probar con datos ficticios
              </h2>
              {error?.origen === "demo" && (
                <p role="alert" className={`mt-3 ${AVISO}`}>
                  <IconoAlerta className="mt-0.5 size-4 shrink-0" />
                  {error.texto}
                </p>
              )}
              <ul className="mt-2 divide-y divide-borde">
                {plantilla.demos.map((d) => (
                  <li key={d.slug} className="py-1">
                    <button
                      type="button"
                      onClick={() => enviar(d)}
                      className="presionable block w-full rounded-lg p-3 text-left hover:bg-acento-suave"
                    >
                      <span className="block font-medium text-acento">Abrir: {d.nombre}</span>
                      {Object.entries(d.entradas).map(([k, v]) => (
                        <span
                          key={k}
                          className={`block break-words text-sm text-texto-2 ${esRfc(k) ? "font-mono" : ""}`}
                        >
                          {v}
                        </span>
                      ))}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </main>
  );
}
