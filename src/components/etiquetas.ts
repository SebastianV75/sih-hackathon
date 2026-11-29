/**
 * Textos legibles por plantilla. Es opcional: una plantilla sin mapa se muestra
 * con sus claves "humanizadas".
 */
type Etiquetas = {
  /** Clave de campo, sección o fuente -> etiqueta. */
  campos: Record<string, string>;
  /** Clave de una lista -> nombre de cada elemento. */
  elementos: Record<string, string>;
  /** Clave booleana -> texto cuando es verdadero / falso. */
  booleanos: Record<string, [string, string]>;
  /** Listas de fuentes donde cualquier registro es un hallazgo. */
  riesgo: string[];
  /** Texto para una lista vacía. */
  vacios: Record<string, string>;
};

const dictamen: Etiquetas = {
  campos: {
    datosGenerales: "Datos generales",
    denominacion: "Denominación",
    rfc: "RFC",
    fechaConstitucion: "Fecha de constitución",
    numeroEscritura: "Número de escritura",
    notario: "Notario",
    ciudadNotaria: "Ciudad de la notaría",
    folioMercantil: "Folio mercantil",
    domicilioSocial: "Domicilio social",
    duracion: "Duración",
    objetoSocial: "Objeto social",
    capitalSocial: "Capital social y accionistas",
    capitalTotal: "Capital total",
    accionistas: "Accionistas",
    administracion: "Administración",
    tipo: "Tipo",
    integrantes: "Integrantes",
    apoderados: "Apoderados y facultades",
    pleitosCobranzas: "Pleitos y cobranzas",
    actosAdministracion: "Actos de administración",
    actosDominio: "Actos de dominio",
    titulosCredito: "Títulos de crédito",
    revocado: "Revocado",
    reformas: "Reformas",
    descripcion: "Descripción",
    siger: "SIGER (registro público)",
    listas: "Listas SAT 69-B, OFAC y PEP",
    juicios: "Juicios",
    ine: "INE de representantes",
    maps: "Domicilio (mapas)",
    fechaConsulta: "Fecha de consulta",
    fechaInscripcion: "Inscripción",
    actosInscritos: "Actos inscritos",
    nombreBuscado: "Buscado",
    nombreEncontrado: "Encontrado",
    vigenciaHasta: "Vigencia hasta",
    tipoLugar: "Tipo de lugar",
    coincideConGiro: "Giro",
    juzgado: "Juzgado",
    nombre: "Nombre",
    acciones: "Acciones",
    porcentaje: "Porcentaje del capital",
    cargo: "Cargo",
    escritura: "Escritura",
    fecha: "Fecha",
    facultades: "Facultades",
    lista: "Lista",
    similitud: "Similitud",
    vigente: "Vigencia",
    expediente: "Expediente del juicio",
    estado: "Estado procesal",
    domicilio: "Domicilio",
    existe: "¿Existe el domicilio?",
  },
  elementos: {
    accionistas: "Accionista",
    integrantes: "Integrante",
    apoderados: "Apoderado",
    reformas: "Reforma",
  },
  booleanos: {
    vigente: ["Vigente", "Vencida"],
    coincideConGiro: ["Coincide con el giro", "No coincide con el giro"],
  },
  riesgo: ["listas", "juicios"],
  vacios: { listas: "Sin coincidencias", juicios: "Sin juicios registrados" },
};

const domicilio: Etiquetas = {
  campos: {
    titular: "Titular",
    domicilio: "Domicilio",
    calleNumero: "Calle y número",
    colonia: "Colonia",
    codigoPostal: "Código postal",
    municipio: "Municipio",
    estado: "Estado",
    emisor: "Emisor",
    tipoComprobante: "Tipo de comprobante",
    numeroServicio: "Número de servicio",
    fechaEmision: "Fecha de emisión",
    periodoFacturado: "Periodo facturado",
    nombre: "Titular declarado",
    domicilioDeclarado: "Domicilio declarado",
    maps: "Domicilio (mapas)",
    tipoLugar: "Tipo de lugar",
    fechaConsulta: "Fecha de consulta",
    existe: "¿Existe el domicilio?",
    esHabitacionOLocal: "¿Es habitación o local?",
    nombreBuscado: "Buscado",
    nombreEncontrado: "Encontrado",
  },
  elementos: {},
  booleanos: {
    existe: ["El domicilio existe", "El domicilio no existe"],
    esHabitacionOLocal: ["Es habitación o local", "No es habitación ni local"],
  },
  riesgo: [],
  vacios: {},
};

const porPlantilla: Record<string, Etiquetas> = {
  "dictamen-persona-moral": dictamen,
  "verificacion-domicilio": domicilio,
};
const vacio: Etiquetas = { campos: {}, elementos: {}, booleanos: {}, riesgo: [], vacios: {} };

export function humanizar(clave: string): string {
  const s = clave
    .replace(/([a-záéíóúñ0-9])([A-ZÁÉÍÓÚÑ])/g, "$1 $2")
    .replace(/([A-ZÁÉÍÓÚÑ])([A-ZÁÉÍÓÚÑ][a-záéíóúñ])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .toLowerCase();
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function etiquetasDe(plantilla: string) {
  const m = porPlantilla[plantilla] ?? vacio;
  return {
    ...m,
    campo: (clave: string) => m.campos[clave] ?? humanizar(clave),
    elemento: (clave: string) => m.elementos[clave] ?? humanizar(clave),
  };
}
export type Textos = ReturnType<typeof etiquetasDe>;
