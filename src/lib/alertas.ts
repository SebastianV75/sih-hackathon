import type {
  Alerta,
  DatoVerificado,
  ExtraccionVerificada,
  FuentesExternas,
} from "./esquema";
import { normalizarTexto } from "./verificacion";

type Contexto = { razonSocialCapturada?: string; rfcCapturado?: string };

const n = (s: string | null | undefined) => normalizarTexto(s ?? "");
const hay = (d: DatoVerificado) => d.valor !== null && d.verificacion !== "no_encontrado";
const fuenteDato = (d: DatoVerificado) =>
  d.documento ? `${d.documento}${d.pagina ? ` p. ${d.pagina}` : ""}` : undefined;
const esSi = (d: DatoVerificado) => n(d.valor).startsWith("si");
const esNo = (d: DatoVerificado) => n(d.valor).startsWith("no");

const FORMAS =
  "S\\.? ?A\\.? ?P\\.? ?I\\.? de C\\.? ?V\\.?|S\\.? de R\\.? ?L\\.? de C\\.? ?V\\.?|S\\.? de R\\.? ?L\\.?|S\\.? ?A\\.? de C\\.? ?V\\.?|S\\.? ?A\\.? ?S\\.?|S\\.? ?A\\.?";

/** Denominación vigente: la última reforma que declara un cambio de denominación. */
export function denominacionVigente(e: ExtraccionVerificada): string | null {
  let vigente = e.datosGenerales.denominacion.valor;
  for (const r of e.reformas) {
    const desc = r.descripcion.valor ?? "";
    const m =
      new RegExp(`denominaci[oó]n(?: social)?\\s+a\\s+(.+?(?:${FORMAS}))`, "i").exec(desc) ??
      /denominaci[oó]n(?: social)?\s+a\s+(.+?)(?:\s+y\s+|;|\.|$)/i.exec(desc);
    if (m) vigente = m[1].trim();
  }
  return vigente;
}

