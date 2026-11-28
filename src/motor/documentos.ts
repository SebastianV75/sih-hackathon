import { extractText, getDocumentProxy } from "unpdf";
import type { Archivo } from "./tipos";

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

/** Texto por página de cada archivo subido (los que no son PDF quedan sin texto). */
export async function textosDeArchivos(
  archivos: Archivo[],
): Promise<Record<string, string[]>> {
  const textos: Record<string, string[]> = {};
  for (const f of archivos) {
    textos[f.nombre] =
      /pdf$/i.test(f.tipo) || /\.pdf$/i.test(f.nombre)
        ? await obtenerTextosPorPagina(f.nombre, f.datos)
        : [];
  }
  return textos;
}
