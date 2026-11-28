/** Sesión, despacho, rol y cuota. Solo para el servidor. */
import { auth, clerkClient, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import type { Sello } from "@/motor/tipos";
import { diaDe, limiteDiario, sumarConsulta, ZONA_HORARIA } from "./cuota";
import { SIN_DESPACHO, SIN_SESION, SOLO_SOCIO } from "./mensajes";

const rechazo = (error: string, status: number) => NextResponse.json({ error }, { status });

/** Exige sesión y despacho activo; con `soloSocio`, además el rol de administrador. */
export async function exigirDespacho({ soloSocio = false } = {}) {
  const { userId, orgId, has } = await auth();
  if (!userId) return { rechazo: rechazo(SIN_SESION, 401) };
  if (!orgId) return { rechazo: rechazo(SIN_DESPACHO, 403) };
  if (soloSocio && !has({ role: "org:admin" })) return { rechazo: rechazo(SOLO_SOCIO, 403) };
  return { userId, orgId };
}

/**
 * Cuenta una consulta real contra el límite diario del despacho. Devuelve una
 * respuesta 429 si ya se alcanzó. Leer y escribir no es atómico: peticiones
 * simultáneas pueden pasarse del límite.
 */
export async function reservarConsulta(orgId: string): Promise<NextResponse | null> {
  const limite = limiteDiario(process.env.LIMITE_CONSULTAS_DIARIAS);
  const cliente = await clerkClient();
  const { privateMetadata } = await cliente.organizations.getOrganization({ organizationId: orgId });
  const consumo = sumarConsulta(privateMetadata?.consultas, limite, diaDe(new Date()));
  if (!consumo) {
    return rechazo(
      `Tu despacho alcanzó el límite de ${limite} consultas reales por día. Se reinicia a las 00:00 (hora del centro de México). Los ejemplos de demostración siguen disponibles.`,
      429,
    );
  }
  await cliente.organizations.updateOrganizationMetadata(orgId, {
    privateMetadata: { consultas: consumo },
  });
  return null;
}

/** Bloque "Elaborado por" del documento, con datos leídos de Clerk en el servidor. */
export async function selloDeAutoria(orgId: string): Promise<Sello> {
  const cliente = await clerkClient();
  const [usuario, despacho] = await Promise.all([
    currentUser(),
    cliente.organizations.getOrganization({ organizationId: orgId }),
  ]);
  const correo = usuario?.primaryEmailAddress?.emailAddress ?? "sin correo registrado";
  const fecha = new Intl.DateTimeFormat("es-MX", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: ZONA_HORARIA,
  }).format(new Date());
  return {
    lineas: [
      `Elaborado por: ${usuario?.fullName || usuario?.username || correo}`,
      `Correo: ${correo}`,
      `Despacho: ${despacho.name}`,
      `Fecha: ${fecha}`,
    ],
  };
}
