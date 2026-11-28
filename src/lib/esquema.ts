import { z } from "zod";

export const Dato = z.object({
  valor: z.string().nullable(),
  documento: z.string().nullable(),
  pagina: z.number().nullable(),
  cita: z.string().nullable(),
});
export type Dato = z.infer<typeof Dato>;

export const Verificacion = z.enum([
  "verificado",
  "verificacion_visual",
  "no_encontrado",
  "cita_no_coincide",
]);
export type Verificacion = z.infer<typeof Verificacion>;

export const DatoVerificado = Dato.extend({ verificacion: Verificacion });
export type DatoVerificado = z.infer<typeof DatoVerificado>;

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

export const Alerta = z.object({
  nivel: z.enum(["alta", "media", "baja"]),
  tipo: z.enum([
    "faltante",
    "inconsistencia",
    "lista",
    "vigencia",
    "domicilio",
    "facultades",
  ]),
  mensaje: z.string(),
  fuente: z.string().optional(),
});
export type Alerta = z.infer<typeof Alerta>;

export const EstatusDictamen = z.enum([
  "procedente",
  "procedente_con_observaciones",
  "no_procedente",
]);
export type EstatusDictamen = z.infer<typeof EstatusDictamen>;

export const ResultadoConsulta = z.object({
  razonSocial: z.string(),
  rfc: z.string(),
  documentos: z.array(z.string()),
  extraccion: ExtraccionVerificada,
  fuentes: FuentesExternas.nullable(),
  alertas: z.array(Alerta),
  generadoEn: z.string(),
  modo: z.enum(["real", "demo"]),
  /** Solo en modo demo: carpeta de expedientes-demo/ (para /api/documento). */
  slug: z.string().optional(),
});
export type ResultadoConsulta = z.infer<typeof ResultadoConsulta>;

/** Revisión del abogado: estatus, observaciones y correcciones por campo. */
export const Revision = z.object({
  estatus: EstatusDictamen,
  observaciones: z.string().default(""),
  correcciones: z.record(z.string(), z.string()).default({}),
});
export type Revision = z.infer<typeof Revision>;

/**
 * Claves de `Revision.correcciones`: ruta del dato en la extracción, p. ej.
 * "datosGenerales.denominacion", "capitalSocial.accionistas[0].nombre",
 * "apoderados[1].facultades.actosDominio", "objetoSocial".
 */
export type RutaDato = string;