/** Cruza extracción y fuentes externas y genera alertas (reglas deterministas). */
export function generarAlertas(
  e: ExtraccionVerificada,
  fuentes: FuentesExternas | null,
  ctx: Contexto = {},
): Alerta[] {
  const out: Alerta[] = [];
  const g = e.datosGenerales;
  const sf = fuentes ? `SIGER 2.0 (simulado), consulta ${fuentes.fechaConsulta}` : undefined;

  // 1. Campos obligatorios faltantes
  const req: [string, DatoVerificado][] = [
    ["denominación", g.denominacion],
    ["fecha de constitución", g.fechaConstitucion],
    ["notario", g.notario],
    ["folio mercantil", g.folioMercantil],
    ["domicilio social", g.domicilioSocial],
    ["objeto social", e.objetoSocial],
    ["capital social", e.capitalSocial.capitalTotal],
    ["administración", e.administracion.tipo],
  ];
  for (const [nombre, d] of req) {
    if (!hay(d)) {
      out.push({
        nivel: "alta",
        tipo: "faltante",
        mensaje: `No se encontró ${nombre} en el expediente.`,
      });
    }
  }
  if (!e.apoderados.some((a) => hay(a.nombre))) {
    out.push({
      nivel: "alta",
      tipo: "faltante",
      mensaje: "No se encontró ningún apoderado en el expediente.",
    });
  }

  // 2. Consistencia de datos capturados
  const vigente = denominacionVigente(e);
  if (ctx.razonSocialCapturada) {
    const cap = n(ctx.razonSocialCapturada);
    const candidatas = [g.denominacion.valor, vigente].filter(Boolean).map(n);
    if (candidatas.length && !candidatas.includes(cap)) {
      out.push({
        nivel: "alta",
        tipo: "inconsistencia",
        mensaje: `La razón social capturada ("${ctx.razonSocialCapturada}") no coincide con la extraída del expediente ("${vigente ?? g.denominacion.valor}").`,
        fuente: fuenteDato(g.denominacion),
      });
    }
  }
  if (ctx.rfcCapturado && g.rfc.valor && n(ctx.rfcCapturado) !== n(g.rfc.valor)) {
    out.push({
      nivel: "alta",
      tipo: "inconsistencia",
      mensaje: `El RFC capturado (${ctx.rfcCapturado}) no coincide con el extraído del expediente (${g.rfc.valor}).`,
      fuente: fuenteDato(g.rfc),
    });
  }

  // 3. SIGER vs expediente
  if (fuentes && vigente && n(fuentes.siger.denominacion) !== n(vigente)) {
    out.push({
      nivel: "alta",
      tipo: "inconsistencia",
      mensaje: `La denominación vigente según el expediente ("${vigente}") no coincide con la inscrita en SIGER ("${fuentes.siger.denominacion}"): posible reforma no inscrita.`,
      fuente: sf,
    });
  }
  if (
    fuentes &&
    g.folioMercantil.valor &&
    n(fuentes.siger.folioMercantil) !== n(g.folioMercantil.valor)
  ) {
    out.push({
      nivel: "alta",
      tipo: "inconsistencia",
      mensaje: `El folio mercantil del expediente (${g.folioMercantil.valor}) difiere del consultado en SIGER (${fuentes.siger.folioMercantil}).`,
      fuente: sf,
    });
  }

  // 4. Reformas que afectan administración o denominación
  for (const r of e.reformas) {
    const desc = n(r.descripcion.valor);
    if (/denominacion|administrador|administracion|consejo/.test(desc)) {
      out.push({
        nivel: "media",
        tipo: "facultades",
        mensaje: `La reforma ${r.escritura.valor ?? ""} modifica denominación o administración: los poderes otorgados antes de esa fecha (${r.fecha.valor ?? "s/f"}) pueden requerir revisión.`,
        fuente: fuenteDato(r.descripcion),
      });
    }
  }

  // 5. Apoderados
  for (const a of e.apoderados) {
    const nombre = a.nombre.valor ?? "(sin nombre)";
    const f = a.facultades;
    const faltan: string[] = [];
    if (esNo(f.titulosCredito)) faltan.push("títulos de crédito");
    if (esNo(f.actosDominio)) faltan.push("actos de dominio");
    if (faltan.length) {
      out.push({
        nivel: "media",
        tipo: "facultades",
        mensaje: `El apoderado ${nombre} no cuenta con facultades para ${faltan.join(" ni ")}.`,
        fuente: fuenteDato(a.nombre),
      });
    }
    if (esSi(a.revocado)) {
      out.push({
        nivel: "alta",
        tipo: "facultades",
        mensaje: `El poder del apoderado ${nombre} aparece revocado.`,
        fuente: fuenteDato(a.revocado) ?? fuenteDato(a.nombre),
      });
    }
  }

  // 6. Fuentes externas
  if (fuentes) {
    for (const i of fuentes.ine) {
      if (!i.vigente) {
        out.push({
          nivel: "alta",
          tipo: "vigencia",
          mensaje: `La identificación oficial (INE) de ${i.nombre} no está vigente (venció el ${i.vigenciaHasta}).`,
          fuente: `INE (simulado), consulta ${fuentes.fechaConsulta}`,
        });
      }
    }
    for (const l of fuentes.listas) {
      if (l.similitud >= 0.85) {
        out.push({
          nivel: "alta",
          tipo: "lista",
          mensaje: `Posible coincidencia en ${l.lista}: "${l.nombreBuscado}" con "${l.nombreEncontrado}" (similitud ${Math.round(l.similitud * 100)}%). Es una coincidencia posible; el abogado decide si corresponde a la misma persona.`,
          fuente: `${l.lista} (simulado), consulta ${fuentes.fechaConsulta}`,
        });
      }
    }
    for (const j of fuentes.juicios) {
      if (n(j.estado).includes("tramite")) {
        out.push({
          nivel: "media",
          tipo: "inconsistencia",
          mensaje: `Juicio en trámite: ${j.tipo}, expediente ${j.expediente}, ${j.juzgado}.`,
          fuente: `Consulta de juicios (simulada), ${fuentes.fechaConsulta}`,
        });
      }
    }
    if (!fuentes.maps.coincideConGiro) {
      out.push({
        nivel: "media",
        tipo: "domicilio",
        mensaje: `El domicilio (${fuentes.maps.domicilio}) corresponde a "${fuentes.maps.tipoLugar}", lo cual no coincide con el giro de la sociedad.`,
        fuente: `Mapas (simulado), consulta ${fuentes.fechaConsulta}`,
      });
    }
  }

  // 7. Calidad de respaldo documental
  const visuales = new Map<string, number>();
  const recorrer = (v: unknown, ruta: string) => {
    if (Array.isArray(v)) return v.forEach((x, i) => recorrer(x, `${ruta}[${i}]`));
    if (!v || typeof v !== "object") return;
    const o = v as Record<string, unknown>;
    if ("verificacion" in o && "cita" in o) {
      const d = o as DatoVerificado;
      if (d.verificacion === "cita_no_coincide") {
        out.push({
          nivel: "media",
          tipo: "inconsistencia",
          mensaje: `Dato sin respaldo en el documento (${ruta}): la cita no se encontró en el texto.`,
          fuente: fuenteDato(d),
        });
      } else if (d.verificacion === "verificacion_visual") {
        visuales.set(d.documento ?? "(sin documento)", (visuales.get(d.documento ?? "(sin documento)") ?? 0) + 1);
      }
      return;
    }
    for (const [k, x] of Object.entries(o)) recorrer(x, ruta ? `${ruta}.${k}` : k);
  };
  recorrer(e, "");
  for (const [doc, cuantos] of visuales) {
    out.push({
      nivel: "baja",
      tipo: "inconsistencia",
      mensaje: `Revisar contra el documento escaneado: ${cuantos} dato(s) de ${doc} no se pudieron verificar con texto.`,
      fuente: doc,
    });
  }

  const orden = { alta: 0, media: 1, baja: 2 } as const;
  return out.sort((a, b) => orden[a.nivel] - orden[b.nivel]);
}
