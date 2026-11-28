"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { guardarArchivos } from "@/components/archivos";
import {
  IconoArchivo,
  IconoCheck,
  IconoSubir,
  IconoX,
} from "@/components/iconos";

const DEMOS = [
  {
    slug: "empresa-limpia",
    razonSocial: "Comercializadora Valle Norte, S.A. de C.V.",
    rfc: "CVN190315AB1",
    titulo: "Empresa limpia",
    desc: "Expediente completo, sin hallazgos relevantes.",
    tono: "bg-emerald-500",
  },
  {
    slug: "empresa-con-problemas",
    razonSocial: "Grupo Industrial Sierra Alta, S.A. de C.V.",
    rfc: "GIS180622KX4",
    titulo: "Empresa con problemas",
    desc: "Inconsistencias, poder revocado y datos sin respaldo.",
    tono: "bg-amber-500",
  },
  {
    slug: "empresa-en-lista",
    razonSocial: "Logística Desierto Dorado, S.A. de C.V.",
    rfc: "LDD170908QZ5",
    titulo: "Empresa en lista 69-B",
    desc: "Coincidencia en listas del SAT y alertas de alto nivel.",
    tono: "bg-rose-500",
  },
];

const PASOS = [
  "Leyendo documentos",
  "Extrayendo datos",
  "Verificando citas",
  "Consultando fuentes",
  "Generando alertas",
];

const RFC_RE = /^[A-ZÑ&]{3,4}\d{6}[A-Z0-9]{3}$/;

