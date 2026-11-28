import type { Plantilla } from "@/motor/tipos";
import { dictamenPersonaMoral } from "./dictamen-persona-moral";
import { verificacionDomicilio } from "./verificacion-domicilio";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type CualquierPlantilla = Plantilla<any, any>;

export const PLANTILLA_POR_DEFECTO = "dictamen-persona-moral";

const registro: CualquierPlantilla[] = [dictamenPersonaMoral, verificacionDomicilio];

export function listarPlantillas(): CualquierPlantilla[] {
  return registro;
}

export function obtenerPlantilla(id: string): CualquierPlantilla | undefined {
  return registro.find((p) => p.id === id);
}
