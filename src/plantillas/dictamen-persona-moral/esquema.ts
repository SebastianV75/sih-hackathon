import { z } from "zod";
import { Dato, DatoVerificado, ResultadoBase } from "@/motor/tipos";

/** Construye el esquema de extracción para un tipo de dato (Dato o DatoVerificado). */
function construirExtraccion<T extends z.ZodTypeAny>(d: T) {
  return z.object({
    datosGenerales: z.object({
      denominacion: d,
      rfc: d,
      fechaConstitucion: d,
      numeroEscritura: d,
      notario: d,
      ciudadNotaria: d,
      folioMercantil: d,
      domicilioSocial: d,
      duracion: d,
    }),
    objetoSocial: d,
    capitalSocial: z.object({
      capitalTotal: d,
      accionistas: z.array(z.object({ nombre: d, acciones: d, porcentaje: d })),
    }),
    administracion: z.object({
      tipo: d,
      integrantes: z.array(z.object({ nombre: d, cargo: d })),
    }),
    apoderados: z.array(
      z.object({
        nombre: d,
        escritura: d,
        fecha: d,
        facultades: z.object({
          pleitosCobranzas: d,
          actosAdministracion: d,
          actosDominio: d,
          titulosCredito: d,
        }),
        revocado: d,
      }),
    ),
    reformas: z.array(z.object({ escritura: d, fecha: d, descripcion: d })),
  });
}

export const Extraccion = construirExtraccion(Dato);
export type Extraccion = z.infer<typeof Extraccion>;

export const ExtraccionVerificada = construirExtraccion(DatoVerificado);
export type ExtraccionVerificada = z.infer<typeof ExtraccionVerificada>;

export const FuentesExternas = z.object({
  siger: z.object({
    folioMercantil: z.string(),
    denominacion: z.string(),
    fechaInscripcion: z.string(),
    actosInscritos: z.array(z.string()),
  }),
  listas: z.array(
    z.object({
      lista: z.enum(["SAT 69-B", "OFAC", "PEP"]),
      nombreBuscado: z.string(),
      nombreEncontrado: z.string(),
      similitud: z.number(),
    }),
  ),
  juicios: z.array(
    z.object({
      tipo: z.string(),
      expediente: z.string(),
      juzgado: z.string(),
      estado: z.string(),
    }),
  ),
  ine: z.array(
    z.object({
      nombre: z.string(),
      vigente: z.boolean(),
      vigenciaHasta: z.string(),
    }),
  ),
  maps: z.object({
    domicilio: z.string(),
    tipoLugar: z.string(),
    coincideConGiro: z.boolean(),
  }),
  fechaConsulta: z.string(),
});
export type FuentesExternas = z.infer<typeof FuentesExternas>;

/** Resultado del dictamen. `razonSocial` y `rfc` se repiten en la raíz por compatibilidad con la interfaz inicial. */
export const ResultadoDictamen = ResultadoBase.extend({
  razonSocial: z.string().default(""),
  rfc: z.string().default(""),
  extraccion: ExtraccionVerificada,
  fuentes: FuentesExternas.nullable(),
});
export type ResultadoDictamen = z.infer<typeof ResultadoDictamen>;
