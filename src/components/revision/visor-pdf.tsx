"use client";

import { useEffect, useRef, useState } from "react";
import { getDocumentProxy, getResolvedPDFJS } from "unpdf";

type Documento = Awaited<ReturnType<typeof getDocumentProxy>>;
type Pagina = Awaited<ReturnType<Documento["getPage"]>>;
type Contenido = Awaited<ReturnType<Pagina["getTextContent"]>>;
type Item = Contenido["items"][number];
type ItemTexto = Extract<Item, { str: string }>;

export type Tono = "verificado" | "visual" | "no-coincide";

type Rect = { left: number; top: number; width: number; height: number };
type Estado = "cargando" | "listo" | "error";

// Un documento por URL: cambiar de fila no vuelve a descargar ni a parsear.
const documentos = new Map<string, Promise<Documento>>();

function cargarDocumento(url: string): Promise<Documento> {
  let p = documentos.get(url);
  if (!p) {
    p = fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.arrayBuffer();
      })
      .then((buf) => getDocumentProxy(new Uint8Array(buf)));
    p.catch(() => documentos.delete(url));
    documentos.set(url, p);
  }
  return p;
}

const esTexto = (i: Item): i is ItemTexto => "str" in i;
const esEspacio = (c: string) => /\s/.test(c);

/**
 * Localiza `cita` en los items de texto. Se compara sin espacios (pdf.js parte
 * y une el texto de forma distinta al original) y se vuelve a mapear cada
 * carácter a su item y a su posición dentro de él.
 */
function localizar(items: ItemTexto[], cita: string) {
  let plano = "";
  const origen: { item: number; pos: number }[] = [];
  items.forEach((it, n) => {
    const s = it.str.normalize("NFC");
    for (let k = 0; k < s.length; k++) {
      if (esEspacio(s[k])) continue;
      plano += s[k];
      origen.push({ item: n, pos: k });
    }
  });
  const buscada = Array.from(cita.normalize("NFC")).filter((c) => !esEspacio(c)).join("");
  if (!buscada) return null;
  let ini = plano.indexOf(buscada);
  if (ini < 0) ini = plano.toLowerCase().indexOf(buscada.toLowerCase());
  if (ini < 0) return null;
  return origen.slice(ini, ini + buscada.length);
}

let ctxMedida: CanvasRenderingContext2D | null | undefined;
function medidor() {
  if (ctxMedida === undefined) ctxMedida = document.createElement("canvas").getContext("2d");
  return ctxMedida;
}
function familia(estilos: Contenido["styles"], fontName: string) {
  return estilos[fontName]?.fontFamily || "sans-serif";
}

function rectangulos(
  items: ItemTexto[],
  tramo: { item: number; pos: number }[],
  viewport: { transform: number[]; scale: number },
  util: { transform: (a: number[], b: number[]) => number[] },
  estilos: Contenido["styles"],
): Rect[] {
  const porItem = new Map<number, { min: number; max: number }>();
  for (const { item, pos } of tramo) {
    const r = porItem.get(item);
    if (r) {
      r.min = Math.min(r.min, pos);
      r.max = Math.max(r.max, pos);
    } else porItem.set(item, { min: pos, max: pos });
  }
  const rects: Rect[] = [];
  for (const [n, { min, max }] of porItem) {
    const it = items[n];
    const alto0 = it.height || Math.hypot(it.transform[2], it.transform[3]);
    const medir = medidor();
    if (medir) medir.font = `${Math.max(alto0, 1)}px ${familia(estilos, it.fontName)}`;
    const total = medir?.measureText(it.str).width || 0;
    // Proporción horizontal de un tramo: por anchura de texto medida; si no hay canvas, por nº de caracteres.
    const frac = (pos: number) =>
      medir && total ? medir.measureText(it.str.slice(0, pos)).width / total : pos / Math.max(it.str.length, 1);
    const f0 = frac(min);
    const f1 = frac(max + 1);
    const tx = util.transform(viewport.transform, it.transform);
    const ancho = it.width * viewport.scale;
    const alto = (it.height || Math.hypot(it.transform[2], it.transform[3])) * viewport.scale;
    rects.push({
      left: tx[4] + ancho * f0,
      top: tx[5] - alto,
      width: ancho * (f1 - f0),
      height: alto * 1.15,
    });
  }
  return rects;
}

