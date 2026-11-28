import { z } from "zod";
import { Dato, DatoVerificado, ResultadoBase } from "@/motor/tipos";

/** Construye el esquema de extracción para un tipo de dato (Dato o DatoVerificado). */
function construirExtraccion<T extends z.ZodTypeAny>(d: T) {
  return z.object({
    titular: d,
    domicilio: z.object({
      calleNumero: d,
      colonia: d,
      codigoPostal: d,
      municipio: d,
      estado: d,
    }),
    emisor: d,
    tipoComprobante: d,
    numeroServicio: d,
    fechaEmision: d,
    periodoFacturado: d,
  });
}

export const Extraccion = construirExtraccion(Dato);
export type Extraccion = z.infer<typeof Extraccion>;

export const ExtraccionVerificada = construirExtraccion(DatoVerificado);
export type ExtraccionVerificada = z.infer<typeof ExtraccionVerificada>;

export const FuentesDomicilio = z.object({
  maps: z.object({
    domicilio: z.string(),
    existe: z.boolean(),
    tipoLugar: z.string(),
    esHabitacionOLocal: z.boolean(),
  }),
  fechaConsulta: z.string(),
});
export type FuentesDomicilio = z.infer<typeof FuentesDomicilio>;

export const ResultadoDomicilio = ResultadoBase.extend({
  extraccion: ExtraccionVerificada,
  fuentes: FuentesDomicilio.nullable(),
});
export type ResultadoDomicilio = z.infer<typeof ResultadoDomicilio>;
