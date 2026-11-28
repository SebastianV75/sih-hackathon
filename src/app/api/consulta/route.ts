import { NextResponse } from "next/server";
import { ErrorProceso, procesar } from "@/motor/proceso";
import type { Archivo } from "@/motor/tipos";
import { obtenerPlantilla, PLANTILLA_POR_DEFECTO } from "@/plantillas";

export async function POST(req: Request) {
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "Solicitud inválida: se esperaba un formulario." }, { status: 400 });
  }
  const idPlantilla = String(form.get("plantilla") ?? "").trim() || PLANTILLA_POR_DEFECTO;
  const plantilla = obtenerPlantilla(idPlantilla);
  if (!plantilla) {
    return NextResponse.json({ error: `Plantilla desconocida: "${idPlantilla}".` }, { status: 404 });
  }
  const entradas: Record<string, string> = {};
  for (const e of plantilla.entradas) entradas[e.id] = String(form.get(e.id) ?? "").trim();
  const demo = String(form.get("demo") ?? "").trim();
  const archivos = form.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);

  try {
    const entradasArchivos: Archivo[] = await Promise.all(
      archivos.map(async (f) => ({
        nombre: f.name,
        tipo: f.type,
        datos: Buffer.from(await f.arrayBuffer()),
      })),
    );
    const resultado = await procesar({ plantilla, entradas, archivos: entradasArchivos, demo });
    return NextResponse.json(resultado);
  } catch (e) {
    if (e instanceof ErrorProceso) {
      return NextResponse.json({ error: e.message }, { status: e.estatus });
    }
    const mensaje = e instanceof Error ? e.message : "Error desconocido";
    return NextResponse.json({ error: `No se pudo procesar el expediente: ${mensaje}` }, { status: 500 });
  }
}
