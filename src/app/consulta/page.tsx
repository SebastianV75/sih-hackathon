"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type {
  Alerta,
  DatoVerificado,
  EstatusDictamen,
  FuentesExternas,
  ResultadoConsulta,
} from "@/lib/esquema";
import { construirSecciones, contar, type Fila } from "@/components/datos";
import { urlDeArchivo } from "@/components/archivos";
import {
  IconoAlerta,
  IconoArchivo,
  IconoCheck,
  IconoDescarga,
  IconoInfo,
  IconoLapiz,
  IconoOjo,
  IconoX,
} from "@/components/iconos";

type Resultado = ResultadoConsulta & { slug?: string };

const VERIF = {
  verificado: { texto: "Verificado", cls: "bg-emerald-50 text-emerald-800 ring-emerald-200", Icono: IconoCheck },
  verificacion_visual: { texto: "Verificar en escaneo", cls: "bg-amber-50 text-amber-800 ring-amber-200", Icono: IconoOjo },
  no_encontrado: { texto: "No encontrado", cls: "bg-slate-100 text-slate-600 ring-slate-200", Icono: IconoInfo },
  cita_no_coincide: { texto: "Cita no coincide", cls: "bg-rose-50 text-rose-800 ring-rose-200", Icono: IconoX },
} as const;

const ESTATUS: { valor: EstatusDictamen; texto: string; sel: string }[] = [
  { valor: "procedente", texto: "Procedente", sel: "border-emerald-600 bg-emerald-50 text-emerald-900 ring-1 ring-emerald-600" },
  { valor: "procedente_con_observaciones", texto: "Procedente con observaciones", sel: "border-amber-500 bg-amber-50 text-amber-900 ring-1 ring-amber-500" },
  { valor: "no_procedente", texto: "No procedente", sel: "border-rose-600 bg-rose-50 text-rose-900 ring-1 ring-rose-600" },
];

const NIVEL = {
  alta: { titulo: "Alta", punto: "bg-rose-600", caja: "border-rose-200 bg-rose-50", texto: "text-rose-800" },
  media: { titulo: "Media", punto: "bg-amber-500", caja: "border-amber-200 bg-amber-50", texto: "text-amber-800" },
  baja: { titulo: "Baja", punto: "bg-sky-500", caja: "border-sky-200 bg-sky-50", texto: "text-sky-800" },
} as const;

function fmtFecha(s: string) {
  const d = new Date(s);
  return Number.isNaN(d.getTime())
    ? s
    : d.toLocaleString("es-MX", { dateStyle: "medium", timeStyle: "short" });
}

