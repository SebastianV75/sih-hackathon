import type { Plantilla } from "@/motor/tipos";
import { slugArchivo } from "@/motor/archivo";
import { generarAlertas } from "./alertas";
import { generarDocx } from "./docx";
import { Extraccion, ResultadoDomicilio, type FuentesDomicilio } from "./esquema";
import { consultarFuentes } from "./fuentes";
import { instrucciones } from "./instrucciones";

export const verificacionDomicilio: Plantilla<Extraccion, FuentesDomicilio> = {
  id: "verificacion-domicilio",
  nombre: "Ficha de verificación de domicilio",
  descripcion:
    "Verifica el domicilio declarado de una persona o empresa contra su comprobante, con la fuente de cada dato y alertas de antigüedad y discrepancias.",
  entradas: [
    { id: "nombre", etiqueta: "Titular declarado (persona o empresa)", requerido: true },
    { id: "domicilioDeclarado", etiqueta: "Domicilio declarado", requerido: true },
  ],
  esquema: Extraccion,
  esquemaResultado: ResultadoDomicilio,
  instrucciones,
  resolverEntradas: (entradas, extraccion) => ({
    ...entradas,
    nombre: entradas.nombre || extraccion.titular.valor || "",
  }),
  consultarFuentes,
  generarAlertas,
  generarDocx,
  nombreArchivo: (r) =>
    `ficha-domicilio-${slugArchivo(r.entradas.nombre || r.extraccion.titular.valor || "") || "titular"}.docx`,
  demos: [
    {
      slug: "domicilio-correcto",
      nombre: "Domicilio correcto",
      entradas: {
        nombre: "Mariana López Ficticia",
        domicilioDeclarado:
          "Calle de los Olmos 245, Colonia Jardines de Ejemplo, C.P. 31200, Chihuahua, Chihuahua",
      },
    },
    {
      slug: "domicilio-con-observaciones",
      nombre: "Domicilio con observaciones",
      entradas: {
        nombre: "Talleres Mesa Roja Ficticios, S.A. de C.V.",
        domicilioDeclarado:
          "Avenida del Ejemplo 1180, Colonia Parque Industrial Muestra, C.P. 31136, Chihuahua, Chihuahua",
      },
    },
  ],
};
