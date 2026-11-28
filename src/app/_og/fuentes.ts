// Fuentes para las imágenes generadas (favicon, ícono, Open Graph). Satori no lee woff2,
// por eso se incluyen las variantes woff de Geist (licencia OFL, ver LICENCIA-Geist.txt).
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// Rutas literales para que el empaquetado de Vercel incluya las fuentes en la función.

export async function fuentesOg() {
  const [regular, negrita, mono] = await Promise.all([
    readFile(join(process.cwd(), "src/app/_og/geist-latin-400-normal.woff")),
    readFile(join(process.cwd(), "src/app/_og/geist-latin-700-normal.woff")),
    readFile(join(process.cwd(), "src/app/_og/geist-mono-latin-400-normal.woff")),
  ]);
  return [
    { name: "Geist", data: regular, weight: 400 as const, style: "normal" as const },
    { name: "Geist", data: negrita, weight: 700 as const, style: "normal" as const },
    { name: "Geist Mono", data: mono, weight: 400 as const, style: "normal" as const },
  ];
}

export const TINTA = "#0a0f1c";
export const MARCA = "#ffe14a";
