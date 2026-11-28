import type { Alerta, Dato, DatoVerificado, Verificada } from "./tipos";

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

/**
 * Recorre cualquier extracción y verifica que cada cita exista en el texto
 * del documento y la página citados.
 */
export function verificarCitas<E>(
  extraccion: E,
  textosPorDocumento: Record<string, string[]>,
): Verificada<E> {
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
  return recorrer(extraccion) as Verificada<E>;
}

/** Texto "documento p. N" de la fuente de un dato, si la tiene. */
export function fuenteDato(d: DatoVerificado): string | undefined {
  return d.documento ? `${d.documento}${d.pagina ? ` p. ${d.pagina}` : ""}` : undefined;
}

/**
 * Alertas genéricas de calidad de respaldo: citas que no aparecen en el texto
 * y documentos escaneados que requieren verificación visual.
 */
export function alertasDeRespaldo(extraccion: unknown): Alerta[] {
  const out: Alerta[] = [];
  const visuales = new Map<string, number>();
  const recorrer = (v: unknown, ruta: string) => {
    if (Array.isArray(v)) return v.forEach((x, i) => recorrer(x, `${ruta}[${i}]`));
    if (!v || typeof v !== "object") return;
    const o = v as Record<string, unknown>;
    if ("verificacion" in o && "cita" in o) {
      const d = o as DatoVerificado;
      if (d.verificacion === "cita_no_coincide") {
        out.push({
          nivel: "media",
          tipo: "inconsistencia",
          mensaje: `Dato sin respaldo en el documento (${ruta}): la cita no se encontró en el texto.`,
          fuente: fuenteDato(d),
        });
      } else if (d.verificacion === "verificacion_visual") {
        const clave = d.documento ?? "(sin documento)";
        visuales.set(clave, (visuales.get(clave) ?? 0) + 1);
      }
      return;
    }
    for (const [k, x] of Object.entries(o)) recorrer(x, ruta ? `${ruta}.${k}` : k);
  };
  recorrer(extraccion, "");
  for (const [doc, cuantos] of visuales) {
    out.push({
      nivel: "baja",
      tipo: "inconsistencia",
      mensaje: `Revisar contra el documento escaneado: ${cuantos} dato(s) de ${doc} no se pudieron verificar con texto.`,
      fuente: doc,
    });
  }
  return out;
}
