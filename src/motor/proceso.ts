import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { obtenerTextosPorPagina, textosDeArchivos } from "./documentos";
import { ErrorModelo, extraer, hayModelo } from "./extraccion";
import { verificarCitas } from "./verificacion";
import type { Archivo, Plantilla, ResultadoConsulta } from "./tipos";

/** Error con código HTTP para que la API responda con el estatus correcto. */
export class ErrorProceso extends Error {
  constructor(
    mensaje: string,
    public estatus: number,
  ) {
    super(mensaje);
  }
}

export type SolicitudConsulta = {
  plantilla: Plantilla<unknown, unknown>;
  entradas: Record<string, string>;
  archivos: Archivo[];
  /** Slug de una carpeta de expedientes-demo/ (usa su extracción de referencia). */
  demo?: string;
};

/**
 * Orquesta una consulta: extracción (modelo o fixture demo) -> verificación de
 * citas -> fuentes externas -> alertas -> resultado.
 */
export async function procesar(s: SolicitudConsulta): Promise<ResultadoConsulta> {
  const { plantilla, entradas, archivos } = s;
  const demo = (s.demo ?? "").trim();
  const modoDemo = Boolean(demo) || !hayModelo();

  let extraccion: unknown;
  let documentos: string[] = archivos.map((f) => f.nombre);
  let textos: Record<string, string[]> = {};
  let slug: string | undefined;

  if (modoDemo) {
    slug = demo.replace(/[^a-z0-9-]/gi, "");
    if (!slug) {
      throw new ErrorProceso("No hay modelo configurado: selecciona un expediente demo.", 400);
    }
    const dir = path.join(process.cwd(), "expedientes-demo", slug);
    try {
      extraccion = plantilla.esquema.parse(
        JSON.parse(await readFile(path.join(dir, "esperado.json"), "utf8")),
      );
    } catch {
      throw new ErrorProceso(`No se encontró el expediente demo "${slug}".`, 404);
    }
    const pdfs = (await readdir(dir)).filter((n) => n.toLowerCase().endsWith(".pdf")).sort();
    documentos = pdfs;
    for (const nombre of pdfs) {
      textos[nombre] = await obtenerTextosPorPagina(nombre, await readFile(path.join(dir, nombre)));
    }
  } else {
    if (archivos.length === 0) {
      throw new ErrorProceso("Sube al menos un documento del expediente.", 400);
    }
    textos = await textosDeArchivos(archivos);
    try {
      extraccion = await extraer(plantilla, archivos);
    } catch (e) {
      if (e instanceof ErrorModelo) throw new ErrorProceso(e.message, e.estatus);
      throw e;
    }
  }

  const verificada = verificarCitas(extraccion, textos);
  const resueltas = plantilla.resolverEntradas?.(entradas, extraccion) ?? entradas;
  const fuentes = (await plantilla.consultarFuentes?.(entradas, extraccion)) ?? null;
  const generadoEn = new Date().toISOString();
  const alertas = plantilla.generarAlertas({ extraccion: verificada, fuentes, entradas, generadoEn });

  const resultado: ResultadoConsulta = {
    // Las entradas resueltas también van en la raíz (la interfaz inicial lee razonSocial y rfc ahí).
    ...resueltas,
    plantilla: plantilla.id,
    entradas: resueltas,
    documentos,
    extraccion: verificada,
    fuentes,
    alertas,
    generadoEn,
    modo: modoDemo ? "demo" : "real",
    ...(slug ? { slug } : {}),
  };
  return resultado;
}
