import { NextResponse } from "next/server";
import { generarDocx } from "@/lib/dictamen-docx";
import { Revision, ResultadoConsulta } from "@/lib/esquema";


export async function POST(req: Request) {
  try {
    const body = await req.json();
    const resultado = ResultadoConsulta.parse(body.resultado);
    const revision = Revision.parse(body.revision);
    const archivo = (resultado.rfc || "legal").replace(/[^A-Za-z0-9]/g, "");
    const buf = await generarDocx(resultado, revision);
    return new NextResponse(new Uint8Array(buf), {
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": `attachment; filename="dictamen-${archivo}.docx"`,
      },
    });
  } catch (e) {
    const mensaje = e instanceof Error ? e.message : "Solicitud inválida";
    return NextResponse.json({ error: mensaje }, { status: 400 });
  }
}
