import {
  AlignmentType,
  BorderStyle,
  Document,
  FootnoteReferenceRun,
  Footer,
  Header,
  HeadingLevel,
  Packer,
  PageNumber,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
  type ParagraphChild,
} from "docx";
import type {
  DatoVerificado,
  EstatusDictamen,
  ResultadoConsulta,
  Revision,
} from "./esquema";

const NO_ENCONTRADO = "No encontrado en el expediente";
const FUENTE = "Calibri";

const ESTATUS: Record<EstatusDictamen, string> = {
  procedente: "PROCEDENTE",
  procedente_con_observaciones: "PROCEDENTE CON OBSERVACIONES",
  no_procedente: "NO PROCEDENTE",
};

type Footnotes = Record<number, { children: Paragraph[] }>;

class Constructor {
  footnotes: Footnotes = {};
  private n = 0;
  constructor(
    private correcciones: Record<string, string>,
    private fechaConsulta: string,
  ) {}

  private nota(texto: string): FootnoteReferenceRun {
    this.n += 1;
    this.footnotes[this.n] = {
      children: [new Paragraph({ children: [new TextRun({ text: texto, size: 16, font: FUENTE })] })],
    };
    return new FootnoteReferenceRun(this.n);
  }

  /** Dato extraído como runs de texto con nota al pie de la fuente. */
  dato(ruta: string, d: DatoVerificado, opciones: { valorSinCita?: boolean } = {}): ParagraphChild[] {
    const corr = this.correcciones[ruta];
    if (corr !== undefined && corr.trim() !== "") {
      const orig =
        d.valor !== null && d.verificacion !== "cita_no_coincide" ? d.valor : NO_ENCONTRADO;
      return [
        new TextRun({ text: corr, font: FUENTE }),
        this.nota(`Corregido por el abogado revisor. Valor del expediente: ${orig}.`),
      ];
    }
    if (d.valor === null) return [new TextRun({ text: NO_ENCONTRADO, italics: true, color: "9A3412", font: FUENTE })];
    if (d.verificacion === "cita_no_coincide") {
      return [
        new TextRun({ text: NO_ENCONTRADO, italics: true, color: "9A3412", font: FUENTE }),
        this.nota(
          `El dato extraído no pudo respaldarse con el texto de ${d.documento ?? "el documento"}${d.pagina ? `, p. ${d.pagina}` : ""}; fecha de consulta ${this.fechaConsulta}.`,
        ),
      ];
    }
    if (d.verificacion === "no_encontrado" || !d.documento || !d.cita) {
      if (opciones.valorSinCita) return [new TextRun({ text: d.valor, font: FUENTE })];
      return [new TextRun({ text: NO_ENCONTRADO, italics: true, color: "9A3412", font: FUENTE })];
    }
    const runs: ParagraphChild[] = [new TextRun({ text: d.valor, font: FUENTE })];
    if (d.verificacion === "verificacion_visual") {
      runs.push(new TextRun({ text: " (verificar contra documento escaneado)", italics: true, color: "B45309", size: 18, font: FUENTE }));
    }
    runs.push(
      this.nota(
        `Fuente: ${d.documento}, p. ${d.pagina ?? "s/n"} — «${d.cita}» — fecha de consulta ${this.fechaConsulta}`,
      ),
    );
    return runs;
  }
}

const t = (text: string, o: { bold?: boolean; italics?: boolean; size?: number; color?: string } = {}) =>
  new TextRun({ text, font: FUENTE, ...o });

const h1 = (text: string) =>
  new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 320, after: 120 },
    children: [new TextRun({ text, font: FUENTE, bold: true, size: 28, color: "1F3A5F" })],
  });

const parrafo = (children: ParagraphChild[]) =>
  new Paragraph({ spacing: { after: 80 }, children });

const campo = (etiqueta: string, valor: ParagraphChild[]) =>
  parrafo([t(`${etiqueta}: `, { bold: true }), ...valor]);

const borde = { style: BorderStyle.SINGLE, size: 4, color: "BFBFBF" };
const bordes = { top: borde, bottom: borde, left: borde, right: borde };

function celda(children: ParagraphChild[], opts: { cabecera?: boolean; ancho?: number } = {}) {
  return new TableCell({
    borders: bordes,
    margins: { top: 60, bottom: 60, left: 100, right: 100 },
    width: opts.ancho ? { size: opts.ancho, type: WidthType.PERCENTAGE } : undefined,
    shading: opts.cabecera ? { type: ShadingType.CLEAR, fill: "E8EEF6", color: "auto" } : undefined,
    children: [new Paragraph({ children })],
  });
}

function tabla(cabeceras: string[], filas: ParagraphChild[][][]) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        tableHeader: true,
        children: cabeceras.map((c) => celda([t(c, { bold: true, size: 18 })], { cabecera: true })),
      }),
      ...filas.map((f) => new TableRow({ children: f.map((c) => celda(c)) })),
    ],
  });
}

