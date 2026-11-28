import { NextResponse } from "next/server";
import { listarPlantillas } from "@/plantillas";

export async function GET() {
  return NextResponse.json(
    listarPlantillas().map((p) => ({
      id: p.id,
      nombre: p.nombre,
      descripcion: p.descripcion,
      entradas: p.entradas,
      demos: p.demos,
    })),
  );
}
