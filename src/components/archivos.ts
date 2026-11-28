// Almacén en memoria (cliente) de los PDFs cargados, para abrirlos desde la revisión.
const archivos = new Map<string, File>();

export function guardarArchivos(lista: File[]) {
  archivos.clear();
  for (const f of lista) archivos.set(f.name, f);
}

export function obtenerArchivo(nombre: string): File | undefined {
  return archivos.get(nombre);
}

const urls = new Map<string, string>();

export function urlDeArchivo(nombre: string): string | null {
  const cache = urls.get(nombre);
  if (cache) return cache;
  const f = archivos.get(nombre);
  if (!f) return null;
  const u = URL.createObjectURL(f);
  urls.set(nombre, u);
  return u;
}
