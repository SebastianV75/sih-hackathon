// Almacén en memoria (cliente) de los PDFs cargados, para abrirlos desde la revisión.
const archivos = new Map<string, File>();
const urls = new Map<string, string>();

export function guardarArchivos(lista: File[]) {
  for (const u of urls.values()) URL.revokeObjectURL(u);
  urls.clear();
  archivos.clear();
  for (const f of lista) archivos.set(f.name, f);
}

export function urlDeArchivo(nombre: string): string | null {
  const cache = urls.get(nombre);
  if (cache) return cache;
  const f = archivos.get(nombre);
  if (!f) return null;
  const u = URL.createObjectURL(f);
  urls.set(nombre, u);
  return u;
}

/** URL del documento sin fragmento de página (demo: API; real: archivo local). */
export function urlDocumentoBase(slug: string | undefined, nombre: string): string | null {
  return slug
    ? `/api/documento?slug=${encodeURIComponent(slug)}&nombre=${encodeURIComponent(nombre)}`
    : urlDeArchivo(nombre);
}

/** URL para abrir un documento en la página indicada (demo: API; real: archivo local). */
export function urlDocumento(slug: string | undefined, nombre: string, pagina?: number | null): string | null {
  const base = urlDocumentoBase(slug, nombre);
  if (!base) return null;
  return pagina ? `${base}#page=${pagina}` : base;
}