export function VisorPagina({
  url,
  pagina,
  cita,
  tono = "verificado",
}: {
  url: string;
  pagina: number;
  cita: string | null;
  tono?: Tono;
}) {
  const contenedor = useRef<HTMLDivElement>(null);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const [ancho, setAncho] = useState(0);
  const clave = `${url}|${pagina}|${cita}|${ancho}`;
  const [resultado, setResultado] = useState<{ clave: string; estado: Estado } | null>(null);
  const estado: Estado = resultado?.clave === clave ? resultado.estado : "cargando";
  const [marcas, setMarcas] = useState<Rect[]>([]);
  const [medidas, setMedidas] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [sinTexto, setSinTexto] = useState(false);
  const [noEncontrada, setNoEncontrada] = useState(false);

  useEffect(() => {
    const el = contenedor.current;
    if (!el) return;
    const medir = () => setAncho(Math.floor(el.clientWidth));
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!ancho) return;
    let vivo = true;
    let tarea: { cancel: () => void; promise: Promise<unknown> } | null = null;

    (async () => {
      try {
        const [doc, pdfjs] = await Promise.all([cargarDocumento(url), getResolvedPDFJS()]);
        const pag = await doc.getPage(Math.min(Math.max(pagina, 1), doc.numPages));
        if (!vivo) return;
        const base = pag.getViewport({ scale: 1 });
        const viewport = pag.getViewport({ scale: ancho / base.width });
        const canvas = lienzo.current;
        if (!canvas) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(viewport.width * dpr);
        canvas.height = Math.floor(viewport.height * dpr);
        canvas.style.width = `${viewport.width}px`;
        canvas.style.height = `${viewport.height}px`;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("canvas");

        tarea = pag.render({
          canvas,
          canvasContext: ctx,
          viewport,
          transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : undefined,
        });
        const [contenido] = await Promise.all([pag.getTextContent(), tarea.promise]);
        if (!vivo) return;

        const items = contenido.items.filter(esTexto).filter((i) => i.str.trim());
        let rects: Rect[] = [];
        let falta = false;
        if (cita && items.length) {
          const tramo = localizar(items, cita);
          if (tramo) rects = rectangulos(items, tramo, viewport, pdfjs.Util, contenido.styles);
          else falta = true;
        }
        setMedidas({ w: viewport.width, h: viewport.height });
        setSinTexto(items.length === 0);
        setNoEncontrada(falta);
        setMarcas(rects);
        setResultado({ clave, estado: "listo" });
      } catch (e) {
        if (!vivo || (e as { name?: string })?.name === "RenderingCancelledException") return;
        setResultado({ clave, estado: "error" });
      }
    })();

    return () => {
      vivo = false;
      tarea?.cancel();
    };
  }, [url, pagina, cita, ancho, clave]);

  // Centra verticalmente la primera marca cuando aparece.
  useEffect(() => {
    const el = contenedor.current;
    if (!el || !marcas.length) return;
    const m = marcas.reduce((a, b) => (b.top < a.top ? b : a));
    el.scrollTo({ top: Math.max(0, m.top + m.height / 2 - el.clientHeight / 2) });
  }, [marcas]);

  const color =
    tono === "no-coincide"
      ? "rgba(255,120,120,.5)"
      : tono === "visual"
        ? "rgba(140,200,255,.55)"
        : undefined;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div role="status" className="px-3 py-2 text-[13px] text-texto-2 empty:hidden">
        {estado === "cargando" && "Cargando documento…"}
        {estado === "error" && "No se pudo abrir el documento"}
        {estado === "listo" && sinTexto && "Página escaneada: coteja la cita visualmente"}
        {estado === "listo" && !sinTexto && noEncontrada && "La cita no aparece en esta página"}
      </div>
      <div ref={contenedor} className="min-h-0 flex-1 overflow-auto">
        <div
          className="relative"
          hidden={estado === "error"}
          style={{ width: medidas.w || undefined, height: medidas.h || undefined }}
        >
          <canvas ref={lienzo} className="block" />
          {marcas.map((r, i) => (
            <span
              key={i}
              data-marca
              className="pointer-events-none absolute"
              style={{
                left: r.left,
                top: r.top,
                width: r.width,
                height: r.height,
                background: "var(--marca, rgba(255,225,74,.55))",
                mixBlendMode: "multiply",
                ...(color ? ({ "--marca": color } as React.CSSProperties) : null),
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
