import type { DatoVerificado, ExtraccionVerificada } from "@/lib/esquema";

export type Fila = {
  ruta: string;
  etiqueta: string;
  grupo?: string;
  dato: DatoVerificado | null | undefined;
};
export type Seccion = { id: string; titulo: string; filas: Fila[] };

export function construirSecciones(e: ExtraccionVerificada): Seccion[] {
  const g = e.datosGenerales;
  const f = (ruta: string, etiqueta: string, dato: DatoVerificado | undefined, grupo?: string): Fila => ({
    ruta,
    etiqueta,
    dato,
    grupo,
  });

  const accionistas = (e.capitalSocial?.accionistas ?? []).flatMap((a, i) => {
    const gr = `Accionista ${i + 1}`;
    const p = `capitalSocial.accionistas[${i}]`;
    return [
      f(`${p}.nombre`, "Nombre", a.nombre, gr),
      f(`${p}.acciones`, "Acciones", a.acciones, gr),
      f(`${p}.porcentaje`, "Porcentaje", a.porcentaje, gr),
    ];
  });

  const integrantes = (e.administracion?.integrantes ?? []).flatMap((m, i) => {
    const gr = `Integrante ${i + 1}`;
    const p = `administracion.integrantes[${i}]`;
    return [f(`${p}.nombre`, "Nombre", m.nombre, gr), f(`${p}.cargo`, "Cargo", m.cargo, gr)];
  });

  const apoderados = (e.apoderados ?? []).flatMap((a, i) => {
    const gr = `Apoderado ${i + 1}`;
    const p = `apoderados[${i}]`;
    return [
      f(`${p}.nombre`, "Nombre", a.nombre, gr),
      f(`${p}.escritura`, "Escritura", a.escritura, gr),
      f(`${p}.fecha`, "Fecha", a.fecha, gr),
      f(`${p}.facultades.pleitosCobranzas`, "Pleitos y cobranzas", a.facultades?.pleitosCobranzas, gr),
      f(`${p}.facultades.actosAdministracion`, "Actos de administración", a.facultades?.actosAdministracion, gr),
      f(`${p}.facultades.actosDominio`, "Actos de dominio", a.facultades?.actosDominio, gr),
      f(`${p}.facultades.titulosCredito`, "Títulos de crédito", a.facultades?.titulosCredito, gr),
      f(`${p}.revocado`, "Revocado", a.revocado, gr),
    ];
  });

  const reformas = (e.reformas ?? []).flatMap((r, i) => {
    const gr = `Reforma ${i + 1}`;
    const p = `reformas[${i}]`;
    return [
      f(`${p}.escritura`, "Escritura", r.escritura, gr),
      f(`${p}.fecha`, "Fecha", r.fecha, gr),
      f(`${p}.descripcion`, "Descripción", r.descripcion, gr),
    ];
  });

  return [
    {
      id: "generales",
      titulo: "Datos generales",
      filas: [
        f("datosGenerales.denominacion", "Denominación", g?.denominacion),
        f("datosGenerales.rfc", "RFC", g?.rfc),
        f("datosGenerales.fechaConstitucion", "Fecha de constitución", g?.fechaConstitucion),
        f("datosGenerales.numeroEscritura", "Número de escritura", g?.numeroEscritura),
        f("datosGenerales.notario", "Notario", g?.notario),
        f("datosGenerales.ciudadNotaria", "Ciudad de la notaría", g?.ciudadNotaria),
        f("datosGenerales.folioMercantil", "Folio mercantil", g?.folioMercantil),
        f("datosGenerales.domicilioSocial", "Domicilio social", g?.domicilioSocial),
        f("datosGenerales.duracion", "Duración", g?.duracion),
      ],
    },
    { id: "objeto", titulo: "Objeto social", filas: [f("objetoSocial", "Objeto social", e.objetoSocial)] },
    {
      id: "capital",
      titulo: "Capital y accionistas",
      filas: [f("capitalSocial.capitalTotal", "Capital total", e.capitalSocial?.capitalTotal), ...accionistas],
    },
    {
      id: "admin",
      titulo: "Administración",
      filas: [f("administracion.tipo", "Tipo de administración", e.administracion?.tipo), ...integrantes],
    },
    { id: "apoderados", titulo: "Apoderados y facultades", filas: apoderados },
    { id: "reformas", titulo: "Reformas", filas: reformas },
  ];
}

export function contar(secciones: Seccion[]) {
  const c = { verificado: 0, verificacion_visual: 0, no_encontrado: 0, cita_no_coincide: 0 };
  for (const s of secciones)
    for (const fila of s.filas) {
      const d = fila.dato;
      if (!d) continue;
      if (d.verificacion === "no_encontrado" && d.valor && !d.documento && !d.cita) continue;
      c[d.verificacion] += 1;
    }
  return c;
}