function tamano(n: number) {
  return n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.ceil(n / 1024)} KB`;
}

export default function Inicio() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [razonSocial, setRazonSocial] = useState("");
  const [rfc, setRfc] = useState("");
  const [archivos, setArchivos] = useState<File[]>([]);
  const [arrastrando, setArrastrando] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [demoActivo, setDemoActivo] = useState<string | null>(null);
  const [paso, setPaso] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [intentado, setIntentado] = useState(false);

  useEffect(() => {
    if (!cargando) return;
    const cada = demoActivo ? 1800 : 11000;
    const t = setInterval(() => setPaso((p) => Math.min(p + 1, PASOS.length - 1)), cada);
    return () => clearInterval(t);
  }, [cargando, demoActivo]);

  const rfcValido = RFC_RE.test(rfc);
  const errores = {
    razon: razonSocial.trim() === "" ? "Ingresa la razón social." : null,
    rfc: !rfcValido ? "RFC con formato inválido (ej. ABC123456T12)." : null,
    files: archivos.length === 0 ? "Agrega al menos un PDF." : null,
  };

  function agregar(lista: FileList | File[]) {
    const pdfs = Array.from(lista).filter(
      (f) => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf"),
    );
    setArchivos((prev) => {
      const nombres = new Set(prev.map((f) => f.name));
      return [...prev, ...pdfs.filter((f) => !nombres.has(f.name))];
    });
  }

  async function enviar(demo?: (typeof DEMOS)[number]) {
    setError(null);
    if (!demo) {
      setIntentado(true);
      if (errores.razon || errores.rfc || errores.files) return;
    }
    setCargando(true);
    setDemoActivo(demo?.slug ?? null);
    setPaso(0);
    try {
      const fd = new FormData();
      if (demo) {
        fd.set("demo", demo.slug);
        fd.set("razonSocial", demo.razonSocial);
        fd.set("rfc", demo.rfc);
      } else {
        fd.set("razonSocial", razonSocial.trim());
        fd.set("rfc", rfc);
        for (const f of archivos) fd.append("files", f);
        guardarArchivos(archivos);
      }
      const res = await fetch("/api/consulta", { method: "POST", body: fd });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? "Error al procesar el expediente.");
      sessionStorage.setItem("resultado", JSON.stringify(json));
      router.push("/consulta");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error desconocido.");
      setCargando(false);
    }
  }

  const campo =
    "mt-1.5 w-full rounded-lg border bg-white px-3.5 py-2.5 text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-acento focus:ring-2 focus:ring-acento/20";

  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-12 sm:py-16">
      <header className="text-center">
        <div className="inline-flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-acento text-lg font-bold text-white">
            S
          </span>
          <span className="text-3xl font-semibold tracking-tight text-slate-900">Socius</span>
        </div>
        <p className="mt-3 text-lg text-slate-600">
          Del expediente al dictamen, con la fuente de cada dato
        </p>
      </header>

      {cargando ? (
        <section
          className="mt-10 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm"
          aria-live="polite"
        >
          <h2 className="text-lg font-semibold text-slate-900">Procesando el expediente</h2>
          <p className="mt-1 text-sm text-slate-500">
            {demoActivo
              ? "Cargando expediente de demostración."
              : "Esto puede tardar hasta un minuto y medio. No cierres la página."}
          </p>
          <ol className="mt-6 space-y-3">
            {PASOS.map((p, i) => {
              const hecho = i < paso;
              const actual = i === paso;
              return (
                <li key={p} className="flex items-center gap-3">
                  <span
                    className={`grid h-6 w-6 place-items-center rounded-full text-xs ${
                      hecho
                        ? "bg-emerald-600 text-white"
                        : actual
                          ? "border-2 border-acento"
                          : "border border-slate-300"
                    }`}
                  >
                    {hecho ? (
                      <IconoCheck className="h-3.5 w-3.5" />
                    ) : actual ? (
                      <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-acento" />
                    ) : null}
                  </span>
                  <span
                    className={
                      actual
                        ? "font-medium text-slate-900"
                        : hecho
                          ? "text-slate-600"
                          : "text-slate-400"
                    }
                  >
                    {p}
                    {actual && "…"}
                  </span>
                </li>
              );
            })}
          </ol>
          <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-acento transition-all duration-700"
              style={{ width: `${((paso + 1) / PASOS.length) * 100}%` }}
            />
          </div>
        </section>
      ) : (
        <>
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              enviar();
            }}
            className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
          >
            <div className="grid gap-5 sm:grid-cols-5">
              <label className="block text-sm font-medium text-slate-700 sm:col-span-3">
                Razón social
                <input
                  value={razonSocial}
                  onChange={(e) => setRazonSocial(e.target.value)}
                  placeholder="Comercializadora Ejemplo, S.A. de C.V."
                  className={`${campo} ${intentado && errores.razon ? "border-rose-400" : "border-slate-300"}`}
                />
                {intentado && errores.razon && (
                  <span className="mt-1 block text-xs font-normal text-rose-600">{errores.razon}</span>
                )}
              </label>
              <label className="block text-sm font-medium text-slate-700 sm:col-span-2">
                RFC
                <input
                  value={rfc}
                  onChange={(e) => setRfc(e.target.value.toUpperCase().replace(/\s/g, ""))}
                  maxLength={13}
                  placeholder="ABC190315XX1"
                  className={`${campo} font-mono tracking-wide ${
                    (intentado || rfc.length >= 12) && errores.rfc ? "border-rose-400" : "border-slate-300"
                  }`}
                />
                {(intentado || rfc.length >= 12) && errores.rfc && (
                  <span className="mt-1 block text-xs font-normal text-rose-600">{errores.rfc}</span>
                )}
              </label>
            </div>

            <div className="mt-5">
              <span className="text-sm font-medium text-slate-700">Expediente corporativo (PDF)</span>
              <div
                role="button"
                tabIndex={0}
                onClick={() => inputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setArrastrando(true);
                }}
                onDragLeave={() => setArrastrando(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setArrastrando(false);
                  agregar(e.dataTransfer.files);
                }}
                className={`mt-1.5 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-8 text-center transition ${
                  arrastrando
                    ? "border-acento bg-blue-50"
                    : intentado && errores.files
                      ? "border-rose-300 bg-rose-50/40"
                      : "border-slate-300 bg-slate-50 hover:border-slate-400"
                }`}
              >
                <IconoSubir className="h-6 w-6 text-slate-400" />
                <p className="mt-2 text-sm text-slate-700">
                  Arrastra aquí los PDFs o <span className="font-medium text-acento underline">selecciónalos</span>
                </p>
                <p className="mt-0.5 text-xs text-slate-500">Acta constitutiva, poderes, reformas…</p>
                <input
                  ref={inputRef}
                  type="file"
                  accept="application/pdf"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files) agregar(e.target.files);
                    e.target.value = "";
                  }}
                />
              </div>
              {intentado && errores.files && (
                <span className="mt-1 block text-xs text-rose-600">{errores.files}</span>
              )}
              {archivos.length > 0 && (
                <ul className="mt-3 divide-y divide-slate-100 rounded-lg border border-slate-200">
                  {archivos.map((f) => (
                    <li key={f.name} className="flex items-center gap-3 px-3 py-2 text-sm">
                      <IconoArchivo className="shrink-0 text-slate-400" />
                      <span className="min-w-0 flex-1 truncate text-slate-800">{f.name}</span>
                      <span className="text-xs text-slate-500">{tamano(f.size)}</span>
                      <button
                        type="button"
                        aria-label={`Quitar ${f.name}`}
                        onClick={() => setArchivos((p) => p.filter((x) => x !== f))}
                        className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                      >
                        <IconoX className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {error && (
              <p className="mt-5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="mt-6 w-full rounded-lg bg-acento px-5 py-3 font-medium text-white shadow-sm transition hover:bg-blue-900 focus:outline-none focus:ring-2 focus:ring-acento/40"
            >
              Generar dictamen
            </button>
          </form>

          <section className="mt-12">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
              Expedientes de demostración
            </h2>
            <div className="mt-3 grid gap-4 sm:grid-cols-3">
              {DEMOS.map((d) => (
                <button
                  key={d.slug}
                  type="button"
                  onClick={() => enviar(d)}
                  className="group rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
                >
                  <span className={`block h-1.5 w-10 rounded-full ${d.tono}`} />
                  <span className="mt-3 block font-semibold text-slate-900">{d.titulo}</span>
                  <span className="mt-1 block text-sm text-slate-600">{d.desc}</span>
                  <span className="mt-3 block text-sm font-medium text-acento group-hover:underline">
                    Probar este expediente →
                  </span>
                </button>
              ))}
            </div>
          </section>
        </>
      )}
    </main>
  );
}
