/** Lo que comparten los proveedores de modelo. */

export type Documento = { nombre: string; base64: string };

export type Peticion = {
  modelo: string;
  sistema: string;
  instruccion: string;
  documentos: Documento[];
  /** JSON Schema que debe cumplir la respuesta. */
  esquema: Record<string, unknown>;
};

/** Devuelve el texto JSON que respondió el modelo. */
export type Proveedor = (p: Peticion) => Promise<string>;

/** Error del modelo, con mensaje en español y estatus HTTP para la API. */
export class ErrorModelo extends Error {
  constructor(
    mensaje: string,
    public estatus = 502,
  ) {
    super(mensaje);
  }
}

export const TIEMPO_LIMITE_MS = 280_000;
export const MAX_TOKENS_SALIDA = 32_000;

export const MENSAJE_TIEMPO =
  "El modelo tardó demasiado en responder. Intenta de nuevo o con menos documentos.";
export const MENSAJE_RECHAZO =
  "El modelo se negó a procesar estos documentos. Revisa su contenido o usa otro modelo.";
export const MENSAJE_INCOMPLETA =
  "La respuesta del modelo quedó incompleta por su longitud. Intenta con menos documentos.";
