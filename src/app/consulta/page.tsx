"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { urlDocumento } from "@/components/archivos";
import { etiquetasDe, humanizar } from "@/components/etiquetas";
import { construirSecciones, contar } from "@/components/extraccion";
import { fmtFecha } from "@/components/formato";
import { IconoArchivo } from "@/components/iconos";
import { Marca } from "@/components/marca";
import { BarraCierre } from "@/components/revision/barra-cierre";
import { PanelAlertas } from "@/components/revision/panel-alertas";
import { PanelFuentes } from "@/components/revision/panel-fuentes";
import { TablaSeccion } from "@/components/revision/tabla-seccion";
import type { Entrada, ResultadoConsulta } from "@/motor/tipos";

type Info = { id: string; nombre: string; entradas: Entrada[] };

export default function Consulta() {
  const [resultado, setResultado] = useState<ResultadoConsulta | null>(null);
  const [listo, setListo] = useState(false);
  const [info, setInfo] = useState<Info | null>(null);
  const [correcciones, setCorrecciones] = useState<Record<string, string>>({});
  const [aceptados, setAceptados] = useState<Set<string>>(new Set());

  useEffect(() => {
    let leido: ResultadoConsulta | null = null;
    try {
      const raw = sessionStorage.getItem("resultado");
      if (raw) leido = JSON.parse(raw);
    } catch {}
    // sessionStorage solo existe en el cliente: se lee después del montaje.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setResultado(leido);
    setListo(true);
    if (!leido) return;
    fetch("/api/plantillas")
      .then((r) => r.json())
      .then((l: Info[]) => setInfo(l.find((p) => p.id === leido.plantilla) ?? null))
      .catch(() => {});
  }, []);

  const textos = useMemo(() => etiquetasDe(resultado?.plantilla ?? ""), [resultado]);
  const secciones = useMemo(
    () => (resultado ? construirSecciones(resultado.extraccion, textos) : []),
    [resultado, textos],
  );
  const conteo = useMemo(() => contar(secciones), [secciones]);
  const nombres = useMemo(() => {
    const m = new Map<string, string>();
    for (const s of secciones)
      for (const f of s.filas)
        if (f.tipo === "dato") m.set(f.id, f.contexto === f.etiqueta ? f.etiqueta : `${f.contexto}: ${f.etiqueta}`);
    return m;
  }, [secciones]);

  if (!resultado) {
    return (
      <main className="mx-auto max-w-md px-5 py-20 text-center">
        <Marca />
        <p className="mt-6 text-slate-700">{listo ? "No hay una consulta activa." : "Cargando…"}</p>
        {listo && (
          <Link
            href="/"
            className="presionable mt-4 inline-block rounded-lg bg-acento px-4 py-2 font-medium text-white hover:bg-acento-fuerte"
          >
            Iniciar una consulta
          </Link>
        )}
      </main>
    );
  }

  const { slug } = resultado;
  const entradas = Object.entries(resultado.entradas ?? {}).filter(([, v]) => v);
  const [principal, ...resto] = entradas;

  function corregir(ruta: string, valor: string, original: string | null) {
    setCorrecciones((prev) => {
      const sig = { ...prev };
      const v = valor.trim();
      if (!v || v === (original ?? "")) delete sig[ruta];
      else sig[ruta] = v;
      return sig;
    });
  }

  function aceptar(ruta: string) {
    setAceptados((prev) => {
      const s = new Set(prev);
      if (!s.delete(ruta)) s.add(ruta);
      return s;
    });
  }

  const contadores = [
    { n: conteo.verificado, texto: "verificados", punto: "bg-emerald-600" },
    { n: conteo.verificacion_visual, texto: "verificar en escaneo", punto: "bg-amber-500" },
    { n: conteo.no_encontrado, texto: "no encontrados", punto: "bg-slate-400" },
    { n: conteo.cita_no_coincide, texto: "sin respaldo", punto: "bg-rose-600" },
  ];

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-[1440px] px-5 py-4">
          <div className="flex items-center justify-between gap-4">
            <Link href="/" aria-label="Socius: nueva consulta" className="rounded-lg">
              <Marca />
            </Link>
            <Link
              href="/"
              className="presionable rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-slate-500"
            >
              Nueva consulta
            </Link>
          </div>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
                <span>{info?.nombre ?? humanizar(resultado.plantilla)}</span>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700 ring-1 ring-inset ring-slate-300">
                  {resultado.modo === "demo" ? "Modo demo" : "Modo real"}
                </span>
              </div>
              <h1 className="mt-1 text-balance break-words text-2xl font-semibold text-slate-900">
                {principal?.[1] ?? "Revisión del expediente"}
              </h1>
              <p className="mt-1 flex flex-wrap gap-x-4 text-sm text-slate-600">
                {resto.map(([k, v]) => (
                  <span key={k}>
                    {info?.entradas.find((e) => e.id === k)?.etiqueta ?? textos.campo(k)}{" "}
                    <span className="font-mono text-slate-900">{v}</span>
                  </span>
                ))}
                <span>Generado {fmtFecha(resultado.generadoEn)}</span>
              </p>
            </div>
            <dl aria-label="Resumen de verificación" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {contadores.map((c) => (
                <div key={c.texto} className="flex flex-col-reverse rounded-lg border border-slate-200 px-4 py-2">
                  <dt className="flex items-center gap-1.5 text-xs text-slate-600">
                    <span aria-hidden className={`size-2 shrink-0 rounded-full ${c.punto}`} />
                    {c.texto}
                  </dt>
                  <dd className="text-2xl font-semibold tabular-nums text-slate-900">{c.n}</dd>
                </div>
              ))}
            </dl>
          </div>
          <ul aria-label="Documentos del expediente" className="mt-3 flex flex-wrap gap-2">
            {resultado.documentos.map((d) => {
              const url = urlDocumento(slug, d);
              const clase = "inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-700";
              return (
                <li key={d}>
                  {url ? (
                    <a href={url} target="_blank" rel="noreferrer" className={`${clase} hover:text-acento hover:underline`}>
                      <IconoArchivo className="size-3.5" />
                      {d}
                    </a>
                  ) : (
                    <span className={clase}>
                      <IconoArchivo className="size-3.5" />
                      {d}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-[1440px] flex-1 items-start gap-5 px-5 py-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <main className="min-w-0 space-y-5">
          {secciones.map((s) => (
            <TablaSeccion
              key={s.id}
              seccion={s}
              slug={slug}
              correcciones={correcciones}
              aceptados={aceptados}
              onCorregir={corregir}
              onAceptar={aceptar}
            />
          ))}
        </main>
        <aside aria-label="Alertas y fuentes externas" className="space-y-5">
          <PanelAlertas alertas={resultado.alertas ?? []} slug={slug} nombres={nombres} />
          <PanelFuentes fuentes={resultado.fuentes} t={textos} />
        </aside>
      </div>

      <BarraCierre resultado={resultado} plantilla={resultado.plantilla} correcciones={correcciones} />
    </div>
  );
}