const cap = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

/** Genera el Dictamen Legal de Persona Moral en Word (editable). */
export async function generarDocx(
  resultado: ResultadoConsulta,
  revision: Revision,
): Promise<Buffer> {
  const e = resultado.extraccion;
  const fechaConsulta = resultado.fuentes?.fechaConsulta ?? resultado.generadoEn.slice(0, 10);
  const c = new Constructor(revision.correcciones ?? {}, fechaConsulta);
  const g = e.datosGenerales;
  const hijos: (Paragraph | Table)[] = [];

  hijos.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 60 },
      children: [t("Dictamen Legal de Persona Moral", { bold: true, size: 40, color: "1F3A5F" })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 240 },
      children: [t(`${resultado.razonSocial} — RFC ${resultado.rfc || "no disponible"}`, { size: 22, color: "555555" })],
    }),
  );

  // 1
  hijos.push(h1("1. Datos generales"));
  hijos.push(
    campo("Denominación", c.dato("datosGenerales.denominacion", g.denominacion)),
    campo("RFC", resultado.rfc ? [t(resultado.rfc)] : c.dato("datosGenerales.rfc", g.rfc)),
    campo("Folio mercantil", c.dato("datosGenerales.folioMercantil", g.folioMercantil)),
    campo("Domicilio social", c.dato("datosGenerales.domicilioSocial", g.domicilioSocial)),
    campo("Duración", c.dato("datosGenerales.duracion", g.duracion)),
  );

  // 2
  hijos.push(h1("2. Constitución y objeto social"));
  hijos.push(
    campo("Fecha de constitución", c.dato("datosGenerales.fechaConstitucion", g.fechaConstitucion)),
    campo("Escritura número", c.dato("datosGenerales.numeroEscritura", g.numeroEscritura)),
    campo("Notario", c.dato("datosGenerales.notario", g.notario)),
    campo("Ciudad de la notaría", c.dato("datosGenerales.ciudadNotaria", g.ciudadNotaria)),
    campo("Objeto social", c.dato("objetoSocial", e.objetoSocial)),
  );

  // 3
  hijos.push(h1("3. Capital social y accionistas"));
  hijos.push(campo("Capital social", c.dato("capitalSocial.capitalTotal", e.capitalSocial.capitalTotal)));
  if (e.capitalSocial.accionistas.length) {
    hijos.push(
      tabla(
        ["Accionista", "Acciones", "Porcentaje"],
        e.capitalSocial.accionistas.map((a, i) => [
          c.dato(`capitalSocial.accionistas[${i}].nombre`, a.nombre),
          c.dato(`capitalSocial.accionistas[${i}].acciones`, a.acciones),
          c.dato(`capitalSocial.accionistas[${i}].porcentaje`, a.porcentaje),
        ]),
      ),
    );
  } else hijos.push(parrafo([t(NO_ENCONTRADO, { italics: true })]));

  // 4
  hijos.push(h1("4. Administración"));
  hijos.push(campo("Órgano de administración", c.dato("administracion.tipo", e.administracion.tipo)));
  if (e.administracion.integrantes.length) {
    hijos.push(
      tabla(
        ["Nombre", "Cargo"],
        e.administracion.integrantes.map((a, i) => [
          c.dato(`administracion.integrantes[${i}].nombre`, a.nombre),
          c.dato(`administracion.integrantes[${i}].cargo`, a.cargo),
        ]),
      ),
    );
  }

  // 5
  hijos.push(h1("5. Apoderados y facultades"));
  if (e.apoderados.length) {
    const sino = (ruta: string, d: DatoVerificado) =>
      d.valor !== null && d.verificacion === "no_encontrado" && (!d.cita || !d.documento)
        ? [t(cap(d.valor))]
        : c.dato(ruta, d, { valorSinCita: true });
    hijos.push(
      tabla(
        ["Apoderado", "Escritura / fecha", "Pleitos y cobranzas", "Administración", "Dominio", "Títulos de crédito", "Revocado"],
        e.apoderados.map((a, i) => {
          const p = `apoderados[${i}]`;
          return [
            c.dato(`${p}.nombre`, a.nombre),
            [...c.dato(`${p}.escritura`, a.escritura), t(" / "), ...c.dato(`${p}.fecha`, a.fecha)],
            sino(`${p}.facultades.pleitosCobranzas`, a.facultades.pleitosCobranzas),
            sino(`${p}.facultades.actosAdministracion`, a.facultades.actosAdministracion),
            sino(`${p}.facultades.actosDominio`, a.facultades.actosDominio),
            sino(`${p}.facultades.titulosCredito`, a.facultades.titulosCredito),
            sino(`${p}.revocado`, a.revocado),
          ];
        }),
      ),
    );
  } else hijos.push(parrafo([t(NO_ENCONTRADO, { italics: true })]));

  // 6
  hijos.push(h1("6. Reformas"));
  if (e.reformas.length) {
    for (const [i, r] of e.reformas.entries()) {
      hijos.push(
        parrafo([
          t(`Escritura `, { bold: true }),
          ...c.dato(`reformas[${i}].escritura`, r.escritura),
          t(" de fecha ", { bold: true }),
          ...c.dato(`reformas[${i}].fecha`, r.fecha),
          t(": ", { bold: true }),
          ...c.dato(`reformas[${i}].descripcion`, r.descripcion),
        ]),
      );
    }
  } else hijos.push(parrafo([t("No se identificaron reformas en el expediente.")]));

  // 7
  hijos.push(h1("7. Consultas externas"));
  const f = resultado.fuentes;
  if (!f) {
    hijos.push(parrafo([t("No se obtuvieron consultas externas para este RFC.", { italics: true })]));
  } else {
    const fc = `fecha de consulta ${f.fechaConsulta}`;
    hijos.push(
      campo("SIGER (simulado)", [
        t(
          `${f.siger.denominacion}; folio ${f.siger.folioMercantil}; inscrita el ${f.siger.fechaInscripcion}; actos: ${f.siger.actosInscritos.join("; ") || "ninguno"} — ${fc}`,
        ),
      ]),
      campo("Listas SAT 69-B / OFAC / PEP (simulado)", [
        t(
          f.listas.length
            ? f.listas
                .map((l) => `${l.lista}: posible coincidencia entre "${l.nombreBuscado}" y "${l.nombreEncontrado}" (similitud ${Math.round(l.similitud * 100)}%), pendiente de decisión del abogado`)
                .join("; ")
            : "Sin coincidencias",
        ),
        t(` — ${fc}`),
      ]),
      campo("Juicios (simulado)", [
        t(
          f.juicios.length
            ? f.juicios.map((j) => `${j.tipo}, exp. ${j.expediente}, ${j.juzgado}, ${j.estado}`).join("; ")
            : "Sin juicios registrados",
        ),
        t(` — ${fc}`),
      ]),
      campo("Identificaciones INE (simulado)", [
        t(
          f.ine.length
            ? f.ine.map((i) => `${i.nombre}: ${i.vigente ? "vigente" : "NO vigente"} hasta ${i.vigenciaHasta}`).join("; ")
            : "Sin consultas",
        ),
        t(` — ${fc}`),
      ]),
      campo("Domicilio en mapas (simulado)", [
        t(
          `${f.maps.domicilio} — tipo de lugar: ${f.maps.tipoLugar}; ${f.maps.coincideConGiro ? "coincide" : "no coincide"} con el giro — ${fc}`,
        ),
      ]),
    );
  }

  // 8
  hijos.push(h1("8. Alertas y observaciones"));
  if (resultado.alertas.length) {
    hijos.push(
      tabla(
        ["Nivel", "Tipo", "Descripción", "Fuente"],
        resultado.alertas.map((a) => [
          [t(cap(a.nivel), { bold: a.nivel === "alta", size: 18 })],
          [t(cap(a.tipo), { size: 18 })],
          [t(a.mensaje, { size: 18 })],
          [t(a.fuente ?? "—", { size: 16 })],
        ]),
      ),
    );
  } else hijos.push(parrafo([t("No se generaron alertas.")]));

  // 9
  hijos.push(h1("9. Conclusión"));
  hijos.push(
    parrafo([t("Estatus del dictamen: ", { bold: true }), t(ESTATUS[revision.estatus], { bold: true, color: "1F3A5F" })]),
    parrafo([t("Observaciones del abogado: ", { bold: true })]),
    parrafo([t(revision.observaciones?.trim() || "Sin observaciones adicionales.")]),
    new Paragraph({ spacing: { before: 600 }, children: [t("______________________________________")] }),
    parrafo([t("Nombre del abogado: ______________________________")]),
    parrafo([t("Cédula profesional: ______________________________")]),
    parrafo([t("Fecha: ______________________________")]),
    new Paragraph({
      spacing: { before: 240 },
      children: [t("Documento generado como borrador; requiere revisión y firma del abogado responsable.", { italics: true, size: 16, color: "777777" })],
    }),
  );

  const doc = new Document({
    creator: "Socius",
    title: `Dictamen Legal de Persona Moral — ${resultado.razonSocial}`,
    styles: { default: { document: { run: { font: FUENTE, size: 21 } } } },
    footnotes: c.footnotes,
    sections: [
      {
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [t("Socius — borrador para revisión del abogado", { size: 16, color: "777777", italics: true })],
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({ children: ["Página ", PageNumber.CURRENT, " de ", PageNumber.TOTAL_PAGES], size: 16, font: FUENTE }),
                ],
              }),
            ],
          }),
        },
        children: hijos,
      },
    ],
  });
  return Packer.toBuffer(doc);
}
