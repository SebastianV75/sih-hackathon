/** Convierte un texto en un fragmento seguro para nombres de archivo (ASCII, sin acentos). */
export function slugArchivo(texto: string, maximo = 60): string {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, maximo)
    .replace(/-+$/g, "");
}
