import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

const SLUG = /^[a-z0-9-]+$/i;
const NOMBRE = /^[a-z0-9][a-z0-9._-]*\.pdf$/i;

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("slug") ?? "";
  const nombre = searchParams.get("nombre") ?? "";
  if (!SLUG.test(slug) || !NOMBRE.test(nombre) || nombre.includes("..")) {
    return NextResponse.json({ error: "Parámetros inválidos." }, { status: 400 });
  }
  try {
    const datos = await readFile(
      path.join(process.cwd(), "expedientes-demo", slug, nombre),
    );
    return new NextResponse(new Uint8Array(datos), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="${nombre}"`,
      },
    });
  } catch {
    return NextResponse.json({ error: "Documento no encontrado." }, { status: 404 });
  }
}
