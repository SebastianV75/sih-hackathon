import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { extraerDeDocumentos } from "@/lib/extraccion";
import { obtenerTextosPorPagina, verificarCitas } from "@/lib/verificacion";
import { consultarFuentes } from "@/lib/fuentes";
import { generarAlertas } from "@/lib/alertas";
import { Extraccion, type ResultadoConsulta } from "@/lib/esquema";

export async function POST(req: Request) {
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "Solicitud inválida: se esperaba un formulario." }, { status: 400 });
  }
  const razonSocial = String(form.get("razonSocial") ?? "").trim();
  const rfc = String(form.get("rfc") ?? "").trim().toUpperCase();
  const demo = String(form.get("demo") ?? "").trim();
  const archivos = form.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);

  const hayModelo = Boolean(process.env.ANTHROPIC_API_KEY || process.env.OPENAI_API_KEY);
  const modoDemo = Boolean(demo) || !hayModelo;

  try {
    let extraccion: Extraccion;
    let documentos: string[] = archivos.map((f) => f.name);
    const textos: Record<string, string[]> = {};
    let slug: string | undefined;

    if (modoDemo) {
      slug = demo.replace(/[^a-z0-9-]/gi, "");
      if (!slug) {
        return NextResponse.json(
          { error: "No hay modelo configurado: selecciona un expediente demo." },
          { status: 400 },
        );
      }
      const dir = path.join(process.cwd(), "expedientes-demo", slug);
      try {
        extraccion = Extraccion.parse(
          JSON.parse(await readFile(path.join(dir, "esperado.json"), "utf8")),
        );
      } catch {
        return NextResponse.json(
          { error: `No se encontró el expediente demo "${slug}".` },
          { status: 404 },
        );
      }
      const pdfs = (await readdir(dir)).filter((n) => n.toLowerCase().endsWith(".pdf")).sort();
      documentos = pdfs;
      for (const nombre of pdfs) {
        textos[nombre] = await obtenerTextosPorPagina(nombre, await readFile(path.join(dir, nombre)));
      }
    } else {
      if (archivos.length === 0) {
        return NextResponse.json({ error: "Sube al menos un documento del expediente." }, { status: 400 });
      }
      const entradas = await Promise.all(
        archivos.map(async (f) => ({
          nombre: f.name,
          tipo: f.type,
          datos: Buffer.from(await f.arrayBuffer()),
        })),
      );
      for (const f of entradas) {
        textos[f.nombre] = /pdf$/i.test(f.tipo) || /\.pdf$/i.test(f.nombre)
          ? await obtenerTextosPorPagina(f.nombre, f.datos)
          : [];
      }
      extraccion = await extraerDeDocumentos(entradas);
    }

    const verificada = verificarCitas(extraccion, textos);
    const rfcExtraido = extraccion.datosGenerales.rfc.valor ?? "";
    const rfcFinal = rfc || rfcExtraido;
    const fuentes = await consultarFuentes(rfcFinal);
    const alertas = generarAlertas(verificada, fuentes, {
      razonSocialCapturada: razonSocial || undefined,
      rfcCapturado: rfc || undefined,
    });

    const resultado: ResultadoConsulta = {
      razonSocial: razonSocial || extraccion.datosGenerales.denominacion.valor || "",
      rfc: rfcFinal,
      documentos,
      extraccion: verificada,
      fuentes,
      alertas,
      generadoEn: new Date().toISOString(),
      modo: modoDemo ? "demo" : "real",
      ...(slug ? { slug } : {}),
    };
    return NextResponse.json(resultado);
  } catch (e) {
    const mensaje = e instanceof Error ? e.message : "Error desconocido";
    return NextResponse.json({ error: `No se pudo procesar el expediente: ${mensaje}` }, { status: 500 });
  }
}
