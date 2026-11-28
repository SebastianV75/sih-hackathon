import type { DatoVerificado } from "@/motor/tipos";
import type { Tono } from "./visor-pdf";
import { sinCita, type Fila, type Seccion } from "../extraccion";
import { IconoInfo, IconoOjo, IconoSello, IconoX } from "../iconos";

export type FilaDato = Extract<Fila, { tipo: "dato" }>;

/** Fuente abierta en el panel de documento. `fila` es null si se abrió desde el expediente. */
export type Seleccion = { fila: string | null; documento: string; pagina: number; cita: string | null };

export type Estado = "verificado" | "visual" | "no_encontrado" | "no_coincide" | "sin_cita";

export function estadoDe(d: DatoVerificado): Estado {
  if (sinCita(d)) return "sin_cita";
  switch (d.verificacion) {
    case "verificado":
      return "verificado";
    case "verificacion_visual":
      return "visual";
    case "cita_no_coincide":
      return "no_coincide";
    default:
      return "no_encontrado";
  }
}

export const tonoDe = (e: Estado): Tono => (e === "visual" ? "visual" : e === "no_coincide" ? "no-coincide" : "verificado");

export const ESTADOS: Record<Estado, { texto: string; cls: string; Icono: typeof IconoSello; detalle: (p: number | null) => string }> = {
  verificado: {
    texto: "Cita verificada",
    cls: "text-exito",
    Icono: IconoSello,
    detalle: (p) => `La cita aparece igual en la página ${p ?? ""}`.trim(),
  },
  visual: {
    texto: "Cotejar en escaneo",
    cls: "text-enlace",
    Icono: IconoOjo,
    detalle: () => "Página escaneada: coteja la cita visualmente",
  },
  no_encontrado: {
    texto: "No encontrado",
    cls: "text-error",
    Icono: IconoInfo,
    detalle: () => "Este dato no aparece en el expediente",
  },
  no_coincide: {
    texto: "Cita no coincide",
    cls: "text-error",
    Icono: IconoX,
    detalle: () => "La cita no coincide con el documento",
  },
  sin_cita: {
    texto: "Sin cita",
    cls: "text-texto-3",
    Icono: IconoInfo,
    detalle: () => "El dato no trae cita del documento",
  },
};

export type DatoPlano = { fila: FilaDato; seccion: string; estado: Estado };

export function aplanar(secciones: Seccion[]): DatoPlano[] {
  const out: DatoPlano[] = [];
  for (const s of secciones)
    for (const f of s.filas) if (f.tipo === "dato") out.push({ fila: f, seccion: s.id, estado: estadoDe(f.dato) });
  return out;
}

export const idFila = (id: string) => `fila-${id}`;

export function irAFila(id: string) {
  const el = document.getElementById(idFila(id));
  if (!el) return;
  el.scrollIntoView({ block: "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}
