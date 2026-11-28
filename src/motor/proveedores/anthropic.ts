import Anthropic from "@anthropic-ai/sdk";
import {
  ErrorModelo,
  MAX_TOKENS_SALIDA,
  MENSAJE_INCOMPLETA,
  MENSAJE_RECHAZO,
  MENSAJE_TIEMPO,
  TIEMPO_LIMITE_MS,
  type Proveedor,
} from "./comun";

export const MODELO_ANTHROPIC = "claude-opus-5-5";

/** Modelos que admiten reintento del lado del servidor cuando rechazan una solicitud. */
const CON_RESPALDO = /^claude-(opus-5|sonnet-5-5|fable-5-[12])/;
/** Modelos anteriores que no admiten pensamiento adaptativo ni nivel de esfuerzo. */
const SIN_ADAPTATIVO = /^claude-(haiku-4-5|sonnet-4-5)/;

export const extraerConAnthropic: Proveedor = async (p) => {
  const cliente = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
    maxRetries: 1,
    timeout: TIEMPO_LIMITE_MS,
  });
  const adaptativo = !SIN_ADAPTATIVO.test(p.modelo);
  const limite = AbortSignal.timeout(TIEMPO_LIMITE_MS);

  try {
    const mensaje = await cliente.beta.messages
      .stream(
        {
          model: p.modelo,
          max_tokens: MAX_TOKENS_SALIDA,
          system: p.sistema,
          messages: [
            {
              role: "user",
              content: [
                ...p.documentos.map((d) => ({
                  type: "document" as const,
                  title: d.nombre,
                  source: {
                    type: "base64" as const,
                    media_type: "application/pdf" as const,
                    data: d.base64,
                  },
                })),
                { type: "text" as const, text: p.instruccion },
              ],
            },
          ],
          ...(adaptativo ? { thinking: { type: "adaptive" as const } } : {}),
          output_config: {
            ...(adaptativo ? { effort: "medium" as const } : {}),
            format: { type: "json_schema" as const, schema: p.esquema },
          },
          ...(CON_RESPALDO.test(p.modelo)
            ? {
                betas: ["server-side-fallback-2026-07-01"],
                fallbacks: "default" as const,
              }
            : {}),
        },
        { signal: limite },
      )
      .finalMessage();

    console.info(
      `[modelo] ${mensaje.model}: ${mensaje.usage.input_tokens} tokens de entrada, ${mensaje.usage.output_tokens} de salida`,
    );
    if (mensaje.stop_reason === "refusal") throw new ErrorModelo(MENSAJE_RECHAZO, 422);
    if (
      mensaje.stop_reason === "max_tokens" ||
      mensaje.stop_reason === "model_context_window_exceeded"
    ) {
      throw new ErrorModelo(MENSAJE_INCOMPLETA);
    }

    // Si hubo reintento con otro modelo, solo vale lo que viene después del cambio.
    let texto = "";
    for (const bloque of mensaje.content) {
      if (bloque.type === "fallback") texto = "";
      else if (bloque.type === "text") texto += bloque.text;
    }
    return texto;
  } catch (e) {
    if (e instanceof ErrorModelo) throw e;
    if (limite.aborted || e instanceof Anthropic.APIConnectionTimeoutError) {
      throw new ErrorModelo(MENSAJE_TIEMPO, 504);
    }
    if (e instanceof Anthropic.AuthenticationError) {
      throw new ErrorModelo("La llave ANTHROPIC_API_KEY no es válida.", 500);
    }
    if (e instanceof Anthropic.PermissionDeniedError) {
      throw new ErrorModelo(`La llave no tiene permiso para usar el modelo: ${e.message}`, 500);
    }
    if (e instanceof Anthropic.NotFoundError) {
      throw new ErrorModelo(`El modelo "${p.modelo}" no existe o no está disponible.`, 500);
    }
    if (e instanceof Anthropic.RateLimitError) {
      throw new ErrorModelo("Se alcanzó el límite de uso del proveedor. Intenta en un momento.", 429);
    }
    if (e instanceof Anthropic.BadRequestError) {
      throw new ErrorModelo(`El proveedor rechazó la solicitud: ${e.message}`);
    }
    if (e instanceof Anthropic.APIConnectionError) {
      throw new ErrorModelo("No se pudo conectar con el proveedor del modelo.");
    }
    if (e instanceof Anthropic.APIError) {
      throw new ErrorModelo(`Error del proveedor del modelo (${e.status ?? "sin estatus"}): ${e.message}`);
    }
    throw new ErrorModelo(`Falló la extracción: ${e instanceof Error ? e.message : "error desconocido"}`);
  }
};
