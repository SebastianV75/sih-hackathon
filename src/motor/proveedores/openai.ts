import OpenAI from "openai";
import {
  ErrorModelo,
  MAX_TOKENS_SALIDA,
  MENSAJE_INCOMPLETA,
  MENSAJE_RECHAZO,
  MENSAJE_TIEMPO,
  TIEMPO_LIMITE_MS,
  type Proveedor,
} from "./comun";

export const MODELO_OPENAI = "gpt-6.2-sol";

/** Solo los modelos de razonamiento admiten `reasoning.effort`. */
const CON_RAZONAMIENTO = /^(gpt-[5-9]|o\d)/;

export const extraerConOpenAI: Proveedor = async (p) => {
  const cliente = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    maxRetries: 1,
    timeout: TIEMPO_LIMITE_MS,
  });
  const limite = AbortSignal.timeout(TIEMPO_LIMITE_MS);

  try {
    const respuesta = await cliente.responses.create(
      {
        model: p.modelo,
        instructions: p.sistema,
        input: [
          {
            role: "user",
            content: [
              ...p.documentos.map((d) => ({
                type: "input_file" as const,
                filename: d.nombre,
                file_data: `data:application/pdf;base64,${d.base64}`,
              })),
              { type: "input_text" as const, text: p.instruccion },
            ],
          },
        ],
        text: {
          format: { type: "json_schema", name: "extraccion", schema: p.esquema, strict: true },
        },
        ...(CON_RAZONAMIENTO.test(p.modelo) ? { reasoning: { effort: "medium" as const } } : {}),
        max_output_tokens: MAX_TOKENS_SALIDA,
        // Los expedientes no se conservan en el proveedor.
        store: false,
      },
      { signal: limite },
    );

    console.info(
      `[modelo] ${respuesta.model}: ${respuesta.usage?.input_tokens} tokens de entrada, ${respuesta.usage?.output_tokens} de salida`,
    );
    const rechazo = respuesta.output.some(
      (item) => item.type === "message" && item.content.some((c) => c.type === "refusal"),
    );
    if (rechazo || respuesta.incomplete_details?.reason === "content_filter") {
      throw new ErrorModelo(MENSAJE_RECHAZO, 422);
    }
    if (respuesta.status === "incomplete") throw new ErrorModelo(MENSAJE_INCOMPLETA);
    if (respuesta.status === "failed") {
      throw new ErrorModelo(`El modelo falló: ${respuesta.error?.message ?? "sin detalle"}`);
    }
    return respuesta.output_text;
  } catch (e) {
    if (e instanceof ErrorModelo) throw e;
    if (limite.aborted || e instanceof OpenAI.APIConnectionTimeoutError) {
      throw new ErrorModelo(MENSAJE_TIEMPO, 504);
    }
    if (e instanceof OpenAI.AuthenticationError) {
      throw new ErrorModelo("La llave OPENAI_API_KEY no es válida.", 500);
    }
    if (e instanceof OpenAI.PermissionDeniedError) {
      throw new ErrorModelo(`La llave no tiene permiso para usar el modelo: ${e.message}`, 500);
    }
    if (e instanceof OpenAI.NotFoundError) {
      throw new ErrorModelo(`El modelo "${p.modelo}" no existe o no está disponible.`, 500);
    }
    if (e instanceof OpenAI.RateLimitError) {
      throw new ErrorModelo("Se alcanzó el límite de uso del proveedor. Intenta en un momento.", 429);
    }
    if (e instanceof OpenAI.BadRequestError) {
      throw new ErrorModelo(`El proveedor rechazó la solicitud: ${e.message}`);
    }
    if (e instanceof OpenAI.APIConnectionError) {
      throw new ErrorModelo("No se pudo conectar con el proveedor del modelo.");
    }
    if (e instanceof OpenAI.APIError) {
      throw new ErrorModelo(`Error del proveedor del modelo (${e.status ?? "sin estatus"}): ${e.message}`);
    }
    throw new ErrorModelo(`Falló la extracción: ${e instanceof Error ? e.message : "error desconocido"}`);
  }
};