export default function Consulta() {
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [listo, setListo] = useState(false);
  const [correcciones, setCorrecciones] = useState<Record<string, string>>({});
  const [aceptados, setAceptados] = useState<Set<string>>(new Set());
  const [estatus, setEstatus] = useState<EstatusDictamen | null>(null);
  const [observaciones, setObservaciones] = useState("");
  const [abogado, setAbogado] = useState("");
  const [descargando, setDescargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("resultado");
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw) setResultado(JSON.parse(raw));
    } catch {}
    setListo(true);
  }, []);

  const secciones = useMemo(
    () => (resultado ? construirSecciones(resultado.extraccion) : []),
    [resultado],
  );
  const conteo = useMemo(() => contar(secciones), [secciones]);

  if (!resultado) {
    return (
      <main className="mx-auto max-w-xl px-5 py-20 text-center">
        <p className="text-slate-600">{listo ? "No hay una consulta activa." : "Cargando…"}</p>
        <Link href="/" className="mt-4 inline-block font-medium text-acento underline">
          Iniciar una consulta
        </Link>
      </main>
    );
  }

  const slug =
    resultado.slug ??
    resultado.documentos?.[0]?.match(/expedientes-demo\/([a-z0-9-]+)/i)?.[1];

  function urlFuente(d: DatoVerificado): string | null {
    if (!d.documento) return null;
    const hash = d.pagina ? `#page=${d.pagina}` : "";
    if (slug)
      return `/api/documento?slug=${encodeURIComponent(slug)}&nombre=${encodeURIComponent(d.documento)}${hash}`;
    const u = urlDeArchivo(d.documento);
    return u ? u + hash : null;
  }

  function corregir(ruta: string, valor: string, original: string | null) {
    setCorrecciones((prev) => {
      const sig = { ...prev };
      if (valor.trim() === (original ?? "")) delete sig[ruta];
      else sig[ruta] = valor.trim();
      return sig;
    });
  }

  function alternarAceptado(ruta: string) {
    setAceptados((prev) => {
      const s = new Set(prev);
      if (s.has(ruta)) s.delete(ruta);
      else s.add(ruta);
      return s;
    });
  }

  async function descargar() {
    if (!estatus || !resultado) return;
    setDescargando(true);
    setError(null);
    try {
      const res = await fetch("/api/dictamen", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resultado,
          revision: { estatus, observaciones, correcciones, abogado: abogado.trim() },
        }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error ?? "No se pudo generar el dictamen.");
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `dictamen-${resultado.rfc || "socius"}.docx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error desconocido.");
    } finally {
      setDescargando(false);
    }
  }

  const alertas = resultado.alertas ?? [];
  const nCorr = Object.keys(correcciones).length;

  return (
    <div className="pb-44">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-x-6 gap-y-3 px-5 py-4">
          <Link href="/" className="flex items-center gap-2" title="Nueva consulta">
            <span className="grid h-7 w-7 place-items-center rounded-md bg-acento text-sm font-bold text-white">S</span>
            <span className="text-lg font-semibold tracking-tight">Socius</span>
          </Link>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate text-xl font-semibold text-slate-900">
                {resultado.razonSocial || "Sin razón social"}
              </h1>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${
                  resultado.modo === "demo"
                    ? "bg-violet-50 text-violet-800 ring-violet-200"
                    : "bg-blue-50 text-blue-800 ring-blue-200"
                }`}
              >
                {resultado.modo === "demo" ? "Modo demo" : "Modo real"}
              </span>
            </div>
            <p className="mt-0.5 text-sm text-slate-500">
              RFC <span className="font-mono text-slate-700">{resultado.rfc || "—"}</span>
              {resultado.generadoEn && <> · Generado {fmtFecha(resultado.generadoEn)}</>}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-sm">
            <Contador n={conteo.verificado} texto="verificados" cls="bg-emerald-50 text-emerald-800 ring-emerald-200" />
            <Contador n={conteo.verificacion_visual} texto="en escaneo" cls="bg-amber-50 text-amber-800 ring-amber-200" />
            <Contador n={conteo.no_encontrado} texto="no encontrados" cls="bg-slate-100 text-slate-600 ring-slate-200" />
            {conteo.cita_no_coincide > 0 && (
              <Contador n={conteo.cita_no_coincide} texto="sin respaldo" cls="bg-rose-50 text-rose-800 ring-rose-200" />
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1400px] gap-6 px-5 py-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <main className="min-w-0 space-y-6">
          {secciones.map((s) => (
            <section key={s.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <h2 className="border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold uppercase tracking-wide text-slate-600">
                {s.titulo}
              </h2>
              {s.filas.length === 0 ? (
                <p className="px-4 py-5 text-sm text-slate-500">Sin datos en esta sección.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[720px] text-sm">
                    <thead>
                      <tr className="text-left text-xs uppercase tracking-wide text-slate-500">
                        <th className="w-44 px-4 py-2 font-medium">Campo</th>
                        <th className="px-4 py-2 font-medium">Valor</th>
                        <th className="w-56 px-4 py-2 font-medium">Fuente</th>
                        <th className="w-44 px-4 py-2 font-medium">Verificación</th>
                        <th className="w-24 px-4 py-2 text-center font-medium">Revisión</th>
                      </tr>
                    </thead>
                    <tbody>
                      {s.filas.map((fila, i) => (
                        <FilaTabla
                          key={fila.ruta}
                          fila={fila}
                          nuevoGrupo={!!fila.grupo && fila.grupo !== s.filas[i - 1]?.grupo}
                          correccion={correcciones[fila.ruta]}
                          aceptado={aceptados.has(fila.ruta)}
                          url={fila.dato ? urlFuente(fila.dato) : null}
                          onCorregir={(v) => corregir(fila.ruta, v, fila.dato?.valor ?? null)}
                          onAceptar={() => alternarAceptado(fila.ruta)}
                        />
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          ))}
        </main>

        <aside className="space-y-6">
          <PanelAlertas alertas={alertas} />
          <PanelFuentes fuentes={resultado.fuentes} />
        </aside>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white/95 shadow-[0_-4px_16px_rgba(15,23,42,0.06)] backdrop-blur">
        <div className="mx-auto grid max-w-[1400px] gap-4 px-5 py-3 lg:grid-cols-[1.3fr_1fr_auto]">
          <div>
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Estatus del dictamen (decisión del abogado)
            </p>
            <div className="flex flex-wrap gap-2">
              {ESTATUS.map((e) => (
                <button
                  key={e.valor}
                  type="button"
                  aria-pressed={estatus === e.valor}
                  onClick={() => setEstatus(e.valor)}
                  className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition ${
                    estatus === e.valor
                      ? e.sel
                      : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {e.texto}
                </button>
              ))}
            </div>
            <input
              value={abogado}
              onChange={(e) => setAbogado(e.target.value)}
              placeholder="Nombre del abogado"
              className="mt-2 w-full max-w-sm rounded-lg border border-slate-300 px-3 py-1.5 text-sm outline-none focus:border-acento focus:ring-2 focus:ring-acento/20"
            />
          </div>
          <textarea
            value={observaciones}
            onChange={(e) => setObservaciones(e.target.value)}
            rows={3}
            placeholder="Observaciones del abogado (se incluyen en el dictamen)"
            className="w-full resize-none rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-acento focus:ring-2 focus:ring-acento/20"
          />
          <div className="flex flex-col justify-center gap-1.5 lg:items-end">
            <button
              type="button"
              disabled={!estatus || descargando}
              onClick={descargar}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-acento px-5 py-2.5 font-medium text-white shadow-sm transition hover:bg-blue-900 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              <IconoDescarga />
              {descargando ? "Generando…" : "Descargar dictamen (.docx)"}
            </button>
            <p className="text-xs text-slate-500">
              {!estatus ? "Elige un estatus para habilitar la descarga." : `${nCorr} corrección(es) incluida(s).`}
            </p>
            {error && <p className="text-xs text-rose-600">{error}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}

function Contador({ n, texto, cls }: { n: number; texto: string; cls: string }) {
  return (
    <span className={`rounded-lg px-3 py-1.5 ring-1 ${cls}`}>
      <b className="mr-1 text-base">{n}</b>
      {texto}
    </span>
  );
}

function FilaTabla({
  fila,
  nuevoGrupo,
  correccion,
  aceptado,
  url,
  onCorregir,
  onAceptar,
}: {
  fila: Fila;
  nuevoGrupo: boolean;
  correccion: string | undefined;
  aceptado: boolean;
  url: string | null;
  onCorregir: (v: string) => void;
  onAceptar: () => void;
}) {
  const { dato } = fila;
  const original = dato?.valor ?? "";
  const editado = correccion !== undefined;
  const sinRespaldo = dato?.verificacion === "cita_no_coincide" && !editado;
  const [editando, setEditando] = useState(false);
  const [borrador, setBorrador] = useState("");
  const sinCita =
    !!dato && dato.verificacion === "no_encontrado" && !!dato.valor && !dato.documento && !dato.cita;
  const v = dato ? (sinCita ? { texto: "Sin cita", cls: "bg-slate-100 text-slate-600 ring-slate-200", Icono: IconoInfo } : VERIF[dato.verificacion]) : null;
  const valorMostrado = editado ? correccion : original;

  function confirmar() {
    setEditando(false);
    onCorregir(borrador);
  }

  return (
    <>
      {nuevoGrupo && (
        <tr>
          <td colSpan={5} className="border-t border-slate-200 bg-slate-50/70 px-4 py-1.5 text-xs font-semibold text-slate-600">
            {fila.grupo}
          </td>
        </tr>
      )}
      <tr className={`border-t border-slate-100 align-top ${aceptado ? "bg-emerald-50/30" : ""}`}>
        <td className="px-4 py-3 text-slate-600">{fila.etiqueta}</td>
        <td className="px-4 py-3">
          {editando ? (
            <textarea
              autoFocus
              value={borrador}
              onChange={(e) => setBorrador(e.target.value)}
              onBlur={confirmar}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  confirmar();
                }
                if (e.key === "Escape") setEditando(false);
              }}
              rows={Math.min(6, Math.max(2, Math.ceil(borrador.length / 50)))}
              className="w-full rounded-md border border-acento px-2 py-1 text-slate-900 outline-none ring-2 ring-acento/20"
            />
          ) : (
            <button
              type="button"
              onClick={() => {
                setBorrador(valorMostrado ?? "");
                setEditando(true);
              }}
              title="Clic para editar"
              className="group -mx-1 flex w-full items-start gap-1.5 rounded px-1 text-left hover:bg-slate-100"
            >
              <span className="min-w-0 flex-1">
                {valorMostrado ? (
                  <span
                    className={
                      sinRespaldo
                        ? "text-slate-400 line-through"
                        : "font-medium text-slate-900"
                    }
                  >
                    {valorMostrado}
                  </span>
                ) : (
                  <span className="text-slate-400">—</span>
                )}
                {sinRespaldo && (
                  <span className="ml-2 text-xs font-medium text-rose-700">sin respaldo</span>
                )}
                {editado && (
                  <span className="ml-2 rounded bg-blue-50 px-1.5 py-0.5 text-xs font-medium text-blue-800">
                    editado
                  </span>
                )}
                {editado && original && (
                  <span className="mt-0.5 block text-xs text-slate-400 line-through">{original}</span>
                )}
              </span>
              <IconoLapiz className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-300 group-hover:text-slate-500" />
            </button>
          )}
          {dato?.cita && (
            <p
              title={dato.cita}
              className="mt-1 line-clamp-2 border-l-2 border-slate-200 pl-2 text-xs italic text-slate-500"
            >
              “{dato.cita}”
            </p>
          )}
        </td>
        <td className="px-4 py-3">
          {dato?.documento ? (
            url ? (
              <a
                href={url}
                target="_blank"
                rel="noreferrer"
                title={dato.cita ? `“${dato.cita}”` : "Abrir documento"}
                className="inline-flex max-w-full items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700 hover:border-acento hover:text-acento"
              >
                <IconoArchivo className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">
                  {dato.documento}
                  {dato.pagina ? ` · p. ${dato.pagina}` : ""}
                </span>
              </a>
            ) : (
              <span
                title="Archivo no disponible en esta sesión"
                className="inline-flex max-w-full items-center gap-1.5 rounded-md border border-dashed border-slate-300 px-2 py-1 text-xs text-slate-500"
              >
                <IconoArchivo className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">
                  {dato.documento}
                  {dato.pagina ? ` · p. ${dato.pagina}` : ""}
                </span>
              </span>
            )
          ) : (
            <span className="text-xs text-slate-400">Sin fuente</span>
          )}
        </td>
        <td className="px-4 py-3">
          {v ? (
            <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ${v.cls}`}>
              <v.Icono className="h-3 w-3" />
              {v.texto}
            </span>
          ) : (
            <span className="text-xs text-slate-400">—</span>
          )}
        </td>
        <td className="px-4 py-3 text-center">
          <button
            type="button"
            aria-pressed={aceptado}
            onClick={onAceptar}
            className={`rounded-md border px-2.5 py-1 text-xs font-medium transition ${
              aceptado
                ? "border-emerald-600 bg-emerald-600 text-white"
                : "border-slate-300 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {aceptado ? "Aceptado" : "Aceptar"}
          </button>
        </td>
      </tr>
    </>
  );
}

function PanelAlertas({ alertas }: { alertas: Alerta[] }) {
  const niveles = ["alta", "media", "baja"] as const;
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-600">
        Alertas <span className="ml-1 text-slate-400">({alertas.length})</span>
      </h2>
      {alertas.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500">Sin alertas.</p>
      ) : (
        <div className="mt-3 space-y-4">
          {niveles.map((n) => {
            const lista = alertas.filter((a) => a.nivel === n);
            if (!lista.length) return null;
            const st = NIVEL[n];
            return (
              <div key={n}>
                <p className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase text-slate-500">
                  <span className={`h-2 w-2 rounded-full ${st.punto}`} />
                  {st.titulo} ({lista.length})
                </p>
                <ul className="space-y-2">
                  {lista.map((a, i) => (
                    <li key={i} className={`flex gap-2 rounded-lg border p-2.5 text-sm ${st.caja}`}>
                      <IconoAlerta className={`mt-0.5 h-4 w-4 shrink-0 ${st.texto}`} />
                      <div className="min-w-0">
                        <p className="text-slate-900">{a.mensaje}</p>
                        {a.fuente && <p className="mt-0.5 text-xs text-slate-500">Fuente: {a.fuente}</p>}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

function PanelFuentes({ fuentes }: { fuentes: FuentesExternas | null }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-600">
        Fuentes externas <span className="font-normal normal-case text-slate-400">(simuladas)</span>
      </h2>
      {!fuentes ? (
        <p className="mt-3 text-sm text-slate-500">No se consultaron fuentes externas.</p>
      ) : (
        <div className="mt-3 space-y-4 text-sm">
          <Bloque titulo="SIGER">
            <p className="text-slate-800">{fuentes.siger?.denominacion}</p>
            <p className="text-xs text-slate-500">
              Folio {fuentes.siger?.folioMercantil} · inscrita {fuentes.siger?.fechaInscripcion}
            </p>
            {(fuentes.siger?.actosInscritos ?? []).length > 0 && (
              <ul className="mt-1 list-disc pl-4 text-xs text-slate-600">
                {fuentes.siger.actosInscritos.map((a, i) => (
                  <li key={i}>{a}</li>
                ))}
              </ul>
            )}
          </Bloque>
          <Bloque titulo="Listas (SAT 69-B, OFAC, PEP)">
            {(fuentes.listas ?? []).length === 0 ? (
              <p className="flex items-center gap-1.5 text-emerald-700">
                <IconoCheck className="h-3.5 w-3.5" /> Sin coincidencias
              </p>
            ) : (
              <ul className="space-y-1.5">
                {fuentes.listas.map((l, i) => (
                  <li key={i} className="rounded-md bg-rose-50 p-2 text-xs ring-1 ring-rose-200">
                    <b className="text-rose-800">{l.lista}</b> · {l.nombreEncontrado}
                    <span className="block text-slate-500">
                      Buscado: {l.nombreBuscado} · similitud {Math.round(l.similitud * 100)}%
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Bloque>
          <Bloque titulo="Juicios">
            {(fuentes.juicios ?? []).length === 0 ? (
              <p className="flex items-center gap-1.5 text-emerald-700">
                <IconoCheck className="h-3.5 w-3.5" /> Sin juicios registrados
              </p>
            ) : (
              <ul className="space-y-1.5">
                {fuentes.juicios.map((j, i) => (
                  <li key={i} className="text-xs text-slate-700">
                    <b>{j.tipo}</b> · exp. {j.expediente}
                    <span className="block text-slate-500">
                      {j.juzgado} · {j.estado}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Bloque>
          <Bloque titulo="INE de representantes">
            {(fuentes.ine ?? []).length === 0 ? (
              <p className="text-xs text-slate-500">Sin registros.</p>
            ) : (
              <ul className="space-y-1">
                {fuentes.ine.map((p, i) => (
                  <li key={i} className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-700">{p.nombre}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 ring-1 ${
                        p.vigente
                          ? "bg-emerald-50 text-emerald-800 ring-emerald-200"
                          : "bg-rose-50 text-rose-800 ring-rose-200"
                      }`}
                    >
                      {p.vigente ? "Vigente" : "Vencida"} · {p.vigenciaHasta}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Bloque>
          <Bloque titulo="Domicilio (mapas)">
            <p className="text-slate-800">{fuentes.maps?.domicilio}</p>
            <p className="text-xs text-slate-500">
              {fuentes.maps?.tipoLugar} ·{" "}
              <span className={fuentes.maps?.coincideConGiro ? "text-emerald-700" : "font-medium text-amber-700"}>
                {fuentes.maps?.coincideConGiro ? "coincide con el giro" : "no coincide con el giro"}
              </span>
            </p>
          </Bloque>
          <p className="border-t border-slate-100 pt-3 text-xs text-slate-500">
            Consulta realizada: {fmtFecha(fuentes.fechaConsulta)}
          </p>
        </div>
      )}
    </section>
  );
}

function Bloque({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">{titulo}</p>
      {children}
    </div>
  );
}
