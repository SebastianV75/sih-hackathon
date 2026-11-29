import { NextResponse } from "next/server";
import { exigirDespacho, reservarConsulta } from "@/lib/despacho";
import { hayModelo } from "@/motor/extraccion";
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
  // Con `demo` se usan los expedientes ficticios y nunca se llama al modelo (ver procesar).
  // Sin `demo` la consulta es real: exige sesión y despacho, aunque la URL diga otra cosa.
  const demo = String(form.get("demo") ?? "").trim();
  const despacho = demo ? null : await exigirDespacho();
  if (despacho?.rechazo) return despacho.rechazo;

  const idPlantilla = String(form.get("plantilla") ?? "").trim() || PLANTILLA_POR_DEFECTO;
  const plantilla = obtenerPlantilla(idPlantilla);
  if (!plantilla) {
    return NextResponse.json({ error: `Plantilla desconocida: "${idPlantilla}".` }, { status: 404 });
  }
  const entradas: Record<string, string> = {};
  for (const e of plantilla.entradas) entradas[e.id] = String(form.get(e.id) ?? "").trim();
  const archivos = demo
    ? []
    : form.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);

  try {
    // Se cuenta antes de llamar al modelo; un intento que falle después también cuenta.
    if (despacho && hayModelo() && archivos.length > 0) {
      const sinCupo = await reservarConsulta(despacho.orgId);
      if (sinCupo) return sinCupo;
    }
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
