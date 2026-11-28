"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { urlDocumento } from "@/components/archivos";
import { etiquetasDe, humanizar } from "@/components/etiquetas";
import { construirSecciones, contar } from "@/components/extraccion";
import { fmtFecha } from "@/components/formato";
import { IconoInfo, IconoOjo, IconoSalida, IconoSello, IconoX } from "@/components/iconos";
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
      <main className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-8">
        <div className="border-b border-linea pb-5">
          <Marca grande />
        </div>
        {listo ? (
          <>
            <h1 className="serif mt-10 text-2xl font-normal">No hay un expediente abierto</h1>
            <p className="mt-3 text-texto-2">
              La revisión aparece aquí después de procesar un expediente o abrir uno de demostración.
            </p>
            <Link
              href="/"
              className="presionable mt-6 inline-flex h-11 items-center rounded-md bg-acento px-5 font-medium text-sobre-acento hover:bg-acento-fuerte"
            >
              Abrir un expediente
            </Link>
          </>
        ) : (
          <div aria-busy="true" aria-label="Cargando la consulta" className="mt-6 space-y-3">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="h-10 animate-pulse rounded-md bg-hundido" />
            ))}
          </div>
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
    { n: conteo.verificado, texto: "con cita verificada", color: "text-exito", Icono: IconoSello },
    { n: conteo.verificacion_visual, texto: "por cotejar en escaneo", color: "text-aviso", Icono: IconoOjo },
    { n: conteo.no_encontrado, texto: "no encontrados", color: "text-texto-3", Icono: IconoInfo },
    { n: conteo.cita_no_coincide, texto: "sin respaldo", color: "text-error", Icono: IconoX },
  ];
  const nombrePlantilla = info?.nombre ?? humanizar(resultado.plantilla);

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#revision"
        className="sr-only z-30 rounded-md bg-acento px-4 py-2 font-medium text-sobre-acento focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Ir a la revisión de datos
      </a>
      <header className="mx-auto w-full max-w-[1440px] px-4 sm:px-8">
        <div className="flex items-center justify-between gap-4 border-b border-linea py-3">
          <Link href="/" aria-label="Verbatim: abrir otro expediente" className="flex min-h-10 items-center rounded-sm">
            <Marca />
          </Link>
          <Link
            href="/"
            className="presionable inline-flex h-10 items-center rounded-md border border-control px-4 text-sm font-medium text-texto-2 hover:border-texto-2 hover:text-texto"
          >
            Abrir otro expediente
          </Link>
        </div>

        <div className="grid gap-x-16 gap-y-6 pb-8 pt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:items-end">
          <div className="min-w-0">
            <h1 className="serif break-words text-2xl font-normal sm:text-3xl">
              {principal?.[1] ?? "Revisión del expediente"}
            </h1>
            <p className="serif mt-2 text-lg italic text-texto-2">{nombrePlantilla}</p>
          </div>
          <dl className="grid max-w-md grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 text-sm">
            {resto.map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="text-texto-3">
                  {info?.entradas.find((e) => e.id === k)?.etiqueta ?? textos.campo(k)}
                </dt>
                <dd className={`min-w-0 break-words text-texto ${k.toLowerCase() === "rfc" ? "folio text-sm" : ""}`}>
                  {v}
                </dd>
              </div>
            ))}
            <dt className="text-texto-3">Generado</dt>
            <dd className="tabular-nums">{fmtFecha(resultado.generadoEn)}</dd>
            <dt className="text-texto-3">Origen</dt>
            <dd>{resultado.modo === "demo" ? "Expediente de demostración" : "Expediente cargado"}</dd>
          </dl>
        </div>

        <div className="grid gap-x-10 gap-y-3 border-y border-borde py-3 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
          <ul aria-label="Resumen de verificación" className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
            {contadores.map((c) => (
              <li key={c.texto} className="flex items-center gap-1.5">
                <c.Icono className={`size-4 ${c.color}`} />
                <span className="font-semibold tabular-nums">{c.n}</span>
                <span className="text-texto-2">{c.texto}</span>
              </li>
            ))}
          </ul>
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-4 gap-y-1">
            <span className="text-sm text-texto-3">Expediente</span>
            <ul aria-label="Documentos del expediente" className="flex min-w-0 flex-wrap gap-x-4">
              {resultado.documentos.map((d) => {
                const url = urlDocumento(slug, d);
                return (
                  <li key={d} className="min-w-0">
                    {url ? (
                      <a
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Abrir ${d} en una pestaña nueva`}
                        className="folio inline-flex min-h-8 items-center gap-1.5 break-all text-texto-2 underline decoration-borde underline-offset-4 hover:text-acento hover:decoration-acento"
                      >
                        <span translate="no">{d}</span>
                        <IconoSalida className="size-3.5 shrink-0" />
                      </a>
                    ) : (
                      <span className="folio inline-flex min-h-8 items-center break-all text-texto-3">{d}</span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-[minmax(0,1fr)] items-start gap-x-14 gap-y-14 px-4 pb-16 pt-10 sm:px-8 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <main id="revision" tabIndex={-1} className="min-w-0 space-y-14 focus:outline-none">
          {secciones.map((s, i) => (
            <TablaSeccion
              key={s.id}
              seccion={s}
              numero={i + 1}
              slug={slug}
              correcciones={correcciones}
              aceptados={aceptados}
              onCorregir={corregir}
              onAceptar={aceptar}
            />
          ))}
        </main>
        <aside aria-label="Alertas y registros externos" className="min-w-0 space-y-12">
          <PanelAlertas alertas={resultado.alertas ?? []} slug={slug} nombres={nombres} />
          <PanelFuentes fuentes={resultado.fuentes} t={textos} />
        </aside>
      </div>

      <BarraCierre resultado={resultado} plantilla={resultado.plantilla} correcciones={correcciones} />
    </div>
  );
}
