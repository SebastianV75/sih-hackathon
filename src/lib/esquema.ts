// Re-exportaciones por compatibilidad: el esquema vive ahora en src/motor y src/plantillas.
export {
  Dato,
  DatoVerificado,
  Verificacion,
  Alerta,
  Estatus,
  EstatusDictamen,
  Revision,
} from "@/motor/tipos";
export type { RutaDato } from "@/motor/tipos";
export {
  Extraccion,
  ExtraccionVerificada,
  FuentesExternas,
  ResultadoDictamen as ResultadoConsulta,
} from "@/plantillas/dictamen-persona-moral/esquema";
