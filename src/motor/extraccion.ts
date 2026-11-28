import type { Archivo, Plantilla } from "./tipos";

/**
 * Extrae los datos de la plantilla a partir de los documentos con un modelo.
 * Devuelve el resultado sin validar; `proceso.ts` lo valida con `plantilla.esquema`.
 *
 * STUB: se implementa en otra rama (proveedor de modelo por definir). El modelo
 * debe recibir `plantilla.instrucciones` y devolver JSON conforme a `plantilla.esquema`.
 */
export async function extraer(
  plantilla: Plantilla<unknown, unknown>,
  archivos: Archivo[],
): Promise<unknown> {
  void plantilla;
  void archivos;
  throw new Error("extraer: no implementado");
}
