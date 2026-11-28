import type { Extraccion } from "./esquema";

export type ArchivoEntrada = { nombre: string; tipo: string; datos: Buffer };

/** Extrae los datos del expediente con un modelo. TODO ronda 2. */
export async function extraerDeDocumentos(
  files: ArchivoEntrada[],
): Promise<Extraccion> {
  void files;
  throw new Error("extraerDeDocumentos: no implementado");
}
