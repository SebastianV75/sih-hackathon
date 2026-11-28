import { extractText, getDocumentProxy } from "unpdf";
import type { Dato, Extraccion, ExtraccionVerificada } from "./esquema";

/** Texto por página (índice 0 = página 1) de un PDF. Si no se puede leer, devuelve []. */
export async function obtenerTextosPorPagina(
  nombre: string,
  bytes: Uint8Array | Buffer,
): Promise<string[]> {
  void nombre;
  try {
    // pdf.js transfiere el buffer; se trabaja sobre una copia.
    const copia = new Uint8Array(bytes.byteLength);
    copia.set(bytes);
    const pdf = await getDocumentProxy(copia);
    const { text } = await extractText(pdf, { mergePages: false });
    return Array.isArray(text) ? text : [text];
  } catch {
    return [];
  }
}

/** Minúsculas, sin acentos, comillas/guiones unificados y espacios colapsados. */
export function normalizarTexto(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[‘’‚‛`´«»“”„‟"']/g, "'")
    .replace(/[‐‑‒–—―−]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
}

const MIN_CARACTERES_PAGINA = 20;

function esDato(v: unknown): v is Dato {
  if (!v || typeof v !== "object" || Array.isArray(v)) return false;
  const o = v as Record<string, unknown>;
  return "valor" in o && "cita" in o && "pagina" in o && "documento" in o;
}

function buscarTextos(
  textos: Record<string, string[]>,
  documento: string,
): string[] | undefined {
  if (textos[documento]) return textos[documento];
  const base = documento.split("/").pop()!.toLowerCase();
  const clave = Object.keys(textos).find(
    (k) => k.split("/").pop()!.toLowerCase() === base,
  );
  return clave ? textos[clave] : undefined;
}

function verificarDato(d: Dato, textos: Record<string, string[]>) {
  if (d.valor === null || d.valor === undefined) {
    return { ...d, verificacion: "no_encontrado" as const };
  }
  // Valor sin documento ni cita (p. ej. facultad "no" por ausencia): nada que respalde.
  if (!d.documento || !d.cita || !d.pagina) {
    return { ...d, verificacion: "no_encontrado" as const };
  }
  const paginas = buscarTextos(textos, d.documento);
  const texto = paginas?.[d.pagina - 1] ?? "";
  if (texto.replace(/\s/g, "").length < MIN_CARACTERES_PAGINA) {
    return { ...d, verificacion: "verificacion_visual" as const };
  }
  const ok = normalizarTexto(texto).includes(normalizarTexto(d.cita));
  return {
    ...d,
    verificacion: ok ? ("verificado" as const) : ("cita_no_coincide" as const),
  };
}

/** Verifica que cada cita exista en el texto del documento y página citados. */
export function verificarCitas(
  extraccion: Extraccion,
  textosPorDocumento: Record<string, string[]>,
): ExtraccionVerificada {
  const recorrer = (v: unknown): unknown => {
    if (Array.isArray(v)) return v.map(recorrer);
    if (esDato(v)) return verificarDato(v, textosPorDocumento);
    if (v && typeof v === "object") {
      return Object.fromEntries(
        Object.entries(v as Record<string, unknown>).map(([k, x]) => [k, recorrer(x)]),
      );
    }
    return v;
  };
  return recorrer(extraccion) as ExtraccionVerificada;
}
