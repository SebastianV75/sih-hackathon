/** Color de bandera de un documento (1 a 6, en ciclo). Devuelve una variable CSS. */
export function colorBandera(indice: number): string {
  const n = ((Math.trunc(indice) % 6) + 6) % 6;
  return `var(--bandera-${n + 1})`;
}

/** Color de la bandera según la posición del documento en la lista del expediente. */
export function banderaDe(documentos: string[], nombre: string): string {
  const i = documentos.indexOf(nombre);
  return colorBandera(i < 0 ? 0 : i);
}
