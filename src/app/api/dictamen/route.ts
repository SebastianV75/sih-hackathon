import { NextResponse } from "next/server";
import { Revision } from "@/motor/tipos";
import { obtenerPlantilla, PLANTILLA_POR_DEFECTO } from "@/plantillas";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const idPlantilla = String(body.plantilla ?? body.resultado?.plantilla ?? PLANTILLA_POR_DEFECTO);
    const plantilla = obtenerPlantilla(idPlantilla);
    if (!plantilla) {
      return NextResponse.json({ error: `Plantilla desconocida: "${idPlantilla}".` }, { status: 404 });
    }
    const resultado = plantilla.esquemaResultado.parse(body.resultado);
    const revision = Revision.parse(body.revision);
    const clave = (resultado.entradas.rfc || "legal").replace(/[^A-Za-z0-9]/g, "") || "legal";
    const buf = await plantilla.generarDocx(resultado, revision);
    return new NextResponse(new Uint8Array(buf), {
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": `attachment; filename="dictamen-${clave}.docx"`,
      },
    });
  } catch (e) {
    const mensaje = e instanceof Error ? e.message : "Solicitud inválida";
    return NextResponse.json({ error: mensaje }, { status: 400 });
  }
}
