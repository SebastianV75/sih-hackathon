"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { urlDocumento } from "@/components/archivos";
import { etiquetasDe, humanizar } from "@/components/etiquetas";
import { construirSecciones, contar } from "@/components/extraccion";
import { fmtFecha } from "@/components/formato";
import { IconoAlerta, IconoArchivo, IconoCheck, IconoInfo, IconoOjo } from "@/components/iconos";
import { Marca } from "@/components/marca";
import { BarraCierre } from "@/components/revision/barra-cierre";
import { PanelAlertas } from "@/components/revision/panel-alertas";
import { PanelFuentes } from "@/components/revision/panel-fuentes";
import { Sesion } from "@/components/sesion";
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
      <main className="mx-auto w-full max-w-3xl px-4 py-12">
        <Marca />
        {listo ? (
          <>
            <p className="mt-6 text-texto-2">No hay una consulta activa. Sube un PDF para extraer los datos.</p>
            <Link
              href="/"
              className="presionable mt-4 inline-flex h-10 items-center rounded-lg bg-acento px-4 font-medium text-sobre-acento hover:bg-acento-fuerte"
            >
              Iniciar una consulta
            </Link>
          </>
        ) : (
          <div aria-busy="true" aria-label="Cargando la consulta" className="mt-6 space-y-3">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="h-10 animate-pulse rounded-lg bg-hundido" />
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
    { n: conteo.verificado, texto: "verificados", color: "text-exito", Icono: IconoCheck },
    { n: conteo.verificacion_visual, texto: "para verificar en escaneo", color: "text-aviso", Icono: IconoOjo },
    { n: conteo.no_encontrado, texto: "no encontrados", color: "text-texto-3", Icono: IconoInfo },
    { n: conteo.cita_no_coincide, texto: "sin respaldo", color: "text-error", Icono: IconoAlerta },
  ];
  const enlaceDoc = "inline-flex min-h-10 items-center gap-2 break-all text-sm text-texto-2";

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-borde bg-superficie">
        <div className="mx-auto max-w-[1440px] px-4 py-3">
          <div className="flex items-center justify-between gap-4">
            <Link href="/" aria-label="Verbatim: iniciar nueva consulta" className="flex min-h-10 items-center rounded-lg">
              <Marca />
            </Link>
            <div className="flex flex-wrap items-center justify-end gap-3">
              <Link
                href="/"
                className="presionable inline-flex h-10 items-center rounded-lg border border-control px-3 text-sm font-medium text-texto-2 hover:text-texto"
              >
                Iniciar nueva consulta
              </Link>
              <Sesion />
            </div>
          </div>
          <h1 className="mt-3 break-words text-2xl font-semibold">{principal?.[1] ?? "Revisión del expediente"}</h1>
          <p className="mt-1 flex flex-wrap gap-x-4 text-sm text-texto-2">
            <span>{info?.nombre ?? humanizar(resultado.plantilla)}</span>
            {resto.map(([k, v]) => (
              <span key={k} className="min-w-0 break-words">
                {info?.entradas.find((e) => e.id === k)?.etiqueta ?? textos.campo(k)}:{" "}
                <span className={`text-texto ${k.toLowerCase() === "rfc" ? "font-mono" : ""}`}>{v}</span>
              </span>
            ))}
            <span className="tabular-nums">Generado el {fmtFecha(resultado.generadoEn)}</span>
            <span>{resultado.modo === "demo" ? "Modo demo" : "Modo real"}</span>
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-x-8 gap-y-1">
            <ul aria-label="Resumen de verificación" className="flex flex-wrap gap-x-4 text-sm">
              {contadores.map((c) => (
                <li key={c.texto} className="flex items-center gap-1">
                  <c.Icono className={`size-4 ${c.color}`} />
                  <span className="font-semibold tabular-nums">{c.n}</span>
                  <span className="text-texto-2">{c.texto}</span>
                </li>
              ))}
            </ul>
            <ul aria-label="Documentos del expediente" className="flex min-w-0 flex-wrap gap-x-4">
              {resultado.documentos.map((d) => {
                const url = urlDocumento(slug, d);
                return (
                  <li key={d} className="min-w-0">
                    {url ? (
                      <a href={url} target="_blank" rel="noreferrer" className={`${enlaceDoc} hover:text-acento hover:underline`}>
                        <IconoArchivo className="size-4 shrink-0" />
                        {d}
                      </a>
                    ) : (
                      <span className={enlaceDoc}>
                        <IconoArchivo className="size-4 shrink-0" />
                        {d}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-[minmax(0,1fr)] items-start gap-4 px-4 py-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <main className="min-w-0 space-y-6">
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
        <aside aria-label="Alertas y fuentes externas" className="min-w-0 space-y-4">
          <PanelAlertas alertas={resultado.alertas ?? []} slug={slug} nombres={nombres} />
          <PanelFuentes fuentes={resultado.fuentes} t={textos} />
        </aside>
      </div>

      <BarraCierre resultado={resultado} plantilla={resultado.plantilla} correcciones={correcciones} />
    </div>
  );
}
