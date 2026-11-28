// Recorre cualquier extracción verificada y la convierte en secciones y filas.
import type { DatoVerificado } from "@/motor/tipos";
import type { Textos } from "./etiquetas";

export type Fila =
  | { tipo: "grupo"; id: string; titulo: string; detalle?: string; nivel: number }
  | { tipo: "dato"; id: string; etiqueta: string; contexto: string; dato: DatoVerificado }
  | { tipo: "vacio"; id: string; texto: string };

export type Seccion = { id: string; titulo: string; filas: Fila[] };

export function esDato(v: unknown): v is DatoVerificado {
  return !!v && typeof v === "object" && "valor" in v && "verificacion" in v;
}

const esObjeto = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === "object" && !Array.isArray(v);

/** Valor presente pero sin documento ni cita: no cuenta como faltante. */
export const sinCita = (d: DatoVerificado) =>
  d.verificacion === "no_encontrado" && !!d.valor && !d.documento && !d.cita;

function recorrer(
  valor: unknown,
  ruta: string,
  clave: string,
  contexto: string,
  nivel: number,
  t: Textos,
  out: Fila[],
) {
  if (esDato(valor)) {
    out.push({ tipo: "dato", id: ruta, etiqueta: t.campo(clave), contexto, dato: valor });
    return;
  }
  if (Array.isArray(valor)) {
    if (nivel > 0) out.push({ tipo: "grupo", id: ruta, titulo: t.campo(clave), nivel });
    if (valor.length === 0) {
      out.push({ tipo: "vacio", id: `${ruta}:vacio`, texto: "Sin registros en el expediente." });
      return;
    }
    valor.forEach((item, i) => {
      const r = `${ruta}[${i}]`;
      const titulo = `${t.elemento(clave)} ${i + 1}`;
      if (esDato(item)) {
        out.push({ tipo: "dato", id: r, etiqueta: titulo, contexto, dato: item });
        return;
      }
      const primero = esObjeto(item) ? Object.values(item).find(esDato) : undefined;
      out.push({
        tipo: "grupo",
        id: `${r}:grupo`,
        titulo,
        detalle: primero?.valor && primero.valor.length <= 60 ? primero.valor : undefined,
        nivel: nivel + 1,
      });
      if (esObjeto(item)) {
        for (const [k, v] of Object.entries(item))
          recorrer(v, `${r}.${k}`, k, titulo, nivel + 1, t, out);
      }
    });
    return;
  }
  if (esObjeto(valor)) {
    if (nivel > 0) out.push({ tipo: "grupo", id: ruta, titulo: t.campo(clave), nivel: nivel + 1 });
    for (const [k, v] of Object.entries(valor))
      recorrer(v, `${ruta}.${k}`, k, contexto || t.campo(clave), nivel + 1, t, out);
  }
}

export function construirSecciones(extraccion: unknown, t: Textos): Seccion[] {
  if (!esObjeto(extraccion)) return [];
  const entradas = Object.entries(extraccion);
  // Varios datos sueltos en la raíz se reúnen en una sola sección.
  const sueltos = entradas.filter(([, v]) => esDato(v));
  const agrupar = sueltos.length > 1;
  const secciones: Seccion[] = [];
  let general: Seccion | null = null;

  for (const [clave, valor] of entradas) {
    if (agrupar && esDato(valor)) {
      if (!general) {
        general = { id: "documento", titulo: "Datos del documento", filas: [] };
        secciones.push(general);
      }
      recorrer(valor, clave, clave, t.campo(clave), 0, t, general.filas);
      continue;
    }
    const filas: Fila[] = [];
    if (esObjeto(valor) && !esDato(valor)) {
      for (const [k, v] of Object.entries(valor)) {
        const anidado = Array.isArray(v) || (esObjeto(v) && !esDato(v));
        recorrer(v, `${clave}.${k}`, k, t.campo(clave), anidado ? 1 : 0, t, filas);
      }
    } else {
      recorrer(valor, clave, clave, t.campo(clave), 0, t, filas);
    }
    secciones.push({ id: clave, titulo: t.campo(clave), filas });
  }
  return secciones;
}

export function contar(secciones: Seccion[]) {
  const c = { verificado: 0, verificacion_visual: 0, no_encontrado: 0, cita_no_coincide: 0, total: 0 };
  for (const s of secciones)
    for (const f of s.filas) {
      if (f.tipo !== "dato") continue;
      c.total += 1;
      if (!sinCita(f.dato)) c[f.dato.verificacion] += 1;
    }
  return c;
}
