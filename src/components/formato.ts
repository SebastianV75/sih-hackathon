const FECHA = new Intl.DateTimeFormat("es-MX", { dateStyle: "medium", timeZone: "UTC" });
const FECHA_HORA = new Intl.DateTimeFormat("es-MX", { dateStyle: "medium", timeStyle: "short" });
const DECIMAL = new Intl.NumberFormat("es-MX", { maximumFractionDigits: 1 });
const PORCENTAJE = new Intl.NumberFormat("es-MX", { style: "percent", maximumFractionDigits: 0 });
const SOLO_DIA = /^\d{4}-\d{2}-\d{2}$/;

export function fmtFecha(s: string) {
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return s;
  return SOLO_DIA.test(s) ? FECHA.format(d) : FECHA_HORA.format(d);
}

/** Muestra en es-MX las fechas ISO contenidas en un texto. Solo afecta la vista. */
export function fechasLegibles(s: string) {
  return s.replace(/\b\d{4}-\d{2}-\d{2}\b/g, (f) => fmtFecha(f));
}

export const fmtPorcentaje = (n: number) => PORCENTAJE.format(n);

export function tamano(n: number) {
  return n > 1048576 ? `${DECIMAL.format(n / 1048576)} MB` : `${DECIMAL.format(Math.ceil(n / 1024))} KB`;
}
